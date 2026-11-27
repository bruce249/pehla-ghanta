import { describe, expect, it } from "vitest";
import { extractRules } from "../lib/extract/rules";
import { emptyFieldStatus } from "../lib/storage";
import type { Case } from "../lib/types";

const NOW = new Date("2026-11-28T10:00:00+05:30");

function current(): Pick<Case, "fieldStatus"> {
  return { fieldStatus: emptyFieldStatus() };
}

function minutesApart(iso: string | undefined, expectedMs: number) {
  expect(iso).toBeTruthy();
  expect(Math.abs(new Date(iso as string).getTime() - expectedMs)).toBeLessThan(2000);
}

describe("extractRules transcripts", () => {
  it("reads the Hindi KYC story", () => {
    const result = extractRules(
      "Mera 49,999 kat gaya, SBI KYC ke naam pe link bheja tha, das minute pehle",
      current(),
      { now: NOW },
    );
    expect(result.fields.bankOrWallet).toBe("SBI");
    expect(result.fields.amount).toBe(49999);
    expect(result.fields.fraudType).toBe("KYC_UPDATE");
    minutesApart(result.fields.debitTime, NOW.getTime() - 10 * 60 * 1000);
  });

  it("reads a romanized Tamil phishing line", () => {
    const result = extractRules("Oru link click pannen, 20,000 poiduchu", current(), { now: NOW });
    expect(result.fields.amount).toBe(20000);
    expect(result.fields.fraudType).toBe("PHISHING_LINK");
  });

  it("reads a customs video-call story as digital arrest", () => {
    const result = extractRules(
      "Customs officer bola parcel mein drugs hai, video call pe rakha, 2 lakh RTGS karwaye",
      current(),
      { now: NOW },
    );
    expect(result.fields.amount).toBe(200000);
    expect(result.fields.fraudType).toBe("DIGITAL_ARREST");
  });

  it("marks a missing UTR as skipped and does not invent one", () => {
    const result = extractRules("UTR nahi pata", current(), { now: NOW });
    expect(result.fieldStatus.utr).toBe("skipped");
    expect(result.fields.utr).toBeUndefined();
  });

  it("reads an English OTP debit", () => {
    const result = extractRules(
      "I lost 15000 from HDFC just now after a caller asked me to share the OTP",
      current(),
      { now: NOW },
    );
    expect(result.fields.amount).toBe(15000);
    expect(result.fields.bankOrWallet).toBe("HDFC");
    expect(result.fields.fraudType).toBe("OTP_SHARED");
    minutesApart(result.fields.debitTime, NOW.getTime());
  });

  it("reads a PhonePe transfer to a UPI id", () => {
    const result = extractRules(
      "PhonePe se 2500 rupaye chale gaye, shop@ybl ko bheja",
      current(),
      { now: NOW },
    );
    expect(result.fields.bankOrWallet).toBe("PhonePe");
    expect(result.fields.amount).toBe(2500);
    expect(result.fields.moneyWentTo).toBe("shop@ybl");
  });

  it("reads a remote access app", () => {
    const result = extractRules(
      "AnyDesk install karwaya aur screen share kiya, 8000 debit ho gaya",
      current(),
      { now: NOW },
    );
    expect(result.fields.amount).toBe(8000);
    expect(result.fields.fraudType).toBe("REMOTE_ACCESS");
  });

  it("reads an investment pitch", () => {
    const result = extractRules(
      "Trading group ne IPO ka tip diya, 1 lakh bhej diya",
      current(),
      { now: NOW },
    );
    expect(result.fields.amount).toBe(100000);
    expect(result.fields.fraudType).toBe("INVESTMENT");
  });

  it("reads a lottery fee", () => {
    const result = extractRules("Lottery jeeti ho, fee 5000 maang rahe hain", current(), { now: NOW });
    expect(result.fields.fraudType).toBe("LOTTERY");
    expect(result.fields.amount).toBe(5000);
  });

  it("reads an electricity threat before treating it as only a link", () => {
    const result = extractRules(
      "Bijli ka bill, light kat jayegi, link bheja, 1200 kat gaya",
      current(),
      { now: NOW },
    );
    expect(result.fields.fraudType).toBe("ELECTRICITY_BILL");
    expect(result.fields.amount).toBe(1200);
  });

  it("reads a mistaken transfer", () => {
    const result = extractRules("Galti se paise bhej diye 3000", current(), { now: NOW });
    expect(result.fields.fraudType).toBe("WRONG_TRANSFER");
    expect(result.fields.amount).toBe(3000);
  });

  it("reads a task job scam", () => {
    const result = extractRules(
      "Part time task ke paise, likes karne the, 7000 gaye",
      current(),
      { now: NOW },
    );
    expect(result.fields.fraudType).toBe("JOB_TASK");
    expect(result.fields.amount).toBe(7000);
  });

  it("reads a name, callback number and Axis debit", () => {
    const result = extractRules(
      "Mera naam Sita Devi hai. Mera number 9876543210 hai. Axis se 1000 rupaye gaye",
      current(),
      { now: NOW },
    );
    expect(result.fields.name).toBe("Sita Devi");
    expect(result.fields.callbackNumber).toBe("9876543210");
    expect(result.fields.bankOrWallet).toBe("Axis");
    expect(result.fields.amount).toBe(1000);
  });

  it("notices when the user is still on the call", () => {
    const result = extractRules(
      "Abhi bhi call pe hoon, police ne arrest bol diya",
      current(),
      { now: NOW },
    );
    expect(result.fields.stillOnCall).toBe(true);
    expect(result.fields.fraudType).toBe("DIGITAL_ARREST");
  });

  it("keeps two debits as separate transactions", () => {
    const result = extractRules("Do debit hue, pehle 5000 phir 12000, ICICI", current(), { now: NOW });
    expect(result.fields.bankOrWallet).toBe("ICICI");
    expect(result.transactions.map((item) => item.amount)).toEqual([5000, 12000]);
    expect(result.fields.amount).toBe(17000);
  });

  it("reads a NEFT reference", () => {
    const result = extractRules("NEFT SBIN123456789012 se 9000 gaya", current(), { now: NOW });
    expect(result.fields.utr).toBe("SBIN123456789012");
    expect(result.fields.amount).toBe(9000);
  });

  it("reads a block update without another debit", () => {
    const result = extractRules("UPI block kar diya, aur paisa nahi kat raha", current(), { now: NOW });
    expect(result.fields.blockedYet).toBe(true);
    expect(result.fields.moreDebits).toBe(false);
  });

  it("hears a language switch inside the story", () => {
    const result = extractRules("Tamil mein boliye, 1000 kat gaya", current(), { now: NOW });
    expect(result.languageSwitch).toBe("ta");
    expect(result.fields.amount).toBe(1000);
  });

  it("does not replace a confirmed amount", () => {
    const held = current();
    held.fieldStatus.amount = "confirmed";
    const result = extractRules("99,999 kat gaya SBI se", held, { now: NOW });
    expect(result.fields.amount).toBeUndefined();
    expect(result.fields.bankOrWallet).toBe("SBI");
  });

  it("reads half an hour ago", () => {
    const result = extractRules("Canara se 4500 aadha ghanta pehle kat gaya", current(), { now: NOW });
    expect(result.fields.bankOrWallet).toBe("Canara");
    expect(result.fields.amount).toBe(4500);
    minutesApart(result.fields.debitTime, NOW.getTime() - 30 * 60 * 1000);
  });
});
