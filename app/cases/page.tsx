"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import { defaultLanguage, isLangCode, t } from "@/lib/i18n";
import { deleteCase, loadCases, loadLanguage, saveLanguage } from "@/lib/storage";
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

function when(iso: string, lang: LangCode): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const locale = lang === "hi" ? "hi-IN" : "en-IN";
  return date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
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

  function changeLanguage(next: LangCode) {
    setLang(next);
    saveLanguage(next);
  }

  function remove(id: string) {
    deleteCase(id);
    setCases(loadCases());
    setPendingDelete(null);
  }

  return (
    <main className="pg-page">
      <AppHeader lang={lang} onLanguage={changeLanguage} />
      <h1 className="pg-h1">{t(lang, "myCases")}</h1>
      {cases.length === 0 ? (
        <section className="pg-stack">
          <p className="pg-lead">{t(lang, "noCases")}</p>
          <Link href="/" className="pg-btn pg-btn-action pg-btn-lg">
            {t(lang, "startOver")}
          </Link>
        </section>
      ) : null}
      <ul className="pg-case-list">
        {cases.map((item) => (
          <li key={item.id} className="pg-case">
            {money(item.amount) ? <p className="pg-case-amount">{money(item.amount)}</p> : null}
            <p className="pg-case-time">{when(item.createdAt, lang)}</p>
            <span className={`pg-pill pg-pill-${item.status}`}>{t(lang, STATUS[item.status])}</span>
            <Link href={`/case/${item.id}`} className="pg-btn pg-btn-navy">
              {t(lang, "openCase")}
            </Link>
            {pendingDelete === item.id ? (
              <div className="pg-choice">
                <button type="button" className="pg-btn pg-btn-action" onClick={() => remove(item.id)}>
                  {t(lang, "confirmDelete")}
                </button>
                <button type="button" className="pg-btn pg-btn-line" onClick={() => setPendingDelete(null)}>
                  {t(lang, "cancel")}
                </button>
              </div>
            ) : (
              <button type="button" className="pg-text-link pg-text-btn" onClick={() => setPendingDelete(item.id)}>
                {t(lang, "deleteCase")}
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
