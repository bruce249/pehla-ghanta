import { describe, expect, it } from "vitest";
import { englishSummary } from "../lib/documents";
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
});
