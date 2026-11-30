import { acknowledgeHangup, applyUserText, finishRightNow, nextAction } from "./flow";
import type { Case } from "./types";

/**
 * Written the way Chrome's hi-IN recognition returns it: Devanagari words,
 * Latin digits. The story leaves out the name, phone, UTR and payee on
 * purpose, so the demo shows the app asking only for what is missing.
 * It mentions a PIN, so the safety steps come first.
 */
export const DEMO_STORY =
  "मेरे एसबीआई खाते से 49,999 रुपये कट गए, दस मिनट पहले। फोन आया था कि केवाईसी बंद हो जाएगी, लिंक भेजा, मैंने उसमें पिन डाल दिया।";

const ANSWERS: Record<string, string> = {
  name: "मेरा नाम रमेश कुमार है",
  callbackNumber: "मेरा नंबर 98765 43210 है",
  bankOrWallet: "एसबीआई",
  amount: "49,999",
  debitTime: "दस मिनट पहले",
  utr: "यूटीआर 4123 5678 9012",
  moneyWentTo: "shop@ybl को गए",
  howItHappened: "केवाईसी के नाम पर लिंक आया",
  blockedYet: "हाँ, यूपीआई ब्लॉक कर दिया",
  moreDebits: "नहीं",
};

export type DemoMove =
  | { type: "say"; text: string }
  | { type: "hangup" }
  | { type: "rightNow" }
  | { type: "toAck" };

export function nextDemoMove(data: Case): DemoMove | null {
  if (data.ui.step === "documents") return null;
  if (data.stillOnCall && !data.ui.hungUpAck) return { type: "hangup" };
  if (data.ui.step === "listen") return { type: "say", text: DEMO_STORY };
  if (data.ui.step === "rightNow") return { type: "rightNow" };
  if (data.ui.step === "card") return { type: "toAck" };
  if (data.ui.readback) return { type: "say", text: "haan" };
  if (data.ui.step === "ack") return { type: "say", text: "1930 4567 8901" };
  if (data.ui.step === "questions") {
    const action = nextAction(data);
    if (action.type === "readback") return { type: "say", text: "haan" };
    if (action.type === "ask") return { type: "say", text: ANSWERS[action.field] || "pata nahi" };
    return { type: "rightNow" };
  }
  return null;
}

export function playDemo(start: Case, now = new Date()): Case {
  let current = start;
  for (let step = 0; step < 40; step += 1) {
    const move = nextDemoMove(current);
    if (!move) return current;
    if (move.type === "say") current = applyUserText(current, move.text, now);
    if (move.type === "hangup") current = acknowledgeHangup(current);
    if (move.type === "rightNow") current = finishRightNow(current);
    if (move.type === "toAck") {
      current = { ...current, ui: { ...current.ui, step: "ack", readback: undefined } };
    }
    if (current.ui.step === "documents") return current;
  }
  return current;
}
