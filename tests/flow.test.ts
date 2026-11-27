import { describe, expect, it } from "vitest";
import { applyUserText, nextAction } from "../lib/flow";
import { createCase } from "../lib/storage";
import type { Case } from "../lib/types";

const NOW = new Date("2026-11-28T10:00:00+05:30");
const STORY = "Mera 49,999 kat gaya, SBI KYC ke naam pe link bheja tha, das minute pehle";

function readyFor(field: string): Case {
  const c = createCase("hi");
  c.ui.step = "questions";
  for (const key of Object.keys(c.fieldStatus)) {
    c.fieldStatus[key] = "confirmed";
  }
  c.fieldStatus[field] = "missing";
  if (field === "blockedYet" || field === "moreDebits") {
    c.fieldStatus.blockedYet = "missing";
    c.fieldStatus.moreDebits = "missing";
  }
  c.name = "Asha";
  c.callbackNumber = "9876543210";
  c.bankOrWallet = "SBI";
  c.amount = 100;
  c.debitTime = NOW.toISOString();
  c.utr = "412356789012";
  c.moneyWentTo = "shop@ybl";
  c.howItHappened = "A caller asked for KYC.";
  c.blockedYet = true;
  c.moreDebits = false;
  return c;
}

describe("question flow", () => {
  it("fills bank, amount, fraud type and time from the sample sentence", () => {
    const next = applyUserText(createCase("hi"), STORY, NOW);
    expect(next.ui.step).toBe("questions");
    expect(next.bankOrWallet).toBe("SBI");
    expect(next.amount).toBe(49999);
    expect(next.fraudType).toBe("KYC_UPDATE");
    expect(Math.abs(new Date(next.debitTime || 0).getTime() - (NOW.getTime() - 10 * 60 * 1000))).toBeLessThan(2000);
    expect(nextAction(next)).toEqual({ type: "ask", field: "name" });
  });

  it("asks follow-up fields one by one and reads a number back", () => {
    let next = applyUserText(createCase("hi"), STORY, NOW);
    next = applyUserText(next, "Ramesh Kumar", NOW);
    expect(next.fieldStatus.name).toBe("confirmed");
    expect(nextAction(next).type === "ask" || next.ui.readback).toBeTruthy();
    next = applyUserText(next, "9876543210", NOW);
    expect(next.ui.readback?.field).toBe("callbackNumber");
    expect(next.callbackNumber).toBe("9876543210");
    next = applyUserText(next, "haan", NOW);
    expect(next.fieldStatus.callbackNumber).toBe("confirmed");
    expect(next.ui.readback?.field).toBe("amount");
  });

  it("skips a field when the user says pata nahi and does not invent a value", () => {
    const next = applyUserText(readyFor("utr"), "pata nahi", NOW);
    expect(next.fieldStatus.utr).toBe("skipped");
    expect(next.utr).toBeUndefined();
  });

  it("asks again when the read-back is rejected", () => {
    let next = applyUserText(readyFor("utr"), "412356789012", NOW);
    expect(next.ui.readback?.field).toBe("utr");
    next = applyUserText(next, "nahi", NOW);
    expect(next.utr).toBeUndefined();
    expect(next.fieldStatus.utr).toBe("missing");
    expect(next.ui.readback).toBeUndefined();
  });

  it("allows skip after a transaction id is invalid twice", () => {
    let next = applyUserText(readyFor("utr"), "12345", NOW);
    expect(next.fieldStatus.utr).toBe("missing");
    expect(next.ui.allowSkip).toBe(false);
    next = applyUserText(next, "999", NOW);
    expect(next.utr).toBeUndefined();
    expect(next.ui.allowSkip).toBe(true);
  });

  it("stays on listen when the story is too short", () => {
    const next = applyUserText(createCase("hi"), "hello", NOW);
    expect(next.ui.step).toBe("listen");
    expect(next.ui.askRepeat).toBe(true);
    expect(next.bankOrWallet).toBeUndefined();
  });
});
