"use client";

export default function MicButton({
  label,
  listening,
  onPress,
}: {
  label: string;
  listening: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={listening}
      onClick={onPress}
      className={`flex h-44 w-44 items-center justify-center rounded-full bg-action px-4 text-center text-[24px] font-bold leading-tight text-white ${
        listening ? "mic-live" : ""
      }`}
    >
      {label}
    </button>
  );
}
