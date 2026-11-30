"use client";

export default function ReadBack({
  text,
  hint,
}: {
  text: string;
  hint?: string;
}) {
  return (
    <div className="pg-readback" aria-live="polite">
      <h1 className="pg-prompt">{text}</h1>
      {hint ? <p className="pg-note">{hint}</p> : null}
    </div>
  );
}
