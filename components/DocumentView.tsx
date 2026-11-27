"use client";

import { useState } from "react";
import { allDocumentsText, buildDocuments } from "@/lib/documents";
import { t } from "@/lib/i18n";
import type { Case } from "@/lib/types";

export default function DocumentView({ data }: { data: Case }) {
  const docs = buildDocuments(data);
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(id: string, body: string) {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(id);
    } catch {
      setCopied(null);
    }
  }

  function download() {
    const blob = new Blob([allDocumentsText(data)], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pehla-ghanta.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-[28px] font-bold">{t(data.language, "documents")}</h2>
      <p className="text-[18px]">{t(data.language, "ackSaved")}</p>
      {docs.map((doc) => (
        <article key={doc.id} className="rounded-2xl border border-navy/20 p-4">
          <h3 className="text-[22px] font-semibold">{doc.title}</h3>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-[18px] leading-relaxed">{doc.body}</pre>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              className="min-h-14 rounded-2xl border-2 border-navy px-4 text-[18px]"
              onClick={() => void copy(doc.id, doc.body)}
            >
              {copied === doc.id ? t(data.language, "copied") : t(data.language, "copy")}
            </button>
            <a
              className="inline-flex min-h-14 items-center rounded-2xl border-2 border-navy px-4 text-[18px]"
              href={`https://wa.me/?text=${encodeURIComponent(doc.body)}`}
              target="_blank"
              rel="noreferrer"
            >
              {t(data.language, "share")}
            </a>
          </div>
        </article>
      ))}
      <button
        type="button"
        className="min-h-14 rounded-2xl bg-navy text-[20px] font-semibold text-white"
        onClick={download}
      >
        {t(data.language, "downloadTxt")}
      </button>
    </section>
  );
}
