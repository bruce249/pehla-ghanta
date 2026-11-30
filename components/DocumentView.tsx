"use client";

import { useState } from "react";
import { allDocumentsText, buildDocuments } from "@/lib/documents";
import { t, type MessageKey } from "@/lib/i18n";
import type { Case } from "@/lib/types";

const TITLE: Record<string, MessageKey> = {
  complaint: "docComplaint",
  statement: "docStatement",
  email: "docEmail",
  evidence: "docEvidence",
};

export default function DocumentView({ data }: { data: Case }) {
  const docs = buildDocuments(data);
  const [copied, setCopied] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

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
    <section className="pg-stack">
      <h1 className="pg-h1">{t(data.language, "documents")}</h1>
      <p className="pg-lead">{t(data.language, "ackSaved")}</p>
      <p className="pg-note">{t(data.language, "docsLead")}</p>
      <button type="button" className="pg-btn pg-btn-navy pg-btn-lg" onClick={download}>
        {t(data.language, "downloadTxt")}
      </button>
      {docs.map((doc) => {
        const title = t(data.language, TITLE[doc.id] || "documents");
        const expanded = open === doc.id;
        return (
          <article key={doc.id} className="pg-doc">
            <h2 className="pg-doc-title">{title}</h2>
            <div className="pg-actions-row">
              <button type="button" className="pg-btn pg-btn-line" onClick={() => void copy(doc.id, doc.body)}>
                {copied === doc.id ? t(data.language, "copied") : t(data.language, "copy")}
              </button>
              <a
                className="pg-btn pg-btn-line"
                href={`https://wa.me/?text=${encodeURIComponent(doc.body)}`}
                target="_blank"
                rel="noreferrer"
              >
                {t(data.language, "share")}
              </a>
            </div>
            <button
              type="button"
              className="pg-text-link pg-text-btn"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : doc.id)}
            >
              {expanded ? t(data.language, "hideDoc") : t(data.language, "showDoc")}
            </button>
            {expanded ? <pre className="pg-doc-body">{doc.body}</pre> : null}
          </article>
        );
      })}
    </section>
  );
}
