import { describe, expect, it } from "vitest";
import { classifyScam } from "../lib/scamRules";

describe("scam check", () => {
  it("flags a digital arrest call", () => {
    const result = classifyScam("CBI officer on video call asked me to transfer money");
    expect(result.verdict).toBe("scam");
  });

  it("flags an OTP or remote app request", () => {
    expect(classifyScam("He asked for my OTP and AnyDesk").verdict).toBe("scam");
  });

  it("flags a KYC expiry link", () => {
    expect(classifyScam("Your KYC will expire, open this link").verdict).toBe("scam");
  });

  it("flags a mistaken-transfer demand", () => {
    expect(classifyScam("You received money by mistake, send it back").verdict).toBe("scam");
  });

  it("flags a prize that needs a fee", () => {
    expect(classifyScam("You won a lottery but pay a fee first").verdict).toBe("scam");
  });

  it("flags a like-and-review job", () => {
    expect(classifyScam("Part time job, like and review, then pay").verdict).toBe("scam");
  });

  it("flags a guaranteed trading group", () => {
    expect(classifyScam("Join our trading group, guaranteed return").verdict).toBe("scam");
  });

  it("stays unsure when the message is ordinary", () => {
    expect(classifyScam("Mum asked me to buy milk").verdict).toBe("unsure");
  });

  it("stays careful when a bank is mentioned without a hard rule", () => {
    expect(classifyScam("The bank called about my account").verdict).toBe("maybe");
  });
});
