"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { defaultLanguage, isLangCode, t } from "@/lib/i18n";
import { deleteCase, loadCases, loadLanguage } from "@/lib/storage";
import type { Case, LangCode } from "@/lib/types";

const STATUS = {
  draft: "statusDraft",
  ready: "statusReady",
  reported: "statusReported",
} as const;

function money(amount?: number): string {
  if (amount === undefined) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function when(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function CasesPage() {
  const [lang, setLang] = useState<LangCode>("hi");
  const [cases, setCases] = useState<Case[]>([]);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadLanguage();
    setLang(saved && isLangCode(saved) ? saved : defaultLanguage());
    setCases(loadCases());
  }, []);

  function remove(id: string) {
    deleteCase(id);
    setCases(loadCases());
    setPendingDelete(null);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-4 px-5 py-6">
      <Link href="/" className="text-[18px] underline">
        {t(lang, "home")}
      </Link>
      <h1 className="text-[28px] font-bold">{t(lang, "myCases")}</h1>
      {cases.length === 0 ? <p className="text-[20px]">{t(lang, "noCases")}</p> : null}
      <ul className="flex flex-col gap-3">
        {cases.map((item) => (
          <li key={item.id} className="rounded-2xl border border-navy/20 p-4">
            <p className="text-[18px] text-navy/70">{when(item.createdAt)}</p>
            <p className="text-[24px] font-semibold">{money(item.amount) || t(lang, STATUS[item.status])}</p>
            <p className="text-[18px]">{t(lang, STATUS[item.status])}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                href={`/case/${item.id}`}
                className="inline-flex min-h-14 items-center rounded-2xl bg-navy px-4 text-[18px] font-semibold text-white"
              >
                {t(lang, "openCase")}
              </Link>
              {pendingDelete === item.id ? (
                <>
                  <button
                    type="button"
                    className="min-h-14 rounded-2xl bg-action px-4 text-[18px] font-semibold text-white"
                    onClick={() => remove(item.id)}
                  >
                    {t(lang, "confirmDelete")}
                  </button>
                  <button type="button" className="min-h-14 px-3 text-[18px] underline" onClick={() => setPendingDelete(null)}>
                    {t(lang, "cancel")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="min-h-14 rounded-2xl border-2 border-navy px-4 text-[18px]"
                  onClick={() => setPendingDelete(item.id)}
                >
                  {t(lang, "deleteCase")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
