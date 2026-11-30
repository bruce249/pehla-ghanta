import { FIELD_KEYS, type Case, type FieldStatus, type LangCode } from "./types";

const CASES_KEY = "pehla-ghanta-cases";
const LANG_KEY = "pehla-ghanta-lang";

export function emptyFieldStatus(): Record<string, FieldStatus> {
  const status: Record<string, FieldStatus> = {};
  for (const key of FIELD_KEYS) status[key] = "missing";
  return status;
}

export function createCase(language: LangCode, demo = false): Case {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    language,
    status: "draft",
    transactions: [],
    fieldStatus: emptyFieldStatus(),
    transcript: [],
    ui: {
      step: "listen",
      attempts: {},
      hungUpAck: false,
      rightNowTicks: { block: false, otp: false, hang: false },
      demo,
      demoCursor: 0,
      askRepeat: false,
      allowSkip: false,
      safetySeen: false,
    },
  };
}

/** Strip secrets before they land in localStorage. */
// Speech in hi-IN or ta-IN arrives in native script, sometimes with native digits.
const NATIVE_SECRET =
  /((?:ओटीपी|ओ\.?\s?टी\.?\s?पी|पिन|सीवीवी|पासवर्ड|ஓடிபி|பின்|ওটিপি|পিন)[^\d०-९]{0,16})([\d०-९]{3,8})/g;

export function redactSecrets(text: string): string {
  return text
    .replace(NATIVE_SECRET, "$1[redacted]")
    .replace(/(\botp\b[^\d०-९]{0,16})([\d०-९]{4,8})(?![\d०-९])/gi, "$1[redacted]")
    .replace(/(\bpin\b\D{0,16})(\d{4,8})\b/gi, "$1[redacted]")
    .replace(/(\bcvv\b\D{0,16})(\d{3,4})\b/gi, "$1[redacted]")
    .replace(/(\bpassword\b\s*[:=]?\s*)(\S+)/gi, "$1[redacted]")
    .replace(
      /(\bcard(?:\s+number)?\b\D{0,12})(\d{13,19})\b/gi,
      (_all, label: string, digits: string) =>
        `${label}[redacted ending ${digits.slice(-4)}]`,
    );
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readAll(): Case[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(CASES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Case[];
  } catch {
    return [];
  }
}

function writeAll(cases: Case[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}

function cleanedCase(next: Case): Case {
  return {
    ...next,
    name: next.name ? redactSecrets(next.name) : undefined,
    howItHappened: next.howItHappened ? redactSecrets(next.howItHappened) : undefined,
    transcript: next.transcript.map((line) => ({
      ...line,
      text: redactSecrets(line.text),
    })),
  };
}

export function loadCases(): Case[] {
  return readAll().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getCase(id: string): Case | null {
  return readAll().find((item) => item.id === id) ?? null;
}

export function saveCase(next: Case): void {
  const cleaned = cleanedCase(next);
  const rest = readAll().filter((item) => item.id !== cleaned.id);
  rest.push(cleaned);
  writeAll(rest);
}

export function deleteCase(id: string): void {
  writeAll(readAll().filter((item) => item.id !== id));
}

export function loadLanguage(): LangCode | null {
  if (!canUseStorage()) return null;
  const value = window.localStorage.getItem(LANG_KEY);
  if (!value) return null;
  return value as LangCode;
}

export function saveLanguage(lang: LangCode): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(LANG_KEY, lang);
}

export function displayValue(field: string, value: string): string {
  if (field === "moneyWentTo" && /^\d{9,18}$/.test(value)) {
    return `•••• ${value.slice(-4)}`;
  }
  return value;
}
