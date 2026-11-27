"use client";

import { useEffect, useRef, useState } from "react";
import { LANG_LABELS, t } from "@/lib/i18n";
import { LANG_CODES, type LangCode } from "@/lib/types";

export default function LanguageChip({
  lang,
  onChange,
}: {
  lang: LangCode;
  onChange: (lang: LangCode) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t(lang, "chooseLanguage")}
        className="min-h-14 rounded-full border-2 border-navy bg-white px-4 text-[18px] font-semibold text-navy"
        onClick={() => setOpen((value) => !value)}
      >
        {LANG_LABELS[lang]}
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label={t(lang, "chooseLanguage")}
          className="absolute right-0 z-20 mt-2 max-h-80 w-56 overflow-auto rounded-2xl border-2 border-navy bg-white"
        >
          {LANG_CODES.map((code) => (
            <li key={code}>
              <button
                type="button"
                role="option"
                aria-selected={code === lang}
                className={`min-h-14 w-full px-4 text-left text-[20px] ${
                  code === lang ? "bg-navy text-white" : "text-navy"
                }`}
                onClick={() => {
                  onChange(code);
                  setOpen(false);
                }}
              >
                {LANG_LABELS[code]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
