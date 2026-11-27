import { describe, expect, it } from "vitest";
import { detectLanguageSwitch, isNo, isYes, polarity } from "../lib/speech";

const YES = [
  "haan",
  "ha",
  "haa",
  "ji",
  "yes",
  "yeah",
  "sahi",
  "correct",
  "theek",
  "sari",
  "aamam",
  "avunu",
  "ho",
  "hoy",
  "haudu",
  "hya",
];

const NO = [
  "nahi",
  "nahin",
  "na",
  "no",
  "galat",
  "wrong",
  "illai",
  "kaadu",
  "nako",
  "illa",
  "naa",
];

describe("yes and no words", () => {
  it.each(YES)("treats %s as yes", (word) => {
    expect(isYes(word)).toBe(true);
    expect(isYes(word.toUpperCase() + "?")).toBe(true);
    expect(isNo(word)).toBe(false);
  });

  it.each(NO)("treats %s as no", (word) => {
    expect(isNo(word)).toBe(true);
    expect(isYes(word)).toBe(false);
  });

  it("does not treat a skip phrase as yes or no", () => {
    expect(polarity("pata nahi")).toBeNull();
    expect(polarity("nahi pata")).toBeNull();
    expect(isYes("UTR nahi pata")).toBe(false);
    expect(isNo("UTR nahi pata")).toBe(false);
  });

  it("accepts a short confirming phrase", () => {
    expect(isYes("theek hai")).toBe(true);
    expect(isYes("sahi hai")).toBe(true);
    expect(isNo("galat hai")).toBe(true);
  });
});

describe("language switch", () => {
  it("hears a request to change language", () => {
    expect(detectLanguageSwitch("Tamil mein boliye")).toBe("ta");
    expect(detectLanguageSwitch("English please")).toBe("en");
    expect(detectLanguageSwitch("speak in Hindi")).toBe("hi");
    expect(detectLanguageSwitch("Bangla mein bolo")).toBe("bn");
    expect(detectLanguageSwitch("kannada me boliye")).toBe("kn");
    expect(detectLanguageSwitch("mera paisa kat gaya")).toBeNull();
  });
});
