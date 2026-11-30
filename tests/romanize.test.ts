import { describe, expect, it } from "vitest";
import { matchBank } from "../config/banks";
import { applyUserText } from "../lib/flow";
import { extractRules } from "../lib/extract/rules";
import { romanize, transliterateDevanagari } from "../lib/extract/romanize";
import { classifyScam } from "../lib/scamRules";
import { createCase, redactSecrets } from "../lib/storage";

const NOW = new Date("2026-11-28T15:00:00+05:30");

describe("romanize", () => {
  it("leaves Latin text alone", () => {
    expect(romanize("Mera 49,999 kat gaya")).toBe("Mera 49,999 kat gaya");
  });

  it("maps loanwords to the spelling the rules expect", () => {
    expect(romanize("एसबीआई केवाईसी लिंक ओटीपी")).toBe("sbi kyc link otp");
  });

  it("keeps punctuation and digits around words", () => {
    expect(romanize("49,999 कट गया, दस मिनट पहले।")).toBe("49,999 kat gaya, das minute pehle.");
  });

  it.each([
    ["रमेश", "ramesh"],
    ["कुमार", "kumaar"],
    ["उनचास", "unchaas"],
    ["पचास", "pachaas"],
    ["नाम", "naam"],
    ["समझ", "samajh"],
    ["ज़रा", "zaraa"],
  ])("transliterates %s as %s", (word, latin) => {
    expect(transliterateDevanagari(word)).toBe(latin);
  });
});

describe("extraction from native-script speech", () => {
  it("reads the sample Hindi story as Chrome returns it", () => {
    const out = extractRules("मेरा 49,999 कट गया एसबीआई केवाईसी के नाम पे लिंक भेजा था दस मिनट पहले", undefined, { now: NOW });
    expect(out.fields.amount).toBe(49999);
    expect(out.fields.bankOrWallet).toBe("SBI");
    expect(out.fields.fraudType).toBe("KYC_UPDATE");
    const minutes = (NOW.getTime() - new Date(String(out.fields.debitTime)).getTime()) / 60000;
    expect(minutes).toBe(10);
  });

  it("reads a digital arrest story in Devanagari", () => {
    const out = extractRules("कस्टम्स ऑफिसर बोला पार्सल में ड्रग्स है वीडियो कॉल पे रखा 2 लाख भेजे", undefined, { now: NOW });
    expect(out.fields.amount).toBe(200000);
    expect(out.fields.fraudType).toBe("DIGITAL_ARREST");
  });

  it("reads Hindi number words in Devanagari", () => {
    expect(extractRules("पचास हज़ार रुपये कट गए").fields.amount).toBe(50000);
    expect(extractRules("उनचास हज़ार नौ सौ रुपये कट गए").fields.amount).toBe(49900);
  });

  it("finds the name and the callback number", () => {
    const out = extractRules("मेरा नाम रमेश कुमार है मेरा नंबर 9876543210 है");
    expect(out.fields.name).toBe("Ramesh Kumar");
    expect(out.fields.callbackNumber).toBe("9876543210");
  });

  it("reads a Tamil phishing story", () => {
    const out = extractRules("ஒரு லிங்க் கிளிக் பண்ணேன் 20,000 போயிடுச்சு");
    expect(out.fields.amount).toBe(20000);
    expect(out.fields.fraudType).toBe("PHISHING_LINK");
  });

  it("sees the user is still on the call", () => {
    expect(extractRules("मैं अभी भी कॉल पे हूँ").fields.stillOnCall).toBe(true);
  });

  it("detects a language switch spoken in Hindi", () => {
    expect(extractRules("इंग्लिश में बोलिए").languageSwitch).toBe("en");
  });
});

describe("flow with native-script answers", () => {
  it("accepts हाँ on a read-back and skips on पता नहीं", () => {
    let c = createCase("hi", false);
    c = applyUserText(c, "मेरा 49,999 कट गया एसबीआई केवाईसी के नाम पे लिंक भेजा था दस मिनट पहले", NOW);
    expect(c.bankOrWallet).toBe("SBI");
    // First open item is the name.
    c = applyUserText(c, "रमेश कुमार", NOW);
    expect(c.name).toBe("Ramesh Kumar");
    c = applyUserText(c, "9876543210", NOW);
    expect(c.ui.readback?.field).toBe("callbackNumber");
    c = applyUserText(c, "हाँ", NOW);
    expect(c.fieldStatus.callbackNumber).toBe("confirmed");
    // amount was found in the story and is read back next
    expect(c.ui.readback?.field).toBe("amount");
    c = applyUserText(c, "हाँ जी", NOW);
    expect(c.fieldStatus.amount).toBe("confirmed");
    c = applyUserText(c, "पता नहीं", NOW);
    expect(c.fieldStatus.utr).toBe("skipped");
    expect(c.utr).toBeUndefined();
  });

  it("keeps the spoken words in the transcript", () => {
    const c = applyUserText(createCase("hi", false), "एसबीआई से पैसे कट गए दस मिनट पहले", NOW);
    expect(c.transcript[0].text).toBe("एसबीआई से पैसे कट गए दस मिनट पहले");
  });
});

describe("scam check in native script", () => {
  it("flags a digital arrest call", () => {
    expect(classifyScam("सीबीआई से फोन आया डिजिटल अरेस्ट बोला पैसे भेजो").verdict).toBe("scam");
  });
  it("flags an OTP request", () => {
    expect(classifyScam("ओटीपी मांग रहा है").code).toBe("scamReasonOtp");
  });
  it("flags a KYC link", () => {
    expect(classifyScam("केवाईसी खत्म हो जाएगी लिंक पर क्लिक करो").code).toBe("scamReasonKyc");
  });
});

describe("privacy in native script", () => {
  it("redacts an OTP said in Devanagari", () => {
    expect(redactSecrets("मेरा ओटीपी 482913 था")).not.toContain("482913");
    expect(redactSecrets("ओटीपी ४८२९१३ बताया")).not.toContain("४८२९१३");
  });
  it("redacts a PIN said in Devanagari", () => {
    expect(redactSecrets("पिन 1234 डाला")).not.toContain("1234");
  });
});

describe("threats are not actions", () => {
  it("does not read the scammer's 'KYC band ho jayegi' as the user blocking", () => {
    expect(extractRules("KYC band ho jayegi bola, link bheja").fields.blockedYet).toBeUndefined();
    expect(extractRules("फोन आया था कि केवाईसी बंद हो जाएगी, लिंक भेजा").fields.blockedYet).toBeUndefined();
  });
  it("still hears the user block UPI in the same story", () => {
    expect(extractRules("KYC band ho jayegi bola. Maine UPI block kar diya").fields.blockedYet).toBe(true);
    expect(extractRules("हाँ, यूपीआई ब्लॉक कर दिया").fields.blockedYet).toBe(true);
    expect(extractRules("card block nahi kiya").fields.blockedYet).toBe(false);
  });
});

describe("numbers said in groups", () => {
  it("reads '98765 43210' as a phone, not an amount", () => {
    const out = extractRules("मेरा नंबर 98765 43210 है");
    expect(out.fields.amount).toBeUndefined();
    expect(out.fields.callbackNumber).toBe("9876543210");
  });
  it("reads '4123 5678 9012' as a UTR, not an amount", () => {
    const out = extractRules("यूटीआर 4123 5678 9012");
    expect(out.fields.amount).toBeUndefined();
    expect(out.fields.utr).toBe("412356789012");
  });
  it("keeps the amount when a phone is also said", () => {
    const out = extractRules("49,999 rupaye kat gaye, mera number 98765 43210 hai");
    expect(out.fields.amount).toBe(49999);
  });
});

describe("bank order", () => {
  it("picks the bank named first", () => {
    expect(matchBank("sbi se paise gaye, phone pe call aaya")).toBe("SBI");
    expect(matchBank("state bank of india")).toBe("SBI");
    expect(matchBank("bank of india ka khata")).toBe("Bank of India");
  });
});
