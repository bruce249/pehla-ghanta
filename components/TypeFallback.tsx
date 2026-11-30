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
      className="pg-stack"
      onSubmit={(event) => {
        event.preventDefault();
        const text = value.trim();
        if (!text) return;
        onSubmit(text);
        setValue("");
      }}
    >
      {note ? <p className="pg-note pg-note-warn">{note}</p> : null}
      <label className="pg-label">
        {label}
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
          rows={3}
          className="pg-field"
        />
      </label>
      <button type="submit" className="pg-btn pg-btn-navy">
        {sendLabel}
      </button>
    </form>
  );
}
