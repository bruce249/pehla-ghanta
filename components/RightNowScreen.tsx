"use client";

import { bankByName } from "@/config/banks";
import Timer from "@/components/Timer";
import { t } from "@/lib/i18n";
import type { Case } from "@/lib/types";

export default function RightNowScreen({
  data,
  onTick,
  onContinue,
}: {
  data: Case;
  onTick: (key: "block" | "otp" | "hang") => void;
  onContinue: () => void;
}) {
  const bank = bankByName(data.bankOrWallet);
  const steps: Array<{ key: "block" | "otp" | "hang"; label: "blockNow" | "noOtp" | "hangRefund" }> = [
    { key: "block", label: "blockNow" },
    { key: "otp", label: "noOtp" },
    { key: "hang", label: "hangRefund" },
  ];

  return (
    <section aria-live="polite" className="flex flex-col gap-4">
      <h2 className="text-[28px] font-bold">{t(data.language, "rightNowTitle")}</h2>
      <Timer debitTime={data.debitTime} createdAt={data.createdAt} lang={data.language} />
      <div className="flex flex-col gap-3">
        {steps.map((step) => {
          const done = data.ui.rightNowTicks[step.key];
          return (
            <button
              key={step.key}
              type="button"
              aria-pressed={done}
              onClick={() => onTick(step.key)}
              className="min-h-14 rounded-2xl border-2 border-navy px-4 text-left text-[20px]"
            >
              <span className={done ? "text-done" : ""}>{done ? "✓ " : ""}</span>
              {t(data.language, step.label)}
            </button>
          );
        })}
      </div>
      <div className="rounded-2xl border border-navy/20 px-4 py-3 text-[20px] leading-snug">
        {bank?.phone ? (
          <a className="inline-flex min-h-14 items-center font-semibold underline" href={`tel:${bank.phone}`}>
            {t(data.language, "blockNow")}
          </a>
        ) : (
          <>
            <p>{t(data.language, "blockFallback")}</p>
            {bank?.website ? (
              <a
                className="mt-2 inline-flex min-h-14 items-center underline"
                href={bank.website}
                target="_blank"
                rel="noreferrer"
              >
                {bank.name}: {t(data.language, "bankSite")}
              </a>
            ) : null}
          </>
        )}
      </div>
      <button
        type="button"
        className="min-h-14 rounded-2xl bg-navy text-[22px] font-semibold text-white"
        onClick={onContinue}
      >
        {t(data.language, "continueBtn")}
      </button>
    </section>
  );
}
