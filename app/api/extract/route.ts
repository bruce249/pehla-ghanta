import { z } from "zod";

const FRAUD = [
  "KYC_UPDATE",
  "DIGITAL_ARREST",
  "OTP_SHARED",
  "PHISHING_LINK",
  "REMOTE_ACCESS",
  "JOB_TASK",
  "INVESTMENT",
  "WRONG_TRANSFER",
  "LOTTERY",
  "ELECTRICITY_BILL",
  "SEXTORTION",
  "OTHER",
] as const;

const factsSchema = z.object({
  amount: z.number().nullable().optional(),
  bankOrWallet: z.string().nullable().optional(),
  debitTimeText: z.string().nullable().optional(),
  utr: z.string().nullable().optional(),
  moneyWentTo: z.string().nullable().optional(),
  scammerNumber: z.string().nullable().optional(),
  callbackNumber: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  fraudType: z.enum(FRAUD).nullable().optional(),
  howItHappened: z.string().nullable().optional(),
  blockedYet: z.boolean().nullable().optional(),
  moreDebits: z.boolean().nullable().optional(),
  stillOnCall: z.boolean().nullable().optional(),
});

const SYSTEM = [
  "You extract facts from a fraud victim's spoken account (Indian languages, code-mixed, romanized or native script).",
  "Return JSON with keys: amount (number), bankOrWallet, debitTimeText, utr, moneyWentTo, scammerNumber, callbackNumber, name, fraudType (one of the listed enums), howItHappened (one English sentence), blockedYet (true/false/null), moreDebits (true/false/null), stillOnCall (true/false/null).",
  "Fraud types: KYC_UPDATE, DIGITAL_ARREST, OTP_SHARED, PHISHING_LINK, REMOTE_ACCESS, JOB_TASK, INVESTMENT, WRONG_TRANSFER, LOTTERY, ELECTRICITY_BILL, SEXTORTION, OTHER.",
  "Only include facts the speaker actually stated. Use null for anything not stated. Never guess numbers. Never ask for or output OTP, PIN, CVV or passwords.",
].join(" ");

export async function POST(request: Request) {
  const key = process.env.LLM_API_KEY;
  if (!key) return Response.json({ available: false });

  try {
    const body = (await request.json()) as { transcript?: string };
    const transcript = String(body.transcript || "").slice(0, 4000);
    const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.LLM_MODEL || "gpt-4o-mini";
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: transcript },
        ],
      }),
    });
    if (!response.ok) return Response.json({ available: true, facts: null });
    const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return Response.json({ available: true, facts: null });
    const parsed = factsSchema.safeParse(JSON.parse(content));
    if (!parsed.success) return Response.json({ available: true, facts: null });
    return Response.json({ available: true, facts: parsed.data });
  } catch {
    return Response.json({ available: true, facts: null });
  }
}
