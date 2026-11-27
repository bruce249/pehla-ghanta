export const LANG_CODES = [
  "hi",
  "en",
  "ta",
  "te",
  "bn",
  "mr",
  "kn",
  "ml",
  "gu",
  "pa",
] as const;

export type LangCode = (typeof LANG_CODES)[number];

export type FieldStatus = "missing" | "found" | "confirmed" | "skipped";

export type FraudType =
  | "KYC_UPDATE"
  | "DIGITAL_ARREST"
  | "OTP_SHARED"
  | "PHISHING_LINK"
  | "REMOTE_ACCESS"
  | "JOB_TASK"
  | "INVESTMENT"
  | "WRONG_TRANSFER"
  | "LOTTERY"
  | "ELECTRICITY_BILL"
  | "SEXTORTION"
  | "OTHER";

export interface Txn {
  amount?: number;
  time?: string;
  utr?: string;
  moneyWentTo?: string;
}

export type StepId =
  | "listen"
  | "questions"
  | "rightNow"
  | "card"
  | "ack"
  | "documents";

export interface CaseUi {
  step: StepId;
  returnTo?: StepId;
  readback?: { field: string; value: string };
  attempts: Record<string, number>;
  hungUpAck: boolean;
  rightNowTicks: { block: boolean; otp: boolean; hang: boolean };
  demo: boolean;
  demoCursor: number;
  askRepeat: boolean;
  allowSkip: boolean;
  safetySeen: boolean;
}

export interface TranscriptLine {
  role: "user" | "app";
  text: string;
  at: string;
}

export interface Case {
  id: string;
  createdAt: string;
  language: LangCode;
  status: "draft" | "ready" | "reported";
  name?: string;
  callbackNumber?: string;
  bankOrWallet?: string;
  amount?: number;
  debitTime?: string;
  utr?: string;
  moneyWentTo?: string;
  scammerNumber?: string;
  fraudType?: FraudType;
  howItHappened?: string;
  blockedYet?: boolean;
  moreDebits?: boolean;
  stillOnCall?: boolean;
  transactions: Txn[];
  ackNumber?: string;
  fieldStatus: Record<string, FieldStatus>;
  transcript: TranscriptLine[];
  ui: CaseUi;
}

export const FIELD_KEYS = [
  "name",
  "callbackNumber",
  "bankOrWallet",
  "amount",
  "debitTime",
  "utr",
  "moneyWentTo",
  "howItHappened",
  "blockedYet",
  "moreDebits",
  "fraudType",
  "ackNumber",
  "scammerNumber",
] as const;

export type FieldKey = (typeof FIELD_KEYS)[number];
