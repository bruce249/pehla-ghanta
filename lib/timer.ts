export function minutesSinceDebit(
  debitTime: string | undefined,
  createdAt: string,
  now = Date.now(),
): number {
  const start = new Date(debitTime || createdAt).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((now - start) / 60000));
}

export function timerTone(minutes: number): "ok" | "soon" | "late" {
  if (minutes < 60) return "ok";
  if (minutes <= 120) return "soon";
  return "late";
}
