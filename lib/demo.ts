import { acknowledgeHangup, applyUserText, finishRightNow, nextAction } from "./flow";
import type { Case } from "./types";

export const DEMO_STORY =
  "Mera naam Ramesh Kumar hai. Mera number 9876543210 hai. SBI se 49999 rupaye kat gaye das minute pehle. UTR 412356789012 hai. Paise shop@ybl ko bheje. KYC ke naam pe link bheja tha. UPI block kar diya. Aur paisa nahi kat raha.";

const ANSWERS: Record<string, string> = {
  name: "Ramesh Kumar",
  callbackNumber: "9876543210",
  bankOrWallet: "SBI",
  amount: "49999",
  debitTime: "das minute pehle",
  utr: "412356789012",
  moneyWentTo: "shop@ybl",
  howItHappened: "Bank wale ne KYC link bheja",
  blockedYet: "UPI block kar diya aur paisa nahi kat raha",
  moreDebits: "aur paisa nahi kat raha",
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
  if (data.ui.step === "ack") return { type: "say", text: "193045678901" };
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
