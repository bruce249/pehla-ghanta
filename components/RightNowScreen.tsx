"use client";

import { bankByName } from "@/config/banks";
import Timer from "@/components/Timer";
import { t } from "@/lib/i18n";
import type { Case } from "@/lib/types";

const STEPS: Array<{
  key: "block" | "otp" | "hang";
  label: "blockNow" | "noOtp" | "hangRefund";
  done: "didBlock" | "understood" | "cutCall";
}> = [
  { key: "block", label: "blockNow", done: "didBlock" },
  { key: "otp", label: "noOtp", done: "understood" },
  { key: "hang", label: "hangRefund", done: "cutCall" },
];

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

  return (
    <section aria-live="polite" className="pg-stack">
      <h1 className="pg-h1">{t(data.language, "rightNowTitle")}</h1>
      <p className="pg-lead">{t(data.language, "rightNowLead")}</p>
      <Timer debitTime={data.debitTime} createdAt={data.createdAt} lang={data.language} />
      <ol className="pg-steps">
        {STEPS.map((step, index) => {
          const done = data.ui.rightNowTicks[step.key];
          return (
            <li key={step.key} className={done ? "pg-step pg-step-done" : "pg-step"}>
              <span className="pg-step-mark" aria-hidden="true">
                {done ? "✓" : index + 1}
              </span>
              <div className="pg-step-body">
                <p>{t(data.language, step.label)}</p>
                {step.key === "block" && !done ? (
                  bank?.phone ? (
                    <a className="pg-btn pg-btn-navy" href={`tel:${bank.phone}`}>
                      {t(data.language, "callBank")}
                    </a>
                  ) : (
                    <>
                      <p className="pg-step-help">{t(data.language, "blockFallback")}</p>
                      {bank?.website ? (
                        <a className="pg-btn pg-btn-line" href={bank.website} target="_blank" rel="noreferrer">
                          {bank.name}: {t(data.language, "bankSite")}
                        </a>
                      ) : null}
                    </>
                  )
                ) : null}
                <button type="button" className="pg-btn pg-btn-line" aria-pressed={done} onClick={() => onTick(step.key)}>
                  {done ? t(data.language, "iDidThis") : t(data.language, step.done)}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" className="pg-btn pg-btn-action pg-btn-lg" onClick={onContinue}>
        {t(data.language, "nextCard")}
      </button>
    </section>
  );
}
