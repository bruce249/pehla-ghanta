import { displayValue } from "./storage";
import type { Case } from "./types";

export interface CardLine {
  key: string;
  value: string;
}

function rupees(amount?: number): string {
  if (amount === undefined) return "";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function when(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function yesNo(value: boolean | undefined): string {
  if (value === undefined) return "";
  return value ? "yes" : "no";
}

export function cardLines(data: Case): CardLine[] {
  const lines: CardLine[] = [
    { key: "nameLabel", value: data.name || "" },
    { key: "phoneLabel", value: data.callbackNumber || "" },
    { key: "bankLabel", value: data.bankOrWallet || "" },
    { key: "amountLabel", value: rupees(data.amount) },
    { key: "timeLabel", value: when(data.debitTime) },
    { key: "checkUtr", value: data.utr || "" },
    { key: "whereLabel", value: data.moneyWentTo ? displayValue("moneyWentTo", data.moneyWentTo) : "" },
    { key: "howLabel", value: data.howItHappened || "" },
    { key: "blockedLabel", value: yesNo(data.blockedYet) },
    { key: "moreDebitsLabel", value: yesNo(data.moreDebits) },
    { key: "scammerLabel", value: data.scammerNumber || "" },
  ];
  if (data.transactions.length > 1) {
    data.transactions.forEach((txn, index) => {
      const bits = [rupees(txn.amount), when(txn.time), txn.utr || ""].filter(Boolean);
      lines.push({ key: "amountLabel", value: `${index + 1}. ${bits.join(", ")}` });
    });
  }
  return lines.filter((line) => line.value);
}

export function englishSummary(data: Case): string {
  const lines = [
    "Pehla Ghanta. Report this to 1930.",
    data.name ? `Name: ${data.name}` : "",
    data.callbackNumber ? `Callback number: ${data.callbackNumber}` : "",
    data.bankOrWallet ? `Bank or wallet: ${data.bankOrWallet}` : "",
    data.amount !== undefined ? `Amount: ${rupees(data.amount)}` : "",
    data.debitTime ? `Time of debit: ${when(data.debitTime)}` : "",
    data.utr ? `Transaction id: ${data.utr}` : "",
    data.moneyWentTo ? `Money went to: ${displayValue("moneyWentTo", data.moneyWentTo)}` : "",
    data.howItHappened ? `What happened: ${data.howItHappened}` : "",
    data.blockedYet !== undefined ? `Blocked: ${yesNo(data.blockedYet)}` : "",
    data.moreDebits !== undefined ? `More debits: ${yesNo(data.moreDebits)}` : "",
    data.scammerNumber ? `Caller number: ${data.scammerNumber}` : "",
    data.ackNumber ? `1930 acknowledgement: ${data.ackNumber}` : "",
    "Not a government service. Also call 1930.",
  ];
  return lines.filter(Boolean).join("\n");
}

export function spokenCard(data: Case, label: (key: string) => string): string {
  return cardLines(data)
    .map((line) => `${label(line.key)}. ${line.value}`)
    .join(". ");
}
