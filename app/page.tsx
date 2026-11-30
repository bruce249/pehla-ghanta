"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AppHeader from "@/components/AppHeader";
import MicButton from "@/components/MicButton";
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
    <main className="pg-page">
      <AppHeader lang={lang} onLanguage={changeLanguage} heading="h1" />

      <div className="pg-hero-block">
        <h1 className="pg-h1 pg-center">{t(lang, "homeTitle")}</h1>
        <p className="pg-lead pg-center">{t(lang, "homeLead")}</p>
        <MicButton variant="hero" label={t(lang, "micCta")} listening={false} onPress={() => startCase(false)} />
        <Link href="/scam-check" className="pg-btn pg-btn-line">
          {t(lang, "scamCheck")}
        </Link>
        {/* No mic, no key: the example plays the whole hour by itself in about a minute. */}
        <button type="button" onClick={() => startCase(true)} className="pg-btn pg-btn-quiet pg-demo-cta">
          ▶ {t(lang, "tryDemo")}
        </button>
      </div>

      <nav className="pg-link-row">
        <Link href="/cases" className="pg-text-link">
          {t(lang, "myCases")}
        </Link>
      </nav>

      <footer className="pg-footer">{t(lang, "footer")}</footer>
    </main>
  );
}
