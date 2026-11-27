import { describe, expect, it } from "vitest";
import { displayValue, redactSecrets } from "../lib/storage";

describe("privacy", () => {
  it("does not keep an OTP, PIN, CVV, or password", () => {
    const text = redactSecrets("OTP is 123456 and PIN 4321 and CVV 999 and password hunter2");
    expect(text).not.toContain("123456");
    expect(text).not.toContain("4321");
    expect(text).not.toContain("999");
    expect(text).not.toContain("hunter2");
    expect(text).toContain("[redacted]");
  });

  it("masks an account number and leaves the transaction id visible", () => {
    expect(displayValue("moneyWentTo", "12345678901234")).toBe("•••• 1234");
    expect(displayValue("utr", "412356789012")).toBe("412356789012");
  });
});
