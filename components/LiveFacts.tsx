"use client";

import { useMemo } from "react";
import { extractRules } from "@/lib/extract/rules";
import { groupDigits } from "@/lib/extract/numbers";
import { fill, plainHow, t, type MessageKey } from "@/lib/i18n";
import { displayValue } from "@/lib/storage";
import type { LangCode } from "@/lib/types";

interface Chip {
  key: string;
  label: string;
  value: string;
  alert?: boolean;
}

function money(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function minutesAgo(iso: string, now: number): number {
  return Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
}

/**
 * Facts pulled from the words while the person is still speaking.
 * Each chip appears the moment its fact is heard, so the person (and
 * anyone watching) can see the app understood, before they stop talking.
 * Runs the same offline rules as the real extraction; nothing is saved here.
 */
const CHIP_FIELD: Record<string, string> = {
  amount: "amount",
  bank: "bankOrWallet",
  time: "debitTime",
  how: "howItHappened",
  utr: "utr",
  where: "moneyWentTo",
  name: "name",
  phone: "callbackNumber",
};

export default function LiveFacts({ text, lang, focus }: { text: string; lang: LangCode; focus?: string }) {
  const chips = useMemo<Chip[]>(() => {
    const words = text.trim();
    if (words.split(/\s+/).length < 2) return [];
    const { fields } = extractRules(words, undefined, { focus });
    const now = Date.now();
    const label = (key: MessageKey) => t(lang, key);
    const out: Chip[] = [];
    if (fields.stillOnCall) out.push({ key: "call", label: "!", value: label("hangUpNow"), alert: true });
    if (fields.fraudType === "OTP_SHARED" || /\b(otp|pin)\b/i.test(words) || /ओटीपी|पिन/.test(words)) {
      out.push({ key: "secret", label: "!", value: label("secretAlert"), alert: true });
    }
    if (typeof fields.amount === "number") out.push({ key: "amount", label: label("amountLabel"), value: money(fields.amount) });
    if (fields.bankOrWallet) out.push({ key: "bank", label: label("bankLabel"), value: fields.bankOrWallet });
    if (fields.debitTime) {
      out.push({ key: "time", label: label("timeLabel"), value: fill(label("minsAgo"), { n: minutesAgo(fields.debitTime, now) }) });
    }
    if (fields.fraudType) {
      out.push({ key: "how", label: label("howLabel"), value: plainHow(lang, fields.fraudType, fields.howItHappened) });
    }
    if (fields.utr) out.push({ key: "utr", label: label("checkUtr"), value: groupDigits(fields.utr) });
    if (fields.moneyWentTo) out.push({ key: "where", label: label("whereLabel"), value: displayValue("moneyWentTo", fields.moneyWentTo) });
    if (fields.name) out.push({ key: "name", label: label("nameLabel"), value: fields.name });
    if (fields.callbackNumber) out.push({ key: "phone", label: label("phoneLabel"), value: displayValue("callbackNumber", fields.callbackNumber) });
    // While answering one question, only show what answers it (and alerts).
    return focus ? out.filter((chip) => chip.alert || CHIP_FIELD[chip.key] === focus) : out;
  }, [text, lang, focus]);

  if (chips.length === 0) return null;
  return (
    <section className="pg-live" aria-live="polite" aria-label={t(lang, "heardSoFar")}>
      <p className="pg-live-head">{t(lang, "heardSoFar")}</p>
      <ul className="pg-live-list">
        {chips.map((chip) => (
          <li key={chip.key} className={chip.alert ? "pg-chip pg-chip-alert" : "pg-chip"}>
            {chip.alert ? null : <span className="pg-chip-label">{chip.label}</span>}
            <span className="pg-chip-value">{chip.value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
