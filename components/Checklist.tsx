"use client";

import { CHECKLIST, checklistState } from "@/lib/flow";
import { t } from "@/lib/i18n";
import { displayValue } from "@/lib/storage";
import type { Case } from "@/lib/types";

const LABEL: Record<string, "checkName" | "checkBank" | "checkAmount" | "checkTime" | "checkUtr" | "checkWhere" | "checkHow" | "checkSafety"> = {
  identity: "checkName",
  bank: "checkBank",
  amount: "checkAmount",
  debitTime: "checkTime",
  utr: "checkUtr",
  moneyWentTo: "checkWhere",
  how: "checkHow",
  safety: "checkSafety",
};

function shown(c: Case, field: string): string {
  const value = (c as unknown as Record<string, unknown>)[field];
  if (value === undefined || value === "") return "";
  if (typeof value === "boolean") return value ? "yes" : "no";
  if (field === "debitTime") {
    const date = new Date(String(value));
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    }
  }
  return displayValue(field, String(value));
}

export default function Checklist({
  data,
  onEdit,
}: {
  data: Case;
  onEdit: (field: string) => void;
}) {
  return (
    <ol className="flex flex-col gap-2">
      {CHECKLIST.map((item, index) => {
        const done = checklistState(data, item.fields) === "done";
        const detail = item.fields.map((field) => shown(data, field)).filter(Boolean).join(", ");
        return (
          <li key={item.key} className="flex min-h-14 items-center gap-3 rounded-2xl border border-navy/15 px-3">
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[18px] font-bold ${
                done ? "bg-done text-white" : "border-2 border-navy/30 text-navy/50"
              }`}
            >
              {done ? "✓" : index + 1}
            </span>
            <span className="flex-1 text-[18px] leading-snug">
              {t(data.language, LABEL[item.key])}
              {detail ? <span className="mt-1 block text-[16px] text-navy/70">{detail}</span> : null}
            </span>
            <button
              type="button"
              onClick={() => onEdit(item.fields[0])}
              className="min-h-14 px-2 text-[18px] underline"
            >
              {t(data.language, "edit")}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
