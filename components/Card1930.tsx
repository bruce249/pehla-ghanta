"use client";

import { useState } from "react";
import { cardLines, englishSummary, spokenCard } from "@/lib/documents";
import { plainHow, t, type MessageKey } from "@/lib/i18n";
import { speak } from "@/lib/speech";
import type { Case } from "@/lib/types";

function digitHeavy(value: string): boolean {
  return value.replace(/\D/g, "").length >= 6;
}

export default function Card1930({ data }: { data: Case }) {
  const [copied, setCopied] = useState(false);
  const summary = englishSummary(data);
  const lines = cardLines(data);

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function shown(key: string, value: string): string {
    if (data.language === "en") return value;
    if (key === "howLabel") return plainHow(data.language, data.fraudType, data.howItHappened) || value;
    if (key === "blockedLabel" && data.blockedYet !== undefined) {
      return t(data.language, data.blockedYet ? "yesShort" : "noShort");
    }
    if (key === "moreDebitsLabel" && data.moreDebits !== undefined) {
      return t(data.language, data.moreDebits ? "yesShort" : "noShort");
    }
    return value;
  }

  return (
    <section className="pg-stack" aria-label="1930 card">
      <article className="pg-script">
        <header className="pg-script-head">
          <p className="pg-script-number">1930</p>
        </header>
        <div className="pg-script-call">
          <a href="tel:1930" className="pg-btn pg-btn-action pg-btn-lg">
            {t(data.language, "call1930")}
          </a>
        </div>
        <ol className="pg-script-list">
          {lines.map((line, index) => (
            <li key={`${line.key}-${index}`} className="pg-script-line">
              <span className="pg-script-index" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <p className="pg-script-key">{t(data.language, line.key as MessageKey)}</p>
                <p className={digitHeavy(line.value) ? "pg-script-value pg-script-digits" : "pg-script-value"}>
                  {shown(line.key, line.value)}
                </p>
                {data.language !== "en" ? (
                  <p className="pg-script-en">
                    {t("en", line.key as MessageKey)}: {line.value}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </article>
      <div className="pg-actions">
        <button
          type="button"
          className="pg-btn pg-btn-navy"
          onClick={() => void speak(spokenCard(data, (key) => t(data.language, key as MessageKey)), data.language, { rate: 0.8 })}
        >
          {t(data.language, "readForMe")}
        </button>
        <div className="pg-actions-row">
          <a
            className="pg-btn pg-btn-line"
            href={`https://wa.me/?text=${encodeURIComponent(summary)}`}
            target="_blank"
            rel="noreferrer"
          >
            {t(data.language, "share")}
          </a>
          <button type="button" className="pg-btn pg-btn-line" onClick={() => void copy()}>
            {copied ? t(data.language, "copied") : t(data.language, "copy")}
          </button>
        </div>
      </div>
    </section>
  );
}
