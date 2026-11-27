import { z } from "zod";

const opinionSchema = z.object({
  verdict: z.enum(["scam", "maybe", "unsure"]),
  reason: z.string().min(1).max(400),
});

const SYSTEM =
  "You give a second opinion on whether an Indian phone call or message is a scam. Return JSON with verdict (scam, maybe, or unsure) and reason (one plain English sentence). Do not ask for OTP, PIN, CVV or passwords.";

export async function POST(request: Request) {
  const key = process.env.LLM_API_KEY;
  if (!key) return Response.json({ available: false });
  try {
    const body = (await request.json()) as { transcript?: string };
    const transcript = String(body.transcript || "").slice(0, 4000);
    const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: transcript },
        ],
      }),
    });
    if (!response.ok) return Response.json({ available: true, opinion: null });
    const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return Response.json({ available: true, opinion: null });
    const parsed = opinionSchema.safeParse(JSON.parse(content));
    if (!parsed.success) return Response.json({ available: true, opinion: null });
    return Response.json({ available: true, opinion: parsed.data });
  } catch {
    return Response.json({ available: true, opinion: null });
  }
}
