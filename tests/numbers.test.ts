import { describe, expect, it } from "vitest";
import { groupDigits, normalizeDigits, parseAmount, parseSpokenDigits } from "../lib/extract/numbers";

const AMOUNTS: Array<[string, number]> = [
  ["49,999", 49999],
  ["49 999", 49999],
  ["₹49999", 49999],
  ["Rs. 49,999/-", 49999],
  ["unchaas hazaar nau sau ninyaanve", 49999],
  ["dedh lakh", 150000],
  ["dhai hazaar", 2500],
  ["sawa lakh", 125000],
  ["sawa sau", 125],
  ["saade paanch hazaar", 5500],
  ["forty nine thousand nine hundred ninety nine", 49999],
  ["2 lakh", 200000],
  ["20,000", 20000],
  ["ek lakh", 100000],
  ["paanch sau", 500],
  ["1,50,000", 150000],
  ["४९९९९", 49999],
  ["दो हजार", 2000],
  ["दो हज़ार", 2000],
  ["तीन लाख", 300000],
  ["one hundred and five", 105],
  ["ninety nine thousand", 99000],
  ["chaar ek do teen", 4123],
  ["double five", 55],
  ["ek crore", 10000000],
  ["dedh hazaar", 1500],
  ["nau sau ninyaanve", 999],
  ["twelve thousand four hundred", 12400],
  ["3 crore 20 lakh", 32000000],
  ["forty-nine thousand", 49000],
  ["sawa crore", 12500000],
  ["paanch hazaar", 5000],
];

describe("parseAmount", () => {
  it.each(AMOUNTS)("parses %s", (phrase, expected) => {
    expect(parseAmount(phrase)).toBe(expected);
  });

  it("maps Devanagari digits before reading a grouped amount", () => {
    expect(normalizeDigits("४९,९९९")).toBe("49,999");
    expect(parseAmount("रकम ४९,९९९")).toBe(49999);
  });
});

describe("parseSpokenDigits", () => {
  it("joins English digit words, including zero", () => {
    expect(parseSpokenDigits("four one two three five six seven eight nine zero one two")).toBe(
      "412356789012",
    );
  });

  it("joins Hindi digit words", () => {
    expect(
      parseSpokenDigits("chaar ek do teen paanch chhe saat aath nau zero ek do"),
    ).toBe("412356789012");
  });

  it("expands double and triple", () => {
    expect(parseSpokenDigits("double five")).toBe("55");
    expect(parseSpokenDigits("triple zero")).toBe("000");
  });

  it("keeps a typed digit run", () => {
    expect(parseSpokenDigits("UTR 412356789012")).toBe("412356789012");
    expect(parseSpokenDigits("9876543210")).toBe("9876543210");
  });
});

describe("groupDigits", () => {
  it("reads a 12 digit id in groups of four", () => {
    expect(groupDigits("412356789012")).toBe("4 1 2 3 . 5 6 7 8 . 9 0 1 2");
  });

  it("reads a mobile in groups of three, three and four", () => {
    expect(groupDigits("9876543210")).toBe("9 8 7 . 6 5 4 . 3 2 1 0");
  });
});
