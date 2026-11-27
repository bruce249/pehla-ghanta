"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LanguageChip from "@/components/LanguageChip";
import { defaultLanguage, isLangCode, t } from "@/lib/i18n";
import { createCase, loadLanguage, saveCase, saveLanguage } from "@/lib/storage";
import type { LangCode } from "@/lib/types";

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<LangCode>("hi");

  useEffect(() => {
    const saved = loadLanguage();
    if (saved && isLangCode(saved)) setLang(saved);
    else setLang(defaultLanguage());
  }, []);

  function changeLanguage(next: LangCode) {
    setLang(next);
    saveLanguage(next);
  }

  function startCase(demo: boolean) {
    const fresh = createCase(lang, demo);
    saveCase(fresh);
    router.push(demo ? `/case/${fresh.id}?demo=1` : `/case/${fresh.id}`);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-tight">Pehla Ghanta</h1>
          <p className="mt-1 text-[20px] leading-snug">{t(lang, "tagline")}</p>
        </div>
        <LanguageChip lang={lang} onChange={changeLanguage} />
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-10">
        <button
          type="button"
          onClick={() => startCase(false)}
          className="flex h-56 w-56 items-center justify-center rounded-full bg-action px-6 text-center text-[28px] font-bold leading-tight text-white"
          aria-label={t(lang, "micCta")}
        >
          {t(lang, "micCta")}
        </button>
        <Link
          href="/scam-check"
          className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-navy px-4 text-center text-[22px] font-semibold"
        >
          {t(lang, "scamCheck")}
        </Link>
      </div>

      <nav className="flex flex-col gap-2 pb-4">
        <Link href="/cases" className="min-h-14 text-[20px] underline">
          {t(lang, "myCases")}
        </Link>
        <button
          type="button"
          onClick={() => startCase(true)}
          className="min-h-14 text-left text-[20px] underline"
        >
          {t(lang, "tryDemo")}
        </button>
      </nav>

      <footer className="border-t border-navy/15 pt-4 text-[18px] leading-snug text-navy/80">
        {t(lang, "footer")}
      </footer>
    </main>
  );
}
