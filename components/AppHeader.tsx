"use client";

import Link from "next/link";
import LanguageChip from "@/components/LanguageChip";
import { t } from "@/lib/i18n";
import type { LangCode } from "@/lib/types";

export default function AppHeader({
  lang,
  onLanguage,
  heading = "p",
}: {
  lang: LangCode;
  onLanguage: (lang: LangCode) => void;
  heading?: "h1" | "p";
}) {
  return (
    <header className="pg-header">
      <div className="pg-lockup">
        {heading === "h1" ? (
          <p className="pg-brand">Pehla Ghanta</p>
        ) : (
          <Link href="/" className="pg-home">
            {t(lang, "home")}
          </Link>
        )}
      </div>
      <LanguageChip lang={lang} onChange={onLanguage} />
    </header>
  );
}
