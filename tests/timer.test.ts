import { describe, expect, it } from "vitest";
import { minutesSinceDebit, timerTone } from "../lib/timer";

describe("debit timer", () => {
  const created = "2026-11-28T08:00:00.000Z";

  it("stays green under an hour", () => {
    const now = new Date("2026-11-28T08:40:00.000Z").getTime();
    const minutes = minutesSinceDebit("2026-11-28T08:00:00.000Z", created, now);
    expect(minutes).toBe(40);
    expect(timerTone(minutes)).toBe("ok");
  });

  it("turns amber between one and two hours", () => {
    const now = new Date("2026-11-28T09:30:00.000Z").getTime();
    const minutes = minutesSinceDebit("2026-11-28T08:00:00.000Z", created, now);
    expect(minutes).toBe(90);
    expect(timerTone(minutes)).toBe("soon");
  });

  it("turns red after two hours", () => {
    const now = new Date("2026-11-28T10:05:00.000Z").getTime();
    const minutes = minutesSinceDebit("2026-11-28T08:00:00.000Z", created, now);
    expect(minutes).toBe(125);
    expect(timerTone(minutes)).toBe("late");
  });

  it("uses the case start when the debit time is missing", () => {
    const now = new Date("2026-11-28T08:10:00.000Z").getTime();
    expect(minutesSinceDebit(undefined, created, now)).toBe(10);
  });
});
