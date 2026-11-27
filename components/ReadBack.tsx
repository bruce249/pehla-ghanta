"use client";

export default function ReadBack({
  text,
  hint,
}: {
  text: string;
  hint?: string;
}) {
  return (
    <div className="rounded-3xl border-2 border-navy px-4 py-5" aria-live="polite">
      <p className="text-[28px] font-semibold leading-snug tracking-wide">{text}</p>
      {hint ? <p className="mt-3 text-[18px] text-navy/70">{hint}</p> : null}
    </div>
  );
}
