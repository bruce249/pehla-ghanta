"use client";

import { CHECKLIST, checklistState } from "@/lib/flow";
import { plainHow, t } from "@/lib/i18n";
import { displayValue } from "@/lib/storage";
import type { Case } from "@/lib/types";

const LABEL = {
  identity: "checkName",
  bank: "checkBank",
  amount: "checkAmount",
  debitTime: "checkTime",
  utr: "checkUtr",
  moneyWentTo: "checkWhere",
  how: "checkHow",
  safety: "checkSafety",
} as const;

function money(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function shown(data: Case, field: string): string {
  const value = (data as unknown as Record<string, unknown>)[field];
  if (value === undefined || value === "") return "";
  if (typeof value === "boolean") return t(data.language, value ? "yesShort" : "noShort");
  if (field === "amount" && typeof value === "number") return money(value);
  if (field === "howItHappened") return plainHow(data.language, data.fraudType, data.howItHappened);
  if (field === "debitTime") {
    const date = new Date(String(value));
    if (!Number.isNaN(date.getTime())) {
      const locale = data.language === "hi" ? "hi-IN" : "en-IN";
      return date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
    }
  }
  return displayValue(field, String(value));
}

export default function Checklist({
  data,
  activeField,
  onEdit,
}: {
  data: Case;
  activeField?: string;
  onEdit: (field: string) => void;
}) {
  return (
    <section className="pg-stack">
      <h2 className="pg-section">{t(data.language, "savedTitle")}</h2>
      <ol className="pg-check-list">
        {CHECKLIST.map((item, index) => {
          const done = checklistState(data, item.fields) === "done";
          const now = activeField ? item.fields.includes(activeField) : false;
          const detail = item.fields.map((field) => shown(data, field)).filter(Boolean).join(", ");
          const state = done ? "pg-check pg-check-done" : now ? "pg-check pg-check-now" : "pg-check";
          return (
            <li key={item.key} className={state}>
              <span className="pg-check-mark" aria-hidden="true">
                {done ? "✓" : index + 1}
              </span>
              <span className="pg-check-copy">
                <span className="pg-check-label">{t(data.language, LABEL[item.key as keyof typeof LABEL])}</span>
                {detail ? <span className="pg-check-detail">{detail}</span> : null}
              </span>
              <button type="button" onClick={() => onEdit(item.fields[0])} className="pg-btn pg-btn-line pg-btn-slim">
                {t(data.language, "edit")}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
