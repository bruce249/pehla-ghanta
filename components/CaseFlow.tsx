"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Card1930 from "@/components/Card1930";
import Checklist from "@/components/Checklist";
import DocumentView from "@/components/DocumentView";
import LanguageChip from "@/components/LanguageChip";
import MicButton from "@/components/MicButton";
import ReadBack from "@/components/ReadBack";
import RightNowScreen from "@/components/RightNowScreen";
import TypeFallback from "@/components/TypeFallback";
import {
  acknowledgeHangup,
  applyUserText,
  beginEdit,
  finishRightNow,
  nextAction,
  questionKey,
  readBackSpeech,
  tickRightNow,
} from "@/lib/flow";
import { t, type MessageKey } from "@/lib/i18n";
import { cancelSpeak, listen, recognitionSupported, speak, type ListenSession } from "@/lib/speech";
import { emptyFieldStatus, getCase, saveCase } from "@/lib/storage";
import type { Case, LangCode } from "@/lib/types";

function hydrate(raw: Case): Case {
  return {
    ...raw,
    transactions: raw.transactions || [],
    fieldStatus: { ...emptyFieldStatus(), ...raw.fieldStatus },
    ui: {
      step: raw.ui?.step || "listen",
      attempts: raw.ui?.attempts || {},
      hungUpAck: raw.ui?.hungUpAck || false,
      rightNowTicks: raw.ui?.rightNowTicks || { block: false, otp: false, hang: false },
      demo: raw.ui?.demo || false,
      demoCursor: raw.ui?.demoCursor || 0,
      askRepeat: raw.ui?.askRepeat || false,
      allowSkip: raw.ui?.allowSkip || false,
      safetySeen: raw.ui?.safetySeen || false,
      readback: raw.ui?.readback,
      returnTo: raw.ui?.returnTo,
    },
  };
}

function promptFor(data: Case): string {
  if (data.stillOnCall && !data.ui.hungUpAck) return t(data.language, "hangUpNow");
  if (data.ui.step === "listen") {
    return t(data.language, data.ui.askRepeat ? "repeatCloser" : "listenPrompt");
  }
  if (data.ui.step === "rightNow") return t(data.language, "rightNowTitle");
  if (data.ui.step === "ack") {
    if (data.ui.readback) return `${readBackSpeech(data.ui.readback.value)}, ${t(data.language, "sahiHai")}`;
    return t(data.language, "ackPrompt");
  }
  if (data.ui.step === "documents") return t(data.language, "ackSaved");
  if (data.ui.readback) {
    return `${readBackSpeech(data.ui.readback.value)}, ${t(data.language, "sahiHai")}`;
  }
  const action = nextAction(data);
  if (action.type === "ask") return t(data.language, questionKey(action.field) as MessageKey);
  return t(data.language, "continueBtn");
}

export default function CaseFlow({ id }: { id: string }) {
  const [data, setData] = useState<Case | null>(null);
  const [missing, setMissing] = useState(false);
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [showType, setShowType] = useState(false);
  const session = useRef<ListenSession | null>(null);
  const dataRef = useRef<Case | null>(null);
  const heard = useRef("");

  useEffect(() => {
    const found = getCase(id);
    if (!found) setMissing(true);
    else setData(hydrate(found));
    setSupported(recognitionSupported());
  }, [id]);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const prompt = data ? promptFor(data) : "";

  useEffect(() => {
    if (!data || !prompt) return;
    void speak(prompt, data.language);
    return () => cancelSpeak();
  }, [data, prompt]);

  function commit(next: Case) {
    saveCase(next);
    setData(next);
    setInterim("");
    heard.current = "";
  }

  function stopListening() {
    session.current?.stop();
    session.current = null;
    setListening(false);
  }

  function beginListen() {
    const current = dataRef.current;
    if (!current) return;
    stopListening();
    setMicError(null);
    heard.current = "";
    const active = listen(current.language, {
      onInterim: (text) => {
        heard.current = text;
        setInterim(text);
      },
      onFinal: (text) => {
        heard.current = text;
        setInterim(text);
      },
      onError: (code) => {
        setMicError(code);
        if (code === "not-supported" || code === "not-allowed" || code === "network") setShowType(true);
      },
      onEnd: (reason) => {
        setListening(false);
        session.current = null;
        const latest = dataRef.current;
        const text = heard.current.trim();
        if (!latest || !text || reason === "error") return;
        commit(applyUserText(latest, text));
      },
    });
    if (!active) {
      setSupported(false);
      setShowType(true);
      return;
    }
    session.current = active;
    setListening(true);
  }

  function changeLanguage(lang: LangCode) {
    if (!data) return;
    commit({ ...data, language: lang });
  }

  if (missing) {
    return (
      <main className="mx-auto max-w-xl px-5 py-8">
        <p className="text-[22px]">This case is not on this phone.</p>
        <Link href="/" className="mt-4 inline-flex min-h-14 items-center text-[20px] underline">
          Home
        </Link>
      </main>
    );
  }

  if (!data) return <main className="mx-auto max-w-xl px-5 py-8 text-[22px]">...</main>;

  const hangup = data.stillOnCall && !data.ui.hungUpAck;
  const action = nextAction(data);
  const needType = showType || !supported || data.ui.askRepeat || micError === "not-allowed" || micError === "network";

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-5 px-5 py-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <Link href="/" className="text-[18px] underline">
            {t(data.language, "home")}
          </Link>
          <h1 className="text-[28px] font-bold">Pehla Ghanta</h1>
        </div>
        <LanguageChip lang={data.language} onChange={changeLanguage} />
      </header>

      {hangup ? (
        <section className="rounded-3xl border-2 border-action px-4 py-5" aria-live="polite">
          <p className="text-[32px] font-bold">{t(data.language, "hangUpNow")}</p>
          <button
            type="button"
            className="mt-4 min-h-14 w-full rounded-2xl bg-action text-[22px] font-semibold text-white"
            onClick={() => commit(acknowledgeHangup(data))}
          >
            {t(data.language, "iHungUp")}
          </button>
        </section>
      ) : null}

      {data.ui.step === "rightNow" && !hangup ? (
        <RightNowScreen
          data={data}
          onTick={(key) => commit(tickRightNow(data, key))}
          onContinue={() => commit(finishRightNow(data))}
        />
      ) : null}

      {(data.ui.step === "listen" || data.ui.step === "questions") && !hangup ? (
        <section className="flex flex-col gap-4">
          {data.ui.step === "questions" ? <Checklist data={data} onEdit={(field) => commit(beginEdit(data, field))} /> : null}
          {data.ui.readback ? (
            <ReadBack text={prompt} />
          ) : (
            <p className="text-[28px] font-semibold leading-snug" aria-live="polite">
              {prompt}
            </p>
          )}
          {data.ui.allowSkip ? <p className="text-[18px]">{t(data.language, "invalidNumber")}</p> : null}
          <p className="min-h-8 text-[20px]" aria-live="polite">
            {interim}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <MicButton
              label={listening ? t(data.language, "listening") : t(data.language, "micCta")}
              listening={listening}
              onPress={beginListen}
            />
            {listening ? (
              <button type="button" className="min-h-14 rounded-2xl border-2 border-navy px-5 text-[22px]" onClick={stopListening}>
                {t(data.language, "done")}
              </button>
            ) : null}
          </div>
          {!supported ? <p className="text-[20px]">{t(data.language, "voiceBestInChrome")}</p> : null}
          {micError === "not-allowed" ? <p className="text-[20px]">{t(data.language, "micDenied")}</p> : null}
          {micError === "network" ? <p className="text-[20px]">{t(data.language, "offlineSpeech")}</p> : null}
          {needType ? (
            <TypeFallback
              label={t(data.language, "typeInstead")}
              placeholder={t(data.language, "typePlaceholder")}
              sendLabel={t(data.language, "send")}
              note={data.ui.askRepeat ? t(data.language, "repeatCloser") : undefined}
              onSubmit={(text) => commit(applyUserText(data, text))}
            />
          ) : (
            <button type="button" className="min-h-14 text-left text-[20px] underline" onClick={() => setShowType(true)}>
              {t(data.language, "typeInstead")}
            </button>
          )}
          {data.ui.step === "questions" && action.type === "ask" ? (
            <p className="text-[16px] text-navy/60">{t(data.language, "skip")}</p>
          ) : null}
        </section>
      ) : null}

      {data.ui.step === "card" ? (
        <section className="flex flex-col gap-4" aria-live="polite">
          <Card1930 data={data} />
          <p className="text-[18px]">{t(data.language, "notFiledYet")}</p>
          <button
            type="button"
            className="min-h-14 rounded-2xl bg-navy text-[20px] font-semibold text-white"
            onClick={() => commit({ ...data, ui: { ...data.ui, step: "ack" } })}
          >
            {t(data.language, "ackPrompt")}
          </button>
        </section>
      ) : null}

      {data.ui.step === "ack" ? (
        <section className="flex flex-col gap-4">
          {data.ui.readback ? (
            <ReadBack text={prompt} />
          ) : (
            <p className="text-[28px] font-semibold" aria-live="polite">
              {prompt}
            </p>
          )}
          <p className="text-[18px]">{t(data.language, "notFiledYet")}</p>
          <div className="flex flex-wrap items-center gap-4">
            <MicButton
              label={listening ? t(data.language, "listening") : t(data.language, "micCta")}
              listening={listening}
              onPress={beginListen}
            />
            {listening ? (
              <button type="button" className="min-h-14 rounded-2xl border-2 border-navy px-5 text-[22px]" onClick={stopListening}>
                {t(data.language, "done")}
              </button>
            ) : null}
          </div>
          <TypeFallback
            label={t(data.language, "typeInstead")}
            placeholder={t(data.language, "typePlaceholder")}
            sendLabel={t(data.language, "send")}
            onSubmit={(text) => commit(applyUserText(data, text))}
          />
        </section>
      ) : null}

      {data.ui.step === "documents" ? <DocumentView data={data} /> : null}

      {data.transcript.length > 0 ? (
        <section aria-label="transcript">
          <h2 className="text-[18px] font-semibold">Transcript</h2>
          <ul className="mt-2 flex flex-col gap-1">
            {data.transcript
              .filter((line) => line.role === "user")
              .map((line, index) => (
                <li key={`${line.at}-${index}`} className="text-[18px]">
                  {line.text}
                </li>
              ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
