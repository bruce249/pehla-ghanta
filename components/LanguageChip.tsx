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
    <div ref={rootRef} className="pg-lang">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t(lang, "chooseLanguage")}
        className="pg-lang-btn"
        onClick={() => setOpen((value) => !value)}
      >
        {LANG_LABELS[lang]}
      </button>
      {open ? (
        <ul role="listbox" aria-label={t(lang, "chooseLanguage")} className="pg-lang-menu">
          {LANG_CODES.map((code) => (
            <li key={code}>
              <button
                type="button"
                role="option"
                aria-selected={code === lang}
                className="pg-lang-option"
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
