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

export interface GeneratedDoc {
  id: string;
  title: string;
  body: string;
}

function moneyLine(data: Case): string {
  if (data.transactions.length > 1) {
    return data.transactions
      .map((txn, index) => {
        const where = txn.moneyWentTo ? displayValue("moneyWentTo", txn.moneyWentTo) : "";
        return `${index + 1}. ${rupees(txn.amount)} at ${when(txn.time) || "unknown time"}${txn.utr ? `, id ${txn.utr}` : ""}${where ? `, to ${where}` : ""}`;
      })
      .join("\n");
  }
  return [
    data.amount !== undefined ? rupees(data.amount) : "",
    when(data.debitTime),
    data.utr ? `transaction id ${data.utr}` : "",
    data.moneyWentTo ? `to ${displayValue("moneyWentTo", data.moneyWentTo)}` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

export function buildDocuments(data: Case): GeneratedDoc[] {
  const name = data.name || "the account holder";
  const bank = data.bankOrWallet || "my bank";
  const where = data.moneyWentTo ? displayValue("moneyWentTo", data.moneyWentTo) : "not known";
  const ack = data.ackNumber || "not yet received";
  const complaint = [
    "cybercrime.gov.in complaint",
    "Category: Online Financial Fraud",
    `Incident date and time: ${when(data.debitTime) || "not known"}`,
    `Amount: ${data.amount !== undefined ? rupees(data.amount) : "not known"}`,
    `Bank or wallet: ${data.bankOrWallet || "not known"}`,
    `Transaction id: ${data.utr || "not known"}`,
    `Suspect details: ${data.scammerNumber || "not known"}; money went to ${where}`,
    `Description: ${data.howItHappened || "Unauthorized debit after a suspicious call or message."}`,
    data.transactions.length > 1 ? `Transactions:\n${moneyLine(data)}` : "",
    `1930 acknowledgement number: ${ack}`,
  ]
    .filter(Boolean)
    .join("\n");

  const statement = [
    `I, ${name}, state as follows.`,
    `On ${when(data.debitTime) || "the day of this report"}, ${moneyLine(data) || "money"} left my ${bank} account.`,
    data.howItHappened || "Someone persuaded me during a call or message and the debit was not made by me on purpose.",
    `The money went to ${where}.`,
    data.scammerNumber ? `The caller number was ${data.scammerNumber}.` : "",
    `I called 1930. The acknowledgement number is ${ack}.`,
    "I did not authorise this debit.",
  ]
    .filter(Boolean)
    .join(" ");

  const email = [
    `To: ${bank} customer care / fraud desk`,
    "Subject: Dispute of an unauthorised debit",
    "",
    `I am ${name}. Please treat this as a dispute.`,
    `Debit: ${moneyLine(data) || "amount not known"}.`,
    `What happened: ${data.howItHappened || "A suspicious call or message was followed by a debit."}`,
    `I have called 1930. Acknowledgement number: ${ack}.`,
    "Please freeze further debits and confirm the reversal in writing.",
    data.callbackNumber ? `You can call me on ${data.callbackNumber}.` : "",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const evidence = [
    "Evidence to keep ready",
    "1. Screenshot of the debit SMS",
    "2. UPI or bank history showing the debit",
    "3. Call log or chat with the person who called",
    "4. Any link, APK or screenshot they sent",
  ].join("\n");

  return [
    { id: "complaint", title: "Text for cybercrime.gov.in", body: complaint },
    { id: "statement", title: "Statement in time order", body: statement },
    { id: "email", title: "Email to the bank", body: email },
    { id: "evidence", title: "Evidence list", body: evidence },
  ];
}

export function allDocumentsText(data: Case): string {
  return buildDocuments(data)
    .map((doc) => `${doc.title}\n${doc.body}`)
    .join("\n\n");
}
