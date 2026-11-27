"use client";

import { useEffect, useState } from "react";
import { defaultLanguage, isLangCode, t } from "@/lib/i18n";
import { loadLanguage } from "@/lib/storage";
import type { LangCode } from "@/lib/types";

export default function OfflineBanner() {
  const [online, setOnline] = useState(true);
  const [lang, setLang] = useState<LangCode>("hi");

  useEffect(() => {
    const saved = loadLanguage();
    setLang(saved && isLangCode(saved) ? saved : defaultLanguage());
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (online) return null;
  return (
    <p role="status" className="bg-warn px-4 py-3 text-center text-[20px] font-semibold text-white">
      {t(lang, "offlineBanner")}
    </p>
  );
}
