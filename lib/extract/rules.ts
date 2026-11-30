import { matchBank } from "../../config/banks";
import { detectLanguageSwitch } from "../speech";
import type { Case, FieldStatus, FraudType, Txn } from "../types";
import { normalizeDigits, parseAmount, parseSpokenDigits } from "./numbers";
import { plainName, romanize } from "./romanize";

export interface RuleExtraction {
  fields: Partial<Case>;
  confidence: Record<string, number>;
  fieldStatus: Partial<Record<string, FieldStatus>>;
  languageSwitch?: ReturnType<typeof detectLanguageSwitch>;
  transactions: Txn[];
}

export interface ExtractOptions {
  now?: Date;
  focus?: string;
}

const MONEY =
  /₹|rs\.?|rupee|rupaye|rupay|rupiya|kat gaye|kat gaya|kat gayi|debit|deduct|chale gaye|chale gaya|lost|poiduchu|poyindi|gay[ae]\b|bhej/i;

function locked(current: Pick<Case, "fieldStatus"> | undefined, key: string): boolean {
  return current?.fieldStatus?.[key] === "confirmed";
}

function skipPhrase(text: string): boolean {
  return /pata nahi|nahi pata|nahin pata|nahi malum|malum nahi|maaloom nahi|don't know|dont know|\bskip\b|yaad nahi|not sure|unknown/.test(
    text,
  );
}

function titleName(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function findNumerals(text: string): number[] {
  // Join "98765 43210" and "4123 5678 9012" first so phone numbers and
  // UTRs said in groups are not mistaken for amounts.
  const prepared = joinSpokenGroups(normalizeDigits(text))
    .replace(/(?<![\d,])(\d{4})\s(\d{4})\s(\d{4})(?![\d,])/g, "$1$2$3")
    .toLowerCase()
    .replace(/(\d{1,3}(?:,\d{2,3})+)/g, (group) => group.replace(/,/g, ""))
    .replace(/\b\d{1,2}:\d{2}\b/g, " ")
    .replace(/\d{10,}/g, (run) => " ".repeat(run.length));
  const values: number[] = [];
  const pattern = /\d{2,7}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(prepared))) {
    const after = prepared.slice(match.index + match[0].length, match.index + match[0].length + 18);
    if (/^\s*(minute|min|minutes|ghante|ghanta|hour|hours|baje)\b/.test(after)) continue;
    const value = Number(match[0]);
    if (value > 0) values.push(value);
  }
  return values;
}

function wordAmounts(text: string): number[] {
  const lower = text.toLowerCase();
  const big = /\b(crore|crores|karod|lakh|lakhs|laakh|lac|hazaar|hazar|hajaar|thousand|thousands)\b/gi;
  const small = /\b(hundred|hundreds|sau)\b/gi;
  const pattern = big.test(lower) ? big : small;
  pattern.lastIndex = 0;
  const values: number[] = [];
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(lower))) {
    const start = Math.max(0, match.index - 48);
    const end = Math.min(lower.length, match.index + match[0].length + 32);
    const value = parseAmount(lower.slice(start, end));
    if (value && value > 0) values.push(value);
  }
  return values;
}

export function findMoneyValues(text: string): number[] {
  const words = wordAmounts(text);
  const numerals = findNumerals(text);
  const merged = words.length > 0 ? [...words, ...numerals] : numerals;
  const unique: number[] = [];
  for (const value of merged) {
    if (!unique.includes(value)) unique.push(value);
  }
  if (unique.length > 0) return unique;
  if (MONEY.test(text)) {
    const single = parseAmount(text);
    if (single && single > 0 && single < 1e10) return [single];
  }
  return [];
}

function parseWhen(text: string, now: Date): string | null {
  const lower = normalizeDigits(text).toLowerCase();
  const minutes = lower.match(
    /\b(\d+|[a-z]+)\s+(?:minute|minutes|min)\s+(?:pehle|pahle|ago|pahale)\b/,
  );
  if (minutes) {
    const count = parseAmount(minutes[1]) ?? Number(minutes[1]);
    if (count && count > 0 && count < 24 * 60) {
      return new Date(now.getTime() - count * 60 * 1000).toISOString();
    }
  }
  if (/aadha ghanta|aadha ghante|adha ghanta|half an hour|half hour/.test(lower)) {
    return new Date(now.getTime() - 30 * 60 * 1000).toISOString();
  }
  const hours = lower.match(/\b(\d+|[a-z]+)\s+(?:ghante|ghanta|hour|hours)\s+(?:pehle|pahle|ago)\b/);
  if (hours) {
    const count = parseAmount(hours[1]) ?? Number(hours[1]);
    if (count && count > 0 && count < 72) {
      return new Date(now.getTime() - count * 60 * 60 * 1000).toISOString();
    }
  }
  if (/kal raat|last night/.test(lower)) {
    const when = new Date(now);
    when.setDate(when.getDate() - 1);
    when.setHours(21, 0, 0, 0);
    return when.toISOString();
  }
  if (/kal subah|yesterday morning/.test(lower)) {
    const when = new Date(now);
    when.setDate(when.getDate() - 1);
    when.setHours(8, 0, 0, 0);
    return when.toISOString();
  }
  if (/aaj subah|today morning|this morning/.test(lower)) {
    const when = new Date(now);
    when.setHours(8, 0, 0, 0);
    return when.toISOString();
  }
  if (/aaj shaam|this evening/.test(lower)) {
    const when = new Date(now);
    when.setHours(18, 0, 0, 0);
    return when.toISOString();
  }

  const clock = lower.match(/\b(\d{1,2}):(\d{2})\b/);
  if (clock) {
    return clockTime(now, Number(clock[1]), Number(clock[2]), "auto").toISOString();
  }
  const subah = lower.match(/\bsubah\s+(\d+|[a-z]+)\s+baje\b/);
  if (subah) {
    const hour = parseAmount(subah[1]) ?? Number(subah[1]);
    if (hour >= 0 && hour <= 12) return clockTime(now, hour, 0, "am").toISOString();
  }
  const shaam = lower.match(/\b(?:shaam|raat|evening|night)\s+(\d+|[a-z]+)\s+baje\b/);
  if (shaam) {
    const hour = parseAmount(shaam[1]) ?? Number(shaam[1]);
    if (hour >= 0 && hour <= 12) return clockTime(now, hour, 0, "pm").toISOString();
  }
  const baje = lower.match(/\b(\d+|[a-z]+)\s+baje\b/);
  if (baje) {
    const hour = parseAmount(baje[1]) ?? Number(baje[1]);
    if (hour >= 0 && hour <= 23) return clockTime(now, hour, 0, "auto").toISOString();
  }
  if (/\babhi\b|just now|abhi abhi|right now/.test(lower)) return now.toISOString();
  return null;
}

function clockTime(now: Date, hour: number, minute: number, mode: "am" | "pm" | "auto"): Date {
  const pick = (h: number) => {
    const when = new Date(now);
    when.setHours(h, minute, 0, 0);
    if (when.getTime() > now.getTime() + 60 * 1000) when.setDate(when.getDate() - 1);
    return when;
  };
  if (mode === "am") return pick(hour % 12);
  if (mode === "pm") return pick(hour % 12 === 0 ? 12 : (hour % 12) + 12);
  if (hour > 12) return pick(hour);
  const am = pick(hour % 12);
  const pm = pick(hour % 12 === 0 ? 12 : (hour % 12) + 12);
  return am.getTime() > pm.getTime() ? am : pm;
}

function fraudOf(text: string): FraudType | undefined {
  const t = text.toLowerCase();
  if (/blackmail|sextort|nangi|nude/.test(t)) return "SEXTORTION";
  if (/anydesk|teamviewer|any desk|screen share|remote access/.test(t)) return "REMOTE_ACCESS";
  if (/\bkyc\b/.test(t)) return "KYC_UPDATE";
  if (/\botp\b|upi pin|pin daal|pin diya|shared (the )?pin|maine pin|entered (the )?pin/.test(t)) {
    return "OTP_SHARED";
  }
  if (/cbi|police|customs|narcotics|\bed\b|parcel|drugs|arrest|video call|court/.test(t)) {
    return "DIGITAL_ARREST";
  }
  if (/bijli|light kat|electricity|current bill/.test(t)) return "ELECTRICITY_BILL";
  if (/lottery|jackpot|\bprize\b|jeeti|kbc/.test(t)) return "LOTTERY";
  if (/galti se|by mistake|wrong transfer|galat account/.test(t)) return "WRONG_TRANSFER";
  if (/part[- ]?time|\btask\b|\blikes?\b|\breview\b/.test(t)) return "JOB_TASK";
  if (/trading|stock|crypto|\bipo\b|guaranteed return/.test(t)) return "INVESTMENT";
  if (/\blink\b|\bclick\b|\bapk\b/.test(t)) return "PHISHING_LINK";
  return undefined;
}

function howItHappened(fraud: FraudType, bank: string | undefined, text: string): string {
  const who = bank ? `Caller posing as ${bank}` : "A caller";
  const pin = /\botp\b|\bpin\b/.test(text.toLowerCase());
  switch (fraud) {
    case "KYC_UPDATE":
      return pin
        ? `${who} asked to update KYC via a link; the user entered a UPI PIN.`
        : `${who} asked to update KYC via a link.`;
    case "DIGITAL_ARREST":
      return `${who} kept the user on a video call and demanded a transfer.`;
    case "OTP_SHARED":
      return `${who} got the user to share an OTP or UPI PIN.`;
    case "PHISHING_LINK":
      return "The user opened a link and money left the account.";
    case "REMOTE_ACCESS":
      return "The user installed a remote access app and shared the screen.";
    case "JOB_TASK":
      return "A task or part time job asked for money after likes or reviews.";
    case "INVESTMENT":
      return "A trading or investment pitch took the money.";
    case "WRONG_TRANSFER":
      return "Money was sent to the wrong place, or someone asked for a mistaken transfer back.";
    case "LOTTERY":
      return "A prize or lottery message asked for a fee.";
    case "ELECTRICITY_BILL":
      return "A message about the electricity bill or a power cut asked for money.";
    case "SEXTORTION":
      return "The caller used a private video or photo to demand money.";
    default:
      return "Money left the account after a suspicious call or message.";
  }
}

function findUtr(text: string): string | undefined {
  const upper = normalizeDigits(text).toUpperCase();
  const neft = upper.match(/\b[A-Z]{4}[A-Z0-9]{12}\b/);
  if (neft && /\bNEFT\b|\bRTGS\b|\bIMPS\b/.test(upper)) return neft[0];
  const rtgs = upper.match(/\b[A-Z0-9]{22}\b/);
  if (rtgs && /\bRTGS\b/.test(upper)) return rtgs[0];
  // "4123 5678 9012" is how recognition writes a 12-digit number said in groups.
  const digits = normalizeDigits(text).replace(/(?<![\d,])(\d{4})\s(\d{4})\s(\d{4})(?![\d,])/g, "$1$2$3");
  const typed = digits.match(/\b\d{12}\b/g) ?? [];
  for (const candidate of typed) {
    const at = digits.indexOf(candidate);
    const around = digits.slice(Math.max(0, at - 24), at + candidate.length + 24).toLowerCase();
    if (/account|khata|loan/.test(around) && !/\butr\b|ref/.test(around)) continue;
    return candidate;
  }
  const spoken = parseSpokenDigits(text);
  if (spoken && spoken.length === 12) return spoken;
  if (neft) return neft[0];
  return undefined;
}

function findUpi(text: string): string | undefined {
  const match = text.match(/[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}/);
  return match?.[0];
}

function findAccount(text: string): string | undefined {
  const digits = normalizeDigits(text);
  const pattern = /\d{9,18}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(digits))) {
    if (match[0].length === 12) continue;
    const around = digits.slice(Math.max(0, match.index - 30), match.index + match[0].length + 20).toLowerCase();
    if (/account|khata|a\/c/.test(around)) return match[0];
  }
  return undefined;
}

/** Chrome writes a spoken mobile number as "98765 43210". Join those halves. */
function joinSpokenGroups(text: string): string {
  return text.replace(/(?<![\d,])(\d{5})[\s-](\d{5})(?![\d,])/g, "$1$2");
}

function findPhones(text: string): string[] {
  const digits = joinSpokenGroups(normalizeDigits(text));
  const found: string[] = [];
  const pattern = /(?:\+91[\s-]?)?[6-9]\d{9}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(digits))) {
    const compact = match[0].replace(/\D/g, "");
    const ten = compact.length === 12 ? compact.slice(2) : compact;
    if (/^[6-9]\d{9}$/.test(ten) && !found.includes(ten)) found.push(ten);
  }
  const spoken = parseSpokenDigits(text);
  if (spoken && /^[6-9]\d{9}$/.test(spoken) && !found.includes(spoken)) found.push(spoken);
  return found;
}

function findName(text: string): string | undefined {
  const patterns = [
    /(?:mera|meri)\s+naam\s+([a-z][a-z]+(?:\s+[a-z][a-z]+){0,2})\s+hai\b/i,
    /my name is\s+([a-z][a-z]+(?:\s+[a-z][a-z]+){0,2})/i,
    /\bnaam\s+([a-z][a-z]+(?:\s+[a-z][a-z]+){0,2})\s+hai\b/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return titleName(match[1]);
  }
  return undefined;
}

function put(
  extraction: RuleExtraction,
  current: Pick<Case, "fieldStatus"> | undefined,
  key: string,
  value: string | number | boolean,
  score: number,
) {
  if (locked(current, key)) return;
  (extraction.fields as Record<string, string | number | boolean>)[key] = value;
  extraction.fieldStatus[key] = "found";
  extraction.confidence[key] = score;
}

export function storyConfidence(transcript: string, extraction: RuleExtraction): number {
  const scores = Object.values(extraction.confidence);
  if (scores.length === 0) return 0;
  const words = transcript.trim().split(/\s+/).filter(Boolean).length;
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  if (words < 3) return Math.min(average, 0.4);
  return average;
}

export function extractRules(
  transcript: string,
  current?: Pick<Case, "fieldStatus">,
  options?: ExtractOptions,
): RuleExtraction {
  const now = options?.now ?? new Date();
  const text = romanize(transcript.trim());
  const lower = text.toLowerCase();
  const extraction: RuleExtraction = {
    fields: {},
    confidence: {},
    fieldStatus: {},
    transactions: [],
  };
  const languageSwitch = detectLanguageSwitch(text);
  if (languageSwitch) extraction.languageSwitch = languageSwitch;
  if (!text) return extraction;

  const focus = options?.focus;
  if (skipPhrase(lower) && (focus === "utr" || /\butr\b|12\s*digit|transaction id/.test(lower))) {
    if (!locked(current, "utr")) {
      extraction.fieldStatus.utr = "skipped";
      extraction.confidence.utr = 0.9;
    }
  } else if (skipPhrase(lower) && focus) {
    if (!locked(current, focus)) {
      extraction.fieldStatus[focus] = "skipped";
      extraction.confidence[focus] = 0.9;
    }
  }

  const amounts = findMoneyValues(text);
  if (amounts.length > 0 && !locked(current, "amount")) {
    const total = amounts.reduce((sum, value) => sum + value, 0);
    put(extraction, current, "amount", total, 0.9);
  }

  const bank = matchBank(text);
  if (bank) put(extraction, current, "bankOrWallet", bank, 0.88);

  const when = parseWhen(text, now);
  if (when) put(extraction, current, "debitTime", when, 0.84);

  if (extraction.fieldStatus.utr !== "skipped") {
    const utr = findUtr(text);
    if (utr) put(extraction, current, "utr", utr, 0.95);
  }

  const upi = findUpi(text);
  const account = findAccount(text);
  const merchant = lower.match(
    /\b([a-z][a-z0-9.]{1,30}(?:\s+[a-z][a-z0-9.]{1,30})?)\s+ko\s+bhej/,
  );
  const where = upi || account || (merchant ? titleName(merchant[1]) : undefined);
  if (where && !/@/.test(where) ? true : Boolean(where)) {
    if (where) put(extraction, current, "moneyWentTo", where, upi || account ? 0.93 : 0.7);
  }

  const phones = findPhones(text);
  for (const phone of phones) {
    const at = normalizeDigits(text).indexOf(phone);
    const around = lower.slice(Math.max(0, at - 40), at + 20);
    const callback = /mera number|meri number|my number|callback/.test(lower) || focus === "callbackNumber";
    const scammer = /call aaya|us number|unka number|uska number|scammer/.test(around + lower);
    if (callback && !scammer) put(extraction, current, "callbackNumber", phone, 0.9);
    else if (scammer || focus === "scammerNumber") put(extraction, current, "scammerNumber", phone, 0.86);
    else if (!extraction.fields.callbackNumber && /mera number|my number/.test(lower)) {
      put(extraction, current, "callbackNumber", phone, 0.9);
    }
  }

  const name = findName(text);
  if (name) put(extraction, current, "name", /[ऀ-ॿ]/.test(transcript) ? plainName(name) : name, 0.8);

  const fraud = fraudOf(text);
  if (fraud) {
    put(extraction, current, "fraudType", fraud, 0.8);
    if (!locked(current, "howItHappened")) {
      put(extraction, current, "howItHappened", howItHappened(fraud, bank, text), 0.72);
    }
  }

  // "KYC band ho jayegi" is the scammer's threat, not the user blocking anything.
  // Drop threat clauses before looking for "I blocked it".
  const blockText = lower.replace(
    /[^.?!,]*\b(block|band)\b\s+(ho\s+)?(jayega|jayegi|jaega|jaegi|jaayega|jaayegi|jaye?ga|hoga|hogi|ho jaega)[^.?!,]*|will be (blocked|closed)/g,
    " ",
  );
  const blockSaid =
    /\b(block|blocked|band)\b/.test(blockText) &&
    (focus === "blockedYet" ||
      /\b(upi|card|account|khata|atm|bank)\b|\b(kar|karwa|kara|ho)\s+(diya|di|gaya|gayi)\b|\bblocked\b/.test(blockText));
  if (blockSaid) {
    const negative =
      /\b(block|band)\b.{0,20}\b(nahi|nahin|not)\b|\b(nahi|nahin|not)\b.{0,20}\b(block|band)\b/.test(blockText);
    put(extraction, current, "blockedYet", !negative, 0.75);
  }
  if (/aur\s+(paise?\s+)?kat|still debit|aur debit|aur paisa|paise?\s+ja rahe/.test(lower)) {
    put(extraction, current, "moreDebits", !/nahi|nahin|\bnot\b/.test(lower), 0.74);
  }
  if (/abhi bhi call pe|line pe hai|still on (the )?call|abhi call pe|call pe hoon|call pe hu\b/.test(lower)) {
    put(extraction, current, "stillOnCall", true, 0.86);
  }

  if (amounts.length > 0 && !locked(current, "amount")) {
    extraction.transactions = amounts.map((amount) => ({
      amount,
      time: typeof extraction.fields.debitTime === "string" ? extraction.fields.debitTime : undefined,
      utr: amounts.length === 1 && typeof extraction.fields.utr === "string" ? extraction.fields.utr : undefined,
      moneyWentTo:
        amounts.length === 1 && typeof extraction.fields.moneyWentTo === "string"
          ? extraction.fields.moneyWentTo
          : undefined,
    }));
    extraction.fields.transactions = extraction.transactions;
  }

  return extraction;
}
