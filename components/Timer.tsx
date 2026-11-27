"use client";

import { useEffect, useState } from "react";
import { fill, t } from "@/lib/i18n";
import { minutesSinceDebit, timerTone } from "@/lib/timer";
import type { LangCode } from "@/lib/types";

const TONE_CLASS = {
  ok: "text-done",
  soon: "text-warn",
  late: "text-late",
};

export default function Timer({
  debitTime,
  createdAt,
  lang,
}: {
  debitTime?: string;
  createdAt: string;
  lang: LangCode;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const minutes = minutesSinceDebit(debitTime, createdAt, now);
  const tone = timerTone(minutes);

  return (
    <p className={`text-[28px] font-bold ${TONE_CLASS[tone]}`} aria-live="polite">
      {fill(t(lang, "minutesSince"), { n: minutes })}
    </p>
  );
}
