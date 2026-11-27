import { describe, expect, it } from "vitest";
import { applyLlmFacts } from "../lib/extract/merge";
import { createCase } from "../lib/storage";

const STORY = "Mera 49,999 kat gaya, SBI KYC ke naam pe link bheja tha";

describe("LLM merge", () => {
  it("keeps a confirmed amount and a rule UTR", () => {
    const data = createCase("hi");
    data.amount = 49999;
    data.fieldStatus.amount = "confirmed";
    data.utr = "412356789012";
    data.fieldStatus.utr = "found";
    const next = applyLlmFacts(
      data,
      { amount: 1, utr: "999999999999", fraudType: "PHISHING_LINK", bankOrWallet: "HDFC" },
      STORY,
    );
    expect(next.amount).toBe(49999);
    expect(next.utr).toBe("412356789012");
    expect(next.fraudType).toBe("PHISHING_LINK");
    expect(next.bankOrWallet).toBe("HDFC");
  });

  it("rejects an LLM amount whose digits are not in the transcript", () => {
    const data = createCase("hi");
    const next = applyLlmFacts(data, { amount: 88888 }, STORY);
    expect(next.amount).toBeUndefined();
  });

  it("accepts an LLM amount only when those digits were spoken", () => {
    const data = createCase("hi");
    const next = applyLlmFacts(data, { amount: 49999 }, STORY);
    expect(next.amount).toBe(49999);
  });

  it("lets the LLM fill the time phrase when the field is still open", () => {
    const data = createCase("hi");
    const now = new Date("2026-11-28T10:00:00+05:30");
    const next = applyLlmFacts(data, { debitTimeText: "das minute pehle" }, "das minute pehle", now);
    expect(next.debitTime).toBeTruthy();
    expect(Math.abs(new Date(next.debitTime || 0).getTime() - (now.getTime() - 10 * 60 * 1000))).toBeLessThan(2000);
  });
});
