export async function GET() {
  return Response.json({ ok: true, llm: Boolean(process.env.LLM_API_KEY) });
}
