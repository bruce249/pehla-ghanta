"use client";

import { useEffect, useRef, useState } from "react";
import AppHeader from "@/components/AppHeader";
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
  const [showType, setShowType] = useState(false);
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
    setResult(next);
    setSecondLook(null);
    setInterim("");
    const verdict = t(lang, VERDICT_KEY[next.verdict]);
    const reason = t(lang, next.code);
    void speak(`${verdict}. ${reason}`, lang);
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
      setShowType(true);
      return;
    }
    session.current = active;
    setListening(true);
  }

  function changeLanguage(next: LangCode) {
    setLang(next);
    saveLanguage(next);
  }

  const familyText = result
    ? `${t(lang, VERDICT_KEY[result.verdict])}. ${t(lang, result.code)}`
    : "";

  return (
    <main className="pg-page">
      <AppHeader lang={lang} onLanguage={changeLanguage} />
      {result ? (
        <section className={`pg-verdict pg-verdict-${result.verdict}`} aria-live="polite">
          <h1 className="pg-h1">{t(lang, VERDICT_KEY[result.verdict])}</h1>
          <p className="pg-lead">{t(lang, result.code)}</p>
          {secondLook ? <p className="pg-note">{secondLook}</p> : null}
          <a
            className="pg-btn pg-btn-navy pg-btn-lg"
            href={`https://wa.me/?text=${encodeURIComponent(familyText)}`}
            target="_blank"
            rel="noreferrer"
          >
            {t(lang, "callFamily")}
          </a>
          <button
            type="button"
            className="pg-btn pg-btn-line"
            onClick={() => {
              setResult(null);
              setSecondLook(null);
            }}
          >
            {t(lang, "checkAnother")}
          </button>
        </section>
      ) : (
        <>
          <h1 className="pg-h1">{t(lang, "scamCheck")}</h1>
          <p className="pg-lead" aria-live="polite">
            {t(lang, "scamPrompt")}
          </p>
          {interim ? (
            <p className="pg-interim pg-interim-on" aria-live="polite">
              {interim}
            </p>
          ) : null}
          <div className="pg-mic-row">
            <MicButton
              label={listening ? t(lang, "listening") : t(lang, "listenMic")}
              listening={listening}
              onPress={begin}
            />
          </div>
          {!supported ? <p className="pg-note">{t(lang, "voiceBestInChrome")}</p> : null}
          {showType || !supported ? (
            <TypeFallback
              label={t(lang, "typeInstead")}
              placeholder={t(lang, "typePlaceholder")}
              sendLabel={t(lang, "send")}
              onSubmit={judge}
            />
          ) : (
            <button type="button" className="pg-btn pg-btn-line" onClick={() => setShowType(true)}>
              {t(lang, "typeInstead")}
            </button>
          )}
        </>
      )}
    </main>
  );
}
