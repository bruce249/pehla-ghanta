export type ScamVerdict = "scam" | "maybe" | "unsure";

export interface ScamResult {
  verdict: ScamVerdict;
  reason: string;
}

function has(text: string, pattern: RegExp): boolean {
  return pattern.test(text);
}

export function classifyScam(transcript: string): ScamResult {
  const text = transcript.toLowerCase();
  const agency = /police|cbi|\bed\b|customs|narcotics|court|judge/;
  const money = /money|paise|paisa|pay|payment|transfer|bhej|fee|fine|ransom|rupay/;
  const video = /video call|digital arrest/;

  if ((has(text, agency) && (has(text, money) || has(text, video))) || has(text, /digital arrest/)) {
    return {
      verdict: "scam",
      reason: "A police, court or agency call that asks for money or keeps you on a video call is a scam.",
    };
  }
  if (has(text, /\botp\b|\bpin\b|\bcvv\b|anydesk|teamviewer|screen share|remote access/)) {
    return {
      verdict: "scam",
      reason: "Nobody official will ask for an OTP, PIN, CVV, or a screen-share app.",
    };
  }
  if (has(text, /\bkyc\b/) && has(text, /link|expiry|expire|khatam/)) {
    return {
      verdict: "scam",
      reason: "A KYC expiry threat with a link is a scam. Banks do not close accounts that way.",
    };
  }
  if (has(text, /galti se|by mistake|received money/) && has(text, /send it back|wapas|bhej do|return/)) {
    return {
      verdict: "scam",
      reason: "A stranger saying you got money by mistake, and asking you to send it back, is a scam.",
    };
  }
  if (has(text, /lottery|prize|jackpot|kbc/) && has(text, /fee|charge|pay|bhej|tax/)) {
    return {
      verdict: "scam",
      reason: "A prize that needs a fee first is a scam.",
    };
  }
  if (has(text, /part[- ]?time|\btask\b|\bjob\b/) && has(text, /like|review|rating|pay/)) {
    return {
      verdict: "scam",
      reason: "A job that pays you to like or review, then asks you to pay, is a scam.",
    };
  }
  if (has(text, /guaranteed return|trading group|crypto group|stock tip|ipo/)) {
    return {
      verdict: "scam",
      reason: "A group promising a guaranteed return is a scam.",
    };
  }
  if (has(text, /bank|otp|unknown number|link|refund|parcel/)) {
    return {
      verdict: "maybe",
      reason: "This may be fine, but do not pay, share a code, or install an app until you check with family.",
    };
  }
  if (!transcript.trim()) {
    return { verdict: "unsure", reason: "Say a little more about the call or message." };
  }
  return {
    verdict: "unsure",
    reason: "It is not clear from this. Do not send money until someone you trust agrees.",
  };
}
