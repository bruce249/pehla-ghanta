"use client";

function MicGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 14.2a3.2 3.2 0 0 0 3.2-3.2V5.2a3.2 3.2 0 0 0-6.4 0v5.8a3.2 3.2 0 0 0 3.2 3.2Zm5.2-3.2a.95.95 0 0 0-1.9 0 3.3 3.3 0 0 1-6.6 0 .95.95 0 1 0-1.9 0 5.2 5.2 0 0 0 4.25 5.1V19h-2.1a.95.95 0 1 0 0 1.9h6a.95.95 0 1 0 0-1.9h-2.05v-2.9a5.2 5.2 0 0 0 4.3-5.1Z"
      />
    </svg>
  );
}

export default function MicButton({
  label,
  listening,
  onPress,
  variant = "control",
}: {
  label: string;
  listening: boolean;
  onPress: () => void;
  variant?: "hero" | "control";
}) {
  const hero = variant === "hero";
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={listening}
      onClick={onPress}
      className={hero ? "pg-hero" : "pg-mic"}
    >
      {hero ? <span className="pg-hero-words">{label}</span> : null}
      <span className={`pg-mic-disc${listening ? " mic-live" : ""}`}>
        <MicGlyph />
      </span>
      {hero ? null : <span className="pg-mic-label">{label}</span>}
    </button>
  );
}
