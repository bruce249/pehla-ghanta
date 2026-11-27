"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import LanguageChip from "@/components/LanguageChip";
import MicButton from "@/components/MicButton";
import TypeFallback from "@/components/TypeFallback";
import { defaultLanguage, isLangCode, t } from "@/lib/i18n";
import { classifyScam, type ScamResult } from "@/lib/scamRules";
import { listen, recognitionSupported, speak, type ListenSession } from "@/lib/speech";
import { loadLanguage, saveLanguage } from "@/lib/storage";
import type { LangCode } from "@/lib/types";

const VERDICT_KEY = {
  scam: "scamLikely",
  maybe: "scamMaybe",
  unsure: "scamUnsure",
} as const;

export default function ScamCheckPage() {
  const [lang, setLang] = useState<LangCode>("hi");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [result, setResult] = useState<ScamResult | null>(null);
  const [secondLook, setSecondLook] = useState<string | null>(null);
  const [story, setStory] = useState("");
  const session = useRef<ListenSession | null>(null);
  const heard = useRef("");

  useEffect(() => {
    const saved = loadLanguage();
    setLang(saved && isLangCode(saved) ? saved : defaultLanguage());
    setSupported(recognitionSupported());
  }, []);

  useEffect(() => {
    void speak(t(lang, "scamPrompt"), lang);
    return () => {
      session.current?.stop();
    };
  }, [lang]);

  function judge(text: string) {
    const next = classifyScam(text);
    setStory(text);
    setResult(next);
    setSecondLook(null);
    setInterim("");
    void speak(`${t(lang, VERDICT_KEY[next.verdict])}. ${next.reason}`, lang);
    void fetch("/api/scam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript: text }),
    })
      .then((response) => response.json())
      .then((body: { available?: boolean; opinion?: { reason?: string } | null }) => {
        if (body.available && body.opinion?.reason && next.verdict !== "scam") setSecondLook(body.opinion.reason);
      })
      .catch(() => undefined);
  }

  function begin() {
    session.current?.stop();
    heard.current = "";
    const active = listen(lang, {
      onInterim: (text) => {
        heard.current = text;
        setInterim(text);
      },
      onFinal: (text) => {
        heard.current = text;
        setInterim(text);
      },
      onError: () => setSupported(false),
      onEnd: (reason) => {
        setListening(false);
        if (reason !== "error" && heard.current.trim()) judge(heard.current.trim());
      },
    });
    if (!active) {
      setSupported(false);
      return;
    }
    session.current = active;
    setListening(true);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-5 px-5 py-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <Link href="/" className="text-[18px] underline">
            {t(lang, "home")}
          </Link>
          <h1 className="text-[28px] font-bold">{t(lang, "scamCheck")}</h1>
        </div>
        <LanguageChip
          lang={lang}
          onChange={(next) => {
            setLang(next);
            saveLanguage(next);
          }}
        />
      </header>
      <p className="text-[24px] leading-snug" aria-live="polite">
        {t(lang, "scamPrompt")}
      </p>
      <p className="min-h-8 text-[20px]" aria-live="polite">
        {interim || story}
      </p>
      <MicButton label={listening ? t(lang, "listening") : t(lang, "micCta")} listening={listening} onPress={begin} />
      {!supported ? <p className="text-[20px]">{t(lang, "voiceBestInChrome")}</p> : null}
      <TypeFallback
        label={t(lang, "typeInstead")}
        placeholder={t(lang, "typePlaceholder")}
        sendLabel={t(lang, "send")}
        onSubmit={judge}
      />
      {result ? (
        <section className="rounded-3xl border-2 border-navy px-4 py-5" aria-live="polite">
          <h2 className="text-[28px] font-bold">{t(lang, VERDICT_KEY[result.verdict])}</h2>
          <p className="mt-2 text-[20px] leading-snug">{result.reason}</p>
          {secondLook ? <p className="mt-2 text-[18px]">{secondLook}</p> : null}
          <button
            type="button"
            className="mt-4 min-h-14 w-full rounded-2xl bg-navy text-[20px] font-semibold text-white"
            onClick={() => void speak(`${t(lang, "callFamily")}. ${result.reason}`, lang)}
          >
            {t(lang, "callFamily")}
          </button>
        </section>
      ) : null}
    </main>
  );
}
