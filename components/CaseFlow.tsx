"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AppHeader from "@/components/AppHeader";
import Card1930 from "@/components/Card1930";
import Checklist from "@/components/Checklist";
import DocumentView from "@/components/DocumentView";
import MicButton from "@/components/MicButton";
import RightNowScreen from "@/components/RightNowScreen";
import TypeFallback from "@/components/TypeFallback";
import LiveFacts from "@/components/LiveFacts";
import { nextDemoMove, type DemoMove } from "@/lib/demo";
import { applyLlmFacts, type LlmFacts } from "@/lib/extract/merge";
import {
  CHECKLIST,
  acknowledgeHangup,
  applyUserText,
  beginEdit,
  checklistState,
  finishRightNow,
  nextAction,
  questionKey,
  readBackSpeech,
  tickRightNow,
} from "@/lib/flow";
import { fill, t, type MessageKey } from "@/lib/i18n";
import { cancelSpeak, listen, recognitionSupported, speak, type ListenSession } from "@/lib/speech";
import { emptyFieldStatus, getCase, loadLanguage, saveCase } from "@/lib/storage";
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

function rupees(value: string): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value));
}

/** What the read-back says: an amount as money, anything else digit by digit. */
function readbackWords(field: string, value: string): string {
  return field === "amount" ? rupees(value) : readBackSpeech(value);
}

function DigitLine({ field, value }: { field: string; value: string }) {
  if (field === "amount") return <h1 className="pg-prompt pg-digits">{rupees(value)}</h1>;
  const groups = readBackSpeech(value).split(" . ");
  return (
    <h1 className="pg-prompt pg-digits">
      {groups.map((group, index) => (
        <span key={`${group}-${index}`} className="pg-digit-group">
          {group}
        </span>
      ))}
    </h1>
  );
}

function promptFor(data: Case): string {
  if (data.stillOnCall && !data.ui.hungUpAck) return t(data.language, "hangUpNow");
  if (data.ui.step === "listen") {
    return t(data.language, data.ui.askRepeat ? "repeatCloser" : "listenPrompt");
  }
  if (data.ui.step === "rightNow") return t(data.language, "rightNowTitle");
  if (data.ui.step === "card") return t(data.language, "call1930");
  if (data.ui.step === "ack") {
    if (data.ui.readback) return `${readbackWords(data.ui.readback.field, data.ui.readback.value)}. ${t(data.language, "sahiHai")}`;
    return t(data.language, "ackPrompt");
  }
  if (data.ui.step === "documents") return t(data.language, "ackSaved");
  if (data.ui.readback) {
    return `${readbackWords(data.ui.readback.field, data.ui.readback.value)}. ${t(data.language, "sahiHai")}`;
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
  const [offlineExtract, setOfflineExtract] = useState(false);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [typing, setTyping] = useState(false);
  const [spokenPrompt, setSpokenPrompt] = useState("");
  const session = useRef<ListenSession | null>(null);
  const dataRef = useRef<Case | null>(null);
  const heard = useRef("");
  const submitRef = useRef<(text: string) => void>(() => undefined);
  const demoMoveRef = useRef<(move: DemoMove) => void>(() => undefined);
  const demoTimers = useRef<number[]>([]);

  useEffect(() => {
    const found = getCase(id);
    if (!found) setMissing(true);
    else setData(hydrate(found));
    setSupported(recognitionSupported());
    fetch("/api/health")
      .then((response) => response.json())
      .then((body: { llm?: boolean }) => setOfflineExtract(!body.llm))
      .catch(() => setOfflineExtract(true));
  }, [id]);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const prompt = data ? promptFor(data) : "";
  const lang = data?.language;

  // Speak each new prompt once. spokenPrompt marks when it has finished, so
  // the demo waits for the app to stop talking before it "answers".
  useEffect(() => {
    if (!lang || !prompt) return;
    let alive = true;
    setSpokenPrompt("");
    const done = () => {
      if (alive) setSpokenPrompt(prompt);
    };
    const fallback = window.setTimeout(done, 8000);
    void speak(prompt, lang).then(() => {
      window.clearTimeout(fallback);
      done();
    });
    return () => {
      alive = false;
      window.clearTimeout(fallback);
      cancelSpeak();
    };
  }, [lang, prompt]);

  useEffect(() => {
    const timers = demoTimers;
    return () => timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // The demo plays itself: it waits for each prompt to be read aloud, then
  // "speaks" the next answer word by word, the way recognition fills in.
  useEffect(() => {
    if (!data?.ui.demo || !demoPlaying || typing) return;
    if (prompt && spokenPrompt !== prompt) return;
    const move = nextDemoMove(data);
    if (!move) return;
    const pause =
      move.type === "toAck" ? 5000 : move.type === "rightNow" ? 4000 : move.type === "hangup" ? 1500 : 700;
    const timer = window.setTimeout(() => demoMoveRef.current(move), pause);
    return () => window.clearTimeout(timer);
  }, [data, demoPlaying, typing, spokenPrompt, prompt]);

  function commit(next: Case) {
    saveCase(next);
    setData(next);
    setInterim("");
    heard.current = "";
    setShowType(false);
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
        submitText(text);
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

  function submitText(text: string) {
    const current = dataRef.current;
    if (!current) return;
    const ruled = applyUserText(current, text);
    commit(ruled);
    void fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript: text }),
    })
      .then((response) => response.json())
      .then((body: { available?: boolean; facts?: LlmFacts | null }) => {
        if (body.available === false) setOfflineExtract(true);
        const latest = dataRef.current;
        if (!latest || !body.facts) return;
        commit(applyLlmFacts(latest, body.facts, text));
      })
      .catch(() => undefined);
  }
  submitRef.current = submitText;

  function clearDemoTimers() {
    demoTimers.current.forEach((timer) => window.clearTimeout(timer));
    demoTimers.current = [];
  }

  /** Fill the transcript word by word, then hand it to the pipeline as if heard. */
  function sayLikeVoice(text: string) {
    clearDemoTimers();
    setTyping(true);
    const words = text.split(/\s+/);
    const pace = 150;
    words.forEach((_word, index) => {
      demoTimers.current.push(
        window.setTimeout(() => setInterim(words.slice(0, index + 1).join(" ")), pace * (index + 1)),
      );
    });
    demoTimers.current.push(
      window.setTimeout(() => {
        setTyping(false);
        submitRef.current(text);
      }, pace * words.length + 1100),
    );
  }

  function runDemoMove(move: DemoMove, animated: boolean) {
    const latest = dataRef.current;
    if (!latest) return;
    if (move.type === "say") {
      if (animated) sayLikeVoice(move.text);
      else submitText(move.text);
    }
    if (move.type === "hangup") commit(acknowledgeHangup(latest));
    if (move.type === "rightNow") commit(finishRightNow(latest));
    if (move.type === "toAck") {
      commit({ ...latest, ui: { ...latest.ui, step: "ack", readback: undefined } });
    }
  }
  demoMoveRef.current = (move) => runDemoMove(move, true);

  function advanceDemo() {
    const latest = dataRef.current;
    if (!latest) return;
    const move = nextDemoMove(latest);
    if (move) runDemoMove(move, false);
  }

  function toggleDemo() {
    if (demoPlaying) {
      clearDemoTimers();
      setTyping(false);
      setInterim("");
      cancelSpeak();
    }
    setDemoPlaying(!demoPlaying);
  }

  function changeLanguage(lang: LangCode) {
    if (!data) return;
    commit({ ...data, language: lang });
  }

  if (missing) {
    const saved = loadLanguage();
    const lang = saved || "hi";
    return (
      <main className="pg-page">
        <h1 className="pg-h1">{t(lang, "missingCase")}</h1>
        <Link href="/" className="pg-btn pg-btn-navy pg-btn-lg">
          {t(lang, "startOver")}
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="pg-page">
        <p className="pg-prompt">...</p>
      </main>
    );
  }

  const hangup = data.stillOnCall && !data.ui.hungUpAck;
  const action = nextAction(data);
  const asking = action.type === "ask" ? action.field : undefined;
  const yesNoAsk = asking === "blockedYet" || asking === "moreDebits";
  const demoIntro = data.ui.demo && data.ui.step === "listen" && data.transcript.length === 0 && !data.ui.askRepeat;
  const autoDemo = data.ui.demo && demoPlaying;
  const showDemoNext = Boolean(
    data.ui.demo &&
      !demoPlaying &&
      nextDemoMove(data) &&
      (data.ui.step === "questions" || data.ui.step === "ack") &&
      !data.ui.readback &&
      !yesNoAsk,
  );
  const needType =
    showType || !supported || data.ui.askRepeat || micError === "not-allowed" || micError === "network" || data.ui.step === "ack";
  const activeField = data.ui.readback?.field || asking;
  const doneCount = CHECKLIST.filter((item) => checklistState(data, item.fields) === "done").length;
  const micLabel = listening
    ? t(data.language, "listening")
    : data.ui.step === "listen"
      ? t(data.language, "listenMic")
      : t(data.language, "speakNow");

  return (
    <main className="pg-page">
      <AppHeader lang={data.language} onLanguage={changeLanguage} />
      {data.ui.demo ? (
        <div className="pg-demo-bar">
          <span>{t(data.language, data.ui.step === "documents" ? "demoDone" : "demoNote")}</span>
          {data.ui.step !== "documents" ? (
            <button type="button" className="pg-btn pg-btn-line pg-btn-slim" onClick={toggleDemo} aria-pressed={!demoPlaying}>
              {demoPlaying ? `⏸ ${t(data.language, "demoPause")}` : `▶ ${t(data.language, "demoPlay")}`}
            </button>
          ) : null}
        </div>
      ) : null}

      {hangup ? (
        <section className="pg-hangup" aria-live="polite">
          <h1 className="pg-prompt">{t(data.language, "hangUpNow")}</h1>
          <button type="button" className="pg-btn pg-btn-action pg-btn-lg" onClick={() => commit(acknowledgeHangup(data))}>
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
        <section className="pg-stack">
          {data.ui.step === "questions" ? (
            <p className="pg-kicker">{fill(t(data.language, "progress"), { done: doneCount, total: CHECKLIST.length })}</p>
          ) : null}
          {data.ui.readback ? (
            <div className="pg-readback" aria-live="polite">
              <DigitLine field={data.ui.readback.field} value={data.ui.readback.value} />
              <p className="pg-lead">{t(data.language, "sahiHai")}</p>
            </div>
          ) : (
            <h1 className="pg-prompt" aria-live="polite">
              {prompt}
            </h1>
          )}
          {data.ui.allowSkip ? <p className="pg-note pg-note-warn">{t(data.language, "invalidNumber")}</p> : null}
          {interim ? (
            <p className={typing ? "pg-interim pg-interim-on pg-typing" : "pg-interim pg-interim-on"} aria-live="polite">
              {interim}
            </p>
          ) : null}
          {interim && !data.ui.readback ? <LiveFacts text={interim} lang={data.language} focus={data.ui.step === "questions" ? asking : undefined} /> : null}

          {demoIntro ? <p className="pg-note">{t(data.language, "demoWait")}</p> : null}

          {data.ui.readback ? (
            <div className="pg-choice">
              <button type="button" className="pg-btn pg-btn-navy pg-btn-lg" onClick={() => submitText("haan")}>
                {t(data.language, "yesBtn")}
              </button>
              <button type="button" className="pg-btn pg-btn-line pg-btn-lg" onClick={() => submitText("nahi")}>
                {t(data.language, "noBtn")}
              </button>
            </div>
          ) : null}

          {yesNoAsk && !data.ui.readback ? (
            <div className="pg-choice">
              <button type="button" className="pg-btn pg-btn-navy pg-btn-lg" onClick={() => submitText("haan")}>
                {t(data.language, "yesShort")}
              </button>
              <button type="button" className="pg-btn pg-btn-line pg-btn-lg" onClick={() => submitText("nahi")}>
                {t(data.language, "noShort")}
              </button>
            </div>
          ) : null}

          {showDemoNext ? (
            <button type="button" className="pg-btn pg-btn-action pg-btn-lg" onClick={advanceDemo}>
              {t(data.language, "demoNext")}
            </button>
          ) : null}

          {!autoDemo && !demoIntro && !data.ui.readback && !yesNoAsk && !showDemoNext ? (
            <div className="pg-mic-row">
              <MicButton label={micLabel} listening={listening} onPress={beginListen} />
              {listening ? (
                <button type="button" className="pg-btn pg-btn-line" onClick={stopListening}>
                  {t(data.language, "done")}
                </button>
              ) : null}
            </div>
          ) : null}

          {!supported ? <p className="pg-note">{t(data.language, "voiceBestInChrome")}</p> : null}
          {micError === "not-allowed" ? <p className="pg-note pg-note-warn">{t(data.language, "micDenied")}</p> : null}
          {micError === "network" ? <p className="pg-note pg-note-warn">{t(data.language, "offlineSpeech")}</p> : null}

          {data.ui.step === "questions" && !autoDemo ? (
            <button type="button" className="pg-btn pg-btn-quiet" onClick={() => submitText("pata nahi")}>
              {t(data.language, "skip")}
            </button>
          ) : null}

          {autoDemo ? null : needType && !demoIntro ? (
            <TypeFallback
              label={t(data.language, "typeInstead")}
              placeholder={t(data.language, "typePlaceholder")}
              sendLabel={t(data.language, "send")}
              note={data.ui.askRepeat ? t(data.language, "repeatCloser") : undefined}
              onSubmit={submitText}
            />
          ) : !demoIntro && !data.ui.readback ? (
            <button type="button" className="pg-btn pg-btn-line" onClick={() => setShowType(true)}>
              {t(data.language, "typeInstead")}
            </button>
          ) : null}

          {data.ui.step === "questions" ? (
            <Checklist data={data} activeField={activeField} onEdit={(field) => commit(beginEdit(data, field))} />
          ) : null}
        </section>
      ) : null}

      {data.ui.step === "card" ? (
        <section className="pg-stack" aria-live="polite">
          <h1 className="pg-h1">{t(data.language, "call1930")}</h1>
          <p className="pg-lead">{t(data.language, "cardLead")}</p>
          <Card1930 data={data} />
          <p className="pg-note">{t(data.language, "notFiledYet")}</p>
          <button
            type="button"
            className="pg-btn pg-btn-navy pg-btn-lg"
            onClick={() => commit({ ...data, ui: { ...data.ui, step: "ack" } })}
          >
            {t(data.language, "afterCallBtn")}
          </button>
        </section>
      ) : null}

      {data.ui.step === "ack" ? (
        <section className="pg-stack">
          {data.ui.readback ? (
            <div className="pg-readback" aria-live="polite">
              <DigitLine field={data.ui.readback.field} value={data.ui.readback.value} />
              <p className="pg-lead">{t(data.language, "sahiHai")}</p>
            </div>
          ) : (
            <h1 className="pg-prompt" aria-live="polite">
              {prompt}
            </h1>
          )}
          <p className="pg-note">{t(data.language, "notFiledYet")}</p>
          {interim ? (
            <p className={typing ? "pg-interim pg-interim-on pg-typing" : "pg-interim pg-interim-on"} aria-live="polite">
              {interim}
            </p>
          ) : null}
          {data.ui.readback ? (
            <div className="pg-choice">
              <button type="button" className="pg-btn pg-btn-navy pg-btn-lg" onClick={() => submitText("haan")}>
                {t(data.language, "yesBtn")}
              </button>
              <button type="button" className="pg-btn pg-btn-line pg-btn-lg" onClick={() => submitText("nahi")}>
                {t(data.language, "noBtn")}
              </button>
            </div>
          ) : showDemoNext ? (
            <button type="button" className="pg-btn pg-btn-action pg-btn-lg" onClick={advanceDemo}>
              {t(data.language, "demoNext")}
            </button>
          ) : autoDemo ? null : (
            <div className="pg-mic-row">
              <MicButton label={micLabel} listening={listening} onPress={beginListen} />
              {listening ? (
                <button type="button" className="pg-btn pg-btn-line" onClick={stopListening}>
                  {t(data.language, "done")}
                </button>
              ) : null}
            </div>
          )}
          {!data.ui.readback && !autoDemo ? (
            <button type="button" className="pg-btn pg-btn-quiet" onClick={() => submitText("pata nahi")}>
              {t(data.language, "ackSkip")}
            </button>
          ) : null}
          {needType && !data.ui.readback && !autoDemo ? (
            <TypeFallback
              label={t(data.language, "typeInstead")}
              placeholder={t(data.language, "typePlaceholder")}
              sendLabel={t(data.language, "send")}
              onSubmit={submitText}
            />
          ) : null}
        </section>
      ) : null}

      {data.ui.step === "documents" ? <DocumentView data={data} /> : null}

      {offlineExtract && data.ui.step !== "documents" ? (
        <p className="pg-footnote">{t(data.language, "offlineExtract")}</p>
      ) : null}
    </main>
  );
}
