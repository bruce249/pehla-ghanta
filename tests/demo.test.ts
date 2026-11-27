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
    const complaint = buildDocuments(end)[0].body;
    expect(complaint).toContain("Online Financial Fraud");
    expect(complaint).toContain("193045678901");
  });
});
