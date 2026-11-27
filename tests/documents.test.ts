import { describe, expect, it } from "vitest";
import { applyUserText } from "../lib/flow";
import { buildDocuments, englishSummary } from "../lib/documents";
import { createCase } from "../lib/storage";

describe("1930 card summary", () => {
  it("lists the facts in English and masks an account number", () => {
    const data = createCase("hi");
    data.name = "Ramesh Kumar";
    data.bankOrWallet = "SBI";
    data.amount = 49999;
    data.utr = "412356789012";
    data.moneyWentTo = "12345678901234";
    data.howItHappened = "Caller posing as SBI asked to update KYC via a link.";
    const text = englishSummary(data);
    expect(text).toContain("Ramesh Kumar");
    expect(text).toContain("SBI");
    expect(text).toContain("412356789012");
    expect(text).toContain("1234");
    expect(text).not.toContain("12345678901234");
    expect(text).toContain("1930");
  });

  it("builds the four English documents and does not print a full account number", () => {
    const data = createCase("en");
    data.name = "Ramesh Kumar";
    data.bankOrWallet = "SBI";
    data.amount = 49999;
    data.utr = "412356789012";
    data.moneyWentTo = "12345678901234";
    data.ackNumber = "193045678901";
    data.howItHappened = "Caller posing as SBI asked to update KYC via a link.";
    const docs = buildDocuments(data);
    expect(docs.map((doc) => doc.id)).toEqual(["complaint", "statement", "email", "evidence"]);
    expect(docs[0].body).toContain("Online Financial Fraud");
    expect(docs[0].body).toContain("412356789012");
    expect(docs[0].body).not.toContain("12345678901234");
    expect(docs[1].body.startsWith("I, Ramesh Kumar")).toBe(true);
    expect(docs[2].body).toContain("193045678901");
    expect(docs[3].body).toContain("debit SMS");
  });

  it("marks the case reported only after the acknowledgement is confirmed", () => {
    const data = createCase("hi");
    data.ui.step = "ack";
    const heard = applyUserText(data, "193045678901", new Date("2026-11-28T12:00:00+05:30"));
    expect(heard.status).toBe("draft");
    expect(heard.ui.readback?.value).toBe("193045678901");
    const saved = applyUserText(heard, "haan", new Date("2026-11-28T12:00:10+05:30"));
    expect(saved.ackNumber).toBe("193045678901");
    expect(saved.status).toBe("reported");
    expect(saved.ui.step).toBe("documents");
    const skipped = applyUserText({ ...data, ui: { ...data.ui, step: "ack", readback: undefined } }, "pata nahi", new Date());
    expect(skipped.status).not.toBe("reported");
    expect(skipped.ackNumber).toBeUndefined();
  });
});
