"use client";

import { useState } from "react";

export default function TypeFallback({
  label,
  placeholder,
  sendLabel,
  note,
  onSubmit,
}: {
  label: string;
  placeholder: string;
  sendLabel: string;
  note?: string;
  onSubmit: (text: string) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const text = value.trim();
        if (!text) return;
        onSubmit(text);
        setValue("");
      }}
    >
      {note ? <p className="text-[20px] leading-snug">{note}</p> : null}
      <label className="flex flex-col gap-2 text-[20px] font-semibold">
        {label}
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          rows={4}
          className="min-h-28 w-full rounded-2xl border-2 border-navy bg-white p-3 text-[20px] font-normal text-navy"
        />
      </label>
      <button
        type="submit"
        className="min-h-14 rounded-2xl bg-navy px-4 text-[20px] font-semibold text-white"
      >
        {sendLabel}
      </button>
    </form>
  );
}
