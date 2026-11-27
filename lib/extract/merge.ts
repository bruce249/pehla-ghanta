import { extractRules } from "./rules";
import type { Case, FraudType } from "../types";

export interface LlmFacts {
  amount?: number | null;
  bankOrWallet?: string | null;
  debitTimeText?: string | null;
  utr?: string | null;
  moneyWentTo?: string | null;
  scammerNumber?: string | null;
  callbackNumber?: string | null;
  name?: string | null;
  fraudType?: FraudType | null;
  howItHappened?: string | null;
  blockedYet?: boolean | null;
  moreDebits?: boolean | null;
  stillOnCall?: boolean | null;
}

function confirmed(c: Case, field: string): boolean {
  return c.fieldStatus[field] === "confirmed";
}

function grounded(value: string, transcript: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length >= 4) return transcript.replace(/\D/g, "").includes(digits);
  return transcript.toLowerCase().includes(value.toLowerCase());
}

function put(c: Case, field: string, value: string | number | boolean) {
  (c as unknown as Record<string, unknown>)[field] = value;
  if (c.fieldStatus[field] !== "confirmed") c.fieldStatus[field] = "found";
}

export function applyLlmFacts(c: Case, facts: LlmFacts, transcript: string, now = new Date()): Case {
  const next = structuredClone(c);
  if (!facts) return next;

  if (!confirmed(next, "amount") && !next.amount && typeof facts.amount === "number") {
    if (grounded(String(facts.amount), transcript)) put(next, "amount", facts.amount);
  }
  if (!confirmed(next, "utr") && !next.utr && facts.utr && grounded(facts.utr, transcript)) {
    put(next, "utr", facts.utr.replace(/\s/g, "").toUpperCase());
  }
  if (!confirmed(next, "callbackNumber") && !next.callbackNumber && facts.callbackNumber && grounded(facts.callbackNumber, transcript)) {
    put(next, "callbackNumber", facts.callbackNumber.replace(/\D/g, "").slice(-10));
  }
  if (!confirmed(next, "scammerNumber") && !next.scammerNumber && facts.scammerNumber && grounded(facts.scammerNumber, transcript)) {
    put(next, "scammerNumber", facts.scammerNumber.replace(/\D/g, "").slice(-10));
  }
  if (!confirmed(next, "moneyWentTo") && !next.moneyWentTo && facts.moneyWentTo && grounded(facts.moneyWentTo, transcript)) {
    put(next, "moneyWentTo", facts.moneyWentTo);
  }
  if (!confirmed(next, "name") && facts.name && grounded(facts.name, transcript)) put(next, "name", facts.name);
  if (!confirmed(next, "bankOrWallet") && facts.bankOrWallet) put(next, "bankOrWallet", facts.bankOrWallet);
  if (!confirmed(next, "fraudType") && facts.fraudType) put(next, "fraudType", facts.fraudType);
  if (!confirmed(next, "howItHappened") && facts.howItHappened) put(next, "howItHappened", facts.howItHappened);
  if (!confirmed(next, "blockedYet") && typeof facts.blockedYet === "boolean") put(next, "blockedYet", facts.blockedYet);
  if (!confirmed(next, "moreDebits") && typeof facts.moreDebits === "boolean") put(next, "moreDebits", facts.moreDebits);
  if (!confirmed(next, "stillOnCall") && typeof facts.stillOnCall === "boolean") put(next, "stillOnCall", facts.stillOnCall);
  if (!confirmed(next, "debitTime") && facts.debitTimeText) {
    const parsed = extractRules(facts.debitTimeText, next, { now }).fields.debitTime;
    if (typeof parsed === "string") put(next, "debitTime", parsed);
  }
  return next;
}
