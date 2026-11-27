"use client";

import { useState } from "react";
import { cardLines, englishSummary, spokenCard } from "@/lib/documents";
import { t, type MessageKey } from "@/lib/i18n";
import { speak } from "@/lib/speech";
import type { Case } from "@/lib/types";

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

  return (
    <section className="flex flex-col gap-4" aria-label="1930 card">
      <h2 className="text-[28px] font-bold">{t(data.language, "call1930")}</h2>
      <dl className="flex flex-col gap-4">
        {lines.map((line, index) => (
          <div key={`${line.key}-${index}`}>
            <dt className="text-[22px] font-semibold">{t(data.language, line.key as MessageKey)}</dt>
            <dd className="text-[26px] leading-snug">{line.value}</dd>
            {data.language !== "en" ? (
              <p className="text-[18px] text-navy/70">
                {t("en", line.key as MessageKey)}: {line.value}
              </p>
            ) : null}
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3">
        <a
          href="tel:1930"
          className="flex min-h-14 items-center justify-center rounded-2xl bg-action text-[22px] font-bold text-white"
        >
          {t(data.language, "call1930")}
        </a>
        <button
          type="button"
          className="min-h-14 rounded-2xl border-2 border-navy text-[20px] font-semibold"
          onClick={() => void speak(spokenCard(data, (key) => t(data.language, key as MessageKey)), data.language, { rate: 0.8 })}
        >
          {t(data.language, "readForMe")}
        </button>
        <a
          className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-navy text-[20px] font-semibold"
          href={`https://wa.me/?text=${encodeURIComponent(summary)}`}
          target="_blank"
          rel="noreferrer"
        >
          {t(data.language, "share")}
        </a>
        <button type="button" className="min-h-14 rounded-2xl border-2 border-navy text-[20px]" onClick={() => void copy()}>
          {copied ? t(data.language, "copied") : t(data.language, "copy")}
        </button>
      </div>
    </section>
  );
}
