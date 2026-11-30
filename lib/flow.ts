import { extractRules, type RuleExtraction } from "./extract/rules";
import { groupDigits, parseAmount, parseSpokenDigits } from "./extract/numbers";
import { matchBank } from "../config/banks";
import { isNo, isYes } from "./speech";
import { hasDevanagari, plainName, romanize } from "./extract/romanize";
import { redactSecrets } from "./storage";
import type { Case, FieldStatus } from "./types";

export const CHECKLIST: Array<{ key: string; fields: string[] }> = [
  { key: "identity", fields: ["name", "callbackNumber"] },
  { key: "bank", fields: ["bankOrWallet"] },
  { key: "amount", fields: ["amount"] },
  { key: "debitTime", fields: ["debitTime"] },
  { key: "utr", fields: ["utr"] },
  { key: "moneyWentTo", fields: ["moneyWentTo"] },
  { key: "how", fields: ["howItHappened"] },
  { key: "safety", fields: ["blockedYet", "moreDebits"] },
];

const QUESTION_KEY: Record<string, string> = {
  name: "qName",
  callbackNumber: "qPhone",
  bankOrWallet: "qBank",
  amount: "qAmount",
  debitTime: "qTime",
  utr: "qUtr",
  moneyWentTo: "qWhere",
  howItHappened: "qHow",
  blockedYet: "qBlocked",
  moreDebits: "qMore",
};

export function questionKey(field: string): string {
  return QUESTION_KEY[field] || "qHow";
}

export function isValidTxnId(value: string): boolean {
  const compact = value.replace(/\s/g, "").toUpperCase();
  return /^\d{12}$/.test(compact) || /^[A-Z]{4}[A-Z0-9]{12}$/.test(compact) || /^[A-Z0-9]{22}$/.test(compact);
}

export function isValidMobile(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(ten);
}

function skipPhrase(text: string): boolean {
  const raw = text.trim();
  if (/^(पता नहीं|नहीं पता|मालूम नहीं|याद नहीं|छोड़ दें|छोड़ो)$/.test(raw)) return true;
  return /^(pata nahi|nahi pata|nahin pata|skip|malum nahi|maaloom nahi|dont know|don't know|yaad nahi|unknown|nahi malum)$/i.test(
    raw,
  ) || /pata nahi|nahi pata|nahin pata/.test(raw.toLowerCase());
}

function needsReadBack(field: string, value: string): boolean {
  if (["amount", "utr", "callbackNumber", "scammerNumber", "ackNumber"].includes(field)) return true;
  return field === "moneyWentTo" && /\d{4,}/.test(value);
}

function statusOf(c: Case, field: string): FieldStatus {
  return c.fieldStatus[field] || "missing";
}

function isOpen(c: Case, field: string): boolean {
  const status = statusOf(c, field);
  if (status === "missing") return true;
  if (status === "found") {
    const raw = (c as unknown as Record<string, unknown>)[field];
    return needsReadBack(field, raw === undefined ? "" : String(raw));
  }
  return false;
}

export type NextAction =
  | { type: "ask"; field: string }
  | { type: "readback"; field: string; value: string }
  | { type: "done" };

export function nextAction(c: Case): NextAction {
  for (const item of CHECKLIST) {
    for (const field of item.fields) {
      if (!isOpen(c, field)) continue;
      const raw = (c as unknown as Record<string, unknown>)[field];
      if (statusOf(c, field) === "found" && raw !== undefined && needsReadBack(field, String(raw))) {
        return { type: "readback", field, value: String(raw) };
      }
      return { type: "ask", field };
    }
  }
  return { type: "done" };
}

export function checklistState(c: Case, fields: string[]): "missing" | "done" {
  return fields.some((field) => isOpen(c, field)) ? "missing" : "done";
}

export function readBackSpeech(value: string): string {
  const compact = value.replace(/\s/g, "");
  if (/^\d+$/.test(compact)) return groupDigits(compact);
  return compact.split("").join(" ");
}

function setValue(c: Case, field: string, value: string | number | boolean | undefined) {
  const bag = c as unknown as Record<string, unknown>;
  if (value === undefined) delete bag[field];
  else bag[field] = value;
}

function clone(c: Case): Case {
  return structuredClone(c);
}

function sharedSecret(text: string): boolean {
  return /\botp\b|upi pin|\bpin\b/i.test(text);
}

function needsImmediateSafety(c: Case, text: string): boolean {
  if (c.ui.safetySeen) return false;
  if (c.moreDebits === true) return true;
  if (c.fraudType === "OTP_SHARED") return true;
  return sharedSecret(text);
}

function mergeFound(c: Case, extracted: RuleExtraction) {
  for (const [key, value] of Object.entries(extracted.fields)) {
    if (key === "transactions" || value === undefined) continue;
    if (c.fieldStatus[key] === "confirmed" || c.fieldStatus[key] === "skipped") continue;
    setValue(c, key, value as string | number | boolean);
    if (extracted.fieldStatus[key]) c.fieldStatus[key] = extracted.fieldStatus[key] as FieldStatus;
  }
  for (const [key, status] of Object.entries(extracted.fieldStatus)) {
    if (status === "skipped" && c.fieldStatus[key] !== "confirmed") {
      c.fieldStatus[key] = "skipped";
      setValue(c, key, undefined);
    }
  }
  if (extracted.transactions.length > 0 && c.fieldStatus.amount !== "confirmed") {
    c.transactions = extracted.transactions;
  }
  if (extracted.languageSwitch) c.language = extracted.languageSwitch;
}

function advance(c: Case): Case {
  if (c.stillOnCall && !c.ui.hungUpAck) {
    c.ui.step = "questions";
    return c;
  }
  const action = nextAction(c);
  if (action.type === "readback") {
    c.ui.readback = { field: action.field, value: action.value };
    c.ui.allowSkip = (c.ui.attempts[action.field] || 0) >= 2;
    c.ui.step = "questions";
    return c;
  }
  c.ui.readback = undefined;
  if (action.type === "ask") {
    c.ui.allowSkip = (c.ui.attempts[action.field] || 0) >= 2;
    c.ui.step = "questions";
    return c;
  }
  if (!c.ui.safetySeen) {
    c.ui.returnTo = "card";
    c.ui.step = "rightNow";
    return c;
  }
  c.ui.step = "card";
  c.status = "ready";
  return c;
}

function jumpOrAdvance(c: Case, text: string): Case {
  if (needsImmediateSafety(c, text)) {
    c.ui.readback = undefined;
    c.ui.returnTo = "questions";
    c.ui.step = "rightNow";
    return c;
  }
  return advance(c);
}

function titleWords(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function answerFor(field: string, text: string, extracted: RuleExtraction): string | number | boolean | undefined {
  const fromExtract = (extracted.fields as Record<string, unknown>)[field];
  if (fromExtract !== undefined) return fromExtract as string | number | boolean;
  if (field === "amount") {
    const amount = parseAmount(text);
    return amount ?? undefined;
  }
  if (field === "utr") {
    // "UTR 4123 5678 9012" as recognition writes it.
    const grouped = text.replace(/\D/g, "");
    if (grouped.length === 12 && !/[a-z]{4}\d/i.test(text.replace(/\s/g, ""))) return grouped;
    const spoken = parseSpokenDigits(text);
    if (spoken) return spoken.toUpperCase();
    const compact = text.replace(/\s/g, "").toUpperCase();
    return compact || undefined;
  }
  if (field === "callbackNumber" || field === "scammerNumber" || field === "ackNumber") {
    const spoken = parseSpokenDigits(text);
    if (spoken) return spoken;
    const digits = text.replace(/\D/g, "");
    return digits || undefined;
  }
  if (field === "bankOrWallet") return matchBank(text) || titleWords(text);
  if (field === "name") return titleWords(text);
  if (field === "howItHappened" || field === "moneyWentTo") return text.trim();
  if (field === "blockedYet") return isYes(text) ? true : isNo(text) ? false : undefined;
  if (field === "moreDebits") return isYes(text) ? true : isNo(text) ? false : undefined;
  if (field === "debitTime") return undefined;
  return undefined;
}

function validField(field: string, value: string | number | boolean): boolean {
  const asText = String(value);
  if (field === "utr") return isValidTxnId(asText);
  if (field === "callbackNumber" || field === "scammerNumber") return isValidMobile(asText);
  if (field === "ackNumber") return /^\d{6,22}$/.test(asText.replace(/\s/g, ""));
  if (field === "amount") return Number(value) > 0;
  if (field === "name" || field === "bankOrWallet" || field === "howItHappened" || field === "moneyWentTo") {
    return asText.trim().length > 1;
  }
  return true;
}

function applyReadback(c: Case, text: string, now: Date): Case {
  const reading = c.ui.readback;
  if (!reading) return c;
  if (isYes(text)) {
    c.fieldStatus[reading.field] = "confirmed";
    c.ui.readback = undefined;
    c.ui.attempts[reading.field] = 0;
    if (reading.field === "ackNumber") {
      c.status = "reported";
      c.ui.step = "documents";
      return c;
    }
    return jumpOrAdvance(c, text);
  }
  if (skipPhrase(text)) {
    c.fieldStatus[reading.field] = "skipped";
    setValue(c, reading.field, undefined);
    c.ui.readback = undefined;
    return jumpOrAdvance(c, text);
  }
  if (isNo(text)) {
    setValue(c, reading.field, undefined);
    c.fieldStatus[reading.field] = "missing";
    c.ui.readback = undefined;
    c.ui.attempts[reading.field] = (c.ui.attempts[reading.field] || 0) + 1;
    c.ui.allowSkip = true;
    return c;
  }
  c.ui.readback = undefined;
  return applyQuestion(c, text, now);
}

function applyListen(c: Case, text: string, now: Date): Case {
  const extracted = extractRules(text, c, { now });
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const scores = Object.values(extracted.confidence);
  const average = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
  if (words < 3 || average < 0.5) {
    c.ui.askRepeat = true;
    c.ui.step = "listen";
    return c;
  }
  mergeFound(c, extracted);
  c.ui.askRepeat = false;
  if (c.stillOnCall && !c.ui.hungUpAck) {
    c.ui.step = "questions";
    return c;
  }
  return jumpOrAdvance(c, text);
}

function applyQuestion(c: Case, text: string, now: Date): Case {
  const action = nextAction(c);
  if (action.type !== "ask") return jumpOrAdvance(c, text);
  const field = action.field;
  if (skipPhrase(text)) {
    if (field === "blockedYet" || field === "moreDebits") {
      c.fieldStatus.blockedYet = "skipped";
      c.fieldStatus.moreDebits = "skipped";
      setValue(c, "blockedYet", undefined);
      setValue(c, "moreDebits", undefined);
    } else {
      c.fieldStatus[field] = "skipped";
      setValue(c, field, undefined);
    }
    return jumpOrAdvance(c, text);
  }
  const extracted = extractRules(text, c, { now, focus: field });
  if (extracted.languageSwitch) c.language = extracted.languageSwitch;
  if (extracted.fieldStatus[field] === "skipped" || (skipPhrase(text) && extracted.fieldStatus.utr === "skipped")) {
    c.fieldStatus[field] = "skipped";
    setValue(c, field, undefined);
    return jumpOrAdvance(c, text);
  }
  if (field === "blockedYet" || field === "moreDebits") {
    if (extracted.fields.blockedYet !== undefined) {
      c.blockedYet = extracted.fields.blockedYet;
      c.fieldStatus.blockedYet = "confirmed";
    }
    if (extracted.fields.moreDebits !== undefined) {
      c.moreDebits = extracted.fields.moreDebits;
      c.fieldStatus.moreDebits = "confirmed";
    }
    if (c.fieldStatus.blockedYet !== "missing" && c.fieldStatus.moreDebits !== "missing") {
      return jumpOrAdvance(c, text);
    }
  }
  let value = answerFor(field, text, extracted);
  if ((field === "blockedYet" || field === "moreDebits") && extracted.fields.blockedYet === undefined && extracted.fields.moreDebits === undefined) {
    value = answerFor(field, text, extracted);
  }
  if (value === undefined || !validField(field, value)) {
    const attempts = (c.ui.attempts[field] || 0) + 1;
    c.ui.attempts[field] = attempts;
    c.ui.allowSkip = attempts >= 2;
    if (c.fieldStatus[field] !== "confirmed") {
      if (!validField(field, value ?? "")) {
        setValue(c, field, undefined);
        c.fieldStatus[field] = "missing";
      }
    }
    return c;
  }
  setValue(c, field, value);
  if (needsReadBack(field, String(value))) {
    c.fieldStatus[field] = "found";
    c.ui.readback = { field, value: String(value) };
    c.ui.allowSkip = false;
    c.ui.step = "questions";
    return c;
  }
  c.fieldStatus[field] = "confirmed";
  if (field === "blockedYet" && c.fieldStatus.moreDebits === "missing" && extracted.fields.moreDebits === undefined) {
    return c;
  }
  return jumpOrAdvance(c, text);
}

export function applyUserText(c: Case, text: string, now = new Date()): Case {
  const next = clone(c);
  const clean = redactSecrets(text.trim());
  if (!clean) return next;
  // Keep the words as spoken for the family to read; reason over a romanized copy.
  next.transcript.push({ role: "user", text: clean, at: now.toISOString() });
  const said = romanize(clean);
  const result = route(next, said, now);
  // A name heard in Devanagari reads better as "Ramesh Kumar" than "Ramesh Kumaar".
  if (hasDevanagari(clean) && result.name && result.name !== c.name) result.name = plainName(result.name);
  return result;
}

function route(next: Case, said: string, now: Date): Case {
  if (next.ui.readback) return applyReadback(next, said, now);
  if (next.ui.step === "listen") return applyListen(next, said, now);
  if (next.ui.step === "questions" || next.ui.step === "card") {
    if (next.ui.step === "card") next.ui.step = "questions";
    return applyQuestion(next, said, now);
  }
  if (next.ui.step === "ack") return applyAck(next, said);
  return next;
}

function applyAck(c: Case, text: string): Case {
  if (skipPhrase(text)) {
    c.ui.allowSkip = true;
    return c;
  }
  const spoken = parseSpokenDigits(text);
  const digits = (spoken || text.replace(/\D/g, "")).replace(/\s/g, "");
  if (!/^\d{6,22}$/.test(digits)) {
    const attempts = (c.ui.attempts.ackNumber || 0) + 1;
    c.ui.attempts.ackNumber = attempts;
    c.ui.allowSkip = attempts >= 2;
    return c;
  }
  c.ackNumber = digits;
  c.fieldStatus.ackNumber = "found";
  c.ui.readback = { field: "ackNumber", value: digits };
  c.ui.allowSkip = false;
  return c;
}

export function acknowledgeHangup(c: Case): Case {
  const next = clone(c);
  next.ui.hungUpAck = true;
  next.stillOnCall = false;
  return jumpOrAdvance(next, "");
}

export function finishRightNow(c: Case): Case {
  const next = clone(c);
  next.ui.safetySeen = true;
  next.ui.rightNowTicks = { block: true, otp: true, hang: true };
  const back = next.ui.returnTo;
  next.ui.returnTo = undefined;
  if (back === "card" || nextAction(next).type === "done") {
    next.ui.step = "card";
    next.status = "ready";
    return next;
  }
  next.ui.step = back || "questions";
  return advance(next);
}

export function beginEdit(c: Case, field: string): Case {
  const next = clone(c);
  setValue(next, field, undefined);
  next.fieldStatus[field] = "missing";
  next.ui.readback = undefined;
  next.ui.step = "questions";
  next.ui.attempts[field] = 0;
  if (next.status === "ready") next.status = "draft";
  return next;
}

export function tickRightNow(c: Case, key: "block" | "otp" | "hang"): Case {
  const next = clone(c);
  next.ui.rightNowTicks = { ...next.ui.rightNowTicks, [key]: true };
  return next;
}
