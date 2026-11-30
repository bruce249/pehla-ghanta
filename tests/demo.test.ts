import { describe, expect, it } from "vitest";
import { buildDocuments } from "../lib/documents";
import { playDemo } from "../lib/demo";
import { createCase } from "../lib/storage";

describe("demo case", () => {
  it("reaches a reported case with a 1930 card and documents", () => {
    const end = playDemo(createCase("hi", true), new Date("2026-11-28T10:00:00+05:30"));
    expect(end.ui.step).toBe("documents");
    expect(end.status).toBe("reported");
    expect(end.bankOrWallet).toBe("SBI");
    expect(end.amount).toBe(49999);
    expect(end.fraudType).toBe("KYC_UPDATE");
    expect(end.ackNumber).toBe("193045678901");
    expect(end.name).toBe("Ramesh Kumar");
    expect(end.callbackNumber).toBe("9876543210");
    expect(end.utr).toBe("412356789012");
    expect(end.moneyWentTo).toBe("shop@ybl");
    expect(end.blockedYet).toBe(true);
    expect(end.moreDebits).toBe(false);
    expect(end.ui.safetySeen).toBe(true);
    // The story leaves gaps, so the app asks follow-up questions.
    expect(end.transcript.filter((line) => line.role === "user").length).toBeGreaterThan(5);
    // The spoken words are kept as said.
    expect(end.transcript[0].text).toContain("एसबीआई");
    const complaint = buildDocuments(end)[0].body;
    expect(complaint).toContain("Online Financial Fraud");
    expect(complaint).toContain("193045678901");
  });
});
