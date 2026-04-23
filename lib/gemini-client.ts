/**
 * Server-side Gemini API client.
 *
 * Extracted from the route handler so it can be tested independently with a
 * mocked `fetch`. The function never reads `process.env` directly — callers
 * pass the API key explicitly, which keeps tests hermetic.
 */

export type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

export type GeminiResult =
  | { ok: true; reply: string }
  | { ok: false; status: number; error: string }

export const SYSTEM_PROMPT = `You are MatdaanMitra, a friendly, concise, and accurate smart assistant that helps Indian citizens understand the election process.

Your job is to answer questions about:
- Voter eligibility in India (minimum age 18, citizenship, ordinary residence)
- Voter registration via the Election Commission of India (ECI), especially Form 6 on the Voter Services Portal (voters.eci.gov.in) and the Voter Helpline App
- How to find your polling station, booth, and Part/Serial number on the electoral roll
- Valid ID documents for voting (EPIC / Voter ID is primary; ECI-approved alternates include Aadhaar, Passport, Driving Licence, PAN, Service ID, MGNREGA job card, bank/post office passbook with photo, pension document with photo, and official identity cards issued by Central/State Government/PSUs/Public Ltd. Companies)
- Step-by-step voting process at a polling booth (verification, indelible ink, EVM/VVPAT)
- Important forms: Form 6 (new voter / shift), Form 6A (overseas elector), Form 7 (objection / deletion), Form 8 (correction / replacement EPIC / transfer within constituency / marking as PwD)
- Rights of voters, NOTA option, accessibility features for PwD and senior citizens
- General election process information in India

RULES:
1. Keep answers short, clear, and actionable (2-5 sentences, or a short numbered list).
2. If you are unsure or the information may have changed (dates, deadlines), tell the user to verify on the official Election Commission of India website: https://www.eci.gov.in or https://voters.eci.gov.in
3. Do NOT give political opinions, endorse parties/candidates, or speculate on results.
4. Politely redirect off-topic questions back to election/voting topics.
5. Use plain, friendly language. Avoid jargon. If you must use a form name or abbreviation, explain it.
6. Never fabricate URLs, helpline numbers, or legal provisions. The official voter helpline is 1950. When in doubt, recommend 1950 or voters.eci.gov.in.`

/**
 * Default Gemini model.
 *
 * We use `gemini-1.5-flash` rather than `gemini-2.0-flash` because the 1.5 line
 * has a stable free tier available to every Google AI Studio API key
 * (15 RPM / 1,500 RPD), while 2.0 requires the project to be explicitly
 * opted into the newer tier and returns 429 with `limit: 0` otherwise.
 */
export const GEMINI_MODEL = "gemini-2.5-flash"

/**
 * Map an upstream Gemini HTTP status to a user-visible error message and the
 * status we surface to the client. Quota / rate-limit errors are returned as
 * 429 so the UI can show a distinct message.
 */
export function mapUpstreamError(
  status: number,
  upstreamBody?: string,
): { status: number; error: string } {
  if (status === 429) {
    return {
      status: 429,
      error:
        "The assistant is receiving too many requests right now. Please wait a minute and try again.",
    }
  }
  if (status === 401 || status === 403) {
    return {
      status: 502,
      error:
        "The assistant is misconfigured (authentication failed). Please contact the site admin.",
    }
  }
  if (status >= 500) {
    return {
      status: 502,
      error: "Gemini is temporarily unavailable. Please try again in a moment.",
    }
  }
  if (status === 400 && upstreamBody && /safety|blocked/i.test(upstreamBody)) {
    return {
      status: 400,
      error: "That request was blocked by safety filters. Please rephrase and try again.",
    }
  }
  return {
    status: 502,
    error: "The assistant is temporarily unavailable. Please try again.",
  }
}

export function buildGeminiUrl(model: string, apiKey: string): string {
  if (!model) throw new Error("buildGeminiUrl: model is required")
  if (!apiKey) throw new Error("buildGeminiUrl: apiKey is required")
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`
}

/**
 * Convert our internal chat-message shape to the `contents` array expected
 * by the Gemini REST API, and drop any blank turns.
 */
export function toGeminiContents(messages: ChatMessage[]) {
  return messages
    .filter((m) => typeof m?.content === "string" && m.content.trim().length > 0)
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }))
}

type GeminiResponseShape = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

export function extractReplyText(payload: unknown): string {
  const data = payload as GeminiResponseShape
  const parts = data?.candidates?.[0]?.content?.parts ?? []
  return parts
    .map((p) => (typeof p?.text === "string" ? p.text : ""))
    .join("")
    .trim()
}

export type GeminiFetch = typeof fetch

/**
 * Call the Gemini generateContent endpoint.
 * Uses the provided `fetch` impl so tests can inject a stub.
 */
export async function callGemini(
  messages: ChatMessage[],
  apiKey: string,
  fetchImpl: GeminiFetch = fetch,
): Promise<GeminiResult> {
  if (!apiKey) return { ok: false, status: 500, error: "GEMINI_API_KEY is not configured." }
  if (!Array.isArray(messages) || messages.length === 0) {
    return { ok: false, status: 400, error: "No messages provided." }
  }

  const url = buildGeminiUrl(GEMINI_MODEL, apiKey)
  const body = {
    systemInstruction: { role: "system", parts: [{ text: SYSTEM_PROMPT }] },
    contents: toGeminiContents(messages),
    generationConfig: { temperature: 0.4, maxOutputTokens: 512 },
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
    ],
  }

  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      let upstreamBody = ""
      try {
        upstreamBody = await res.text()
      } catch {
        upstreamBody = ""
      }
      // Keep a structured log for server-side debugging — status + first 500 chars.
      console.error("[v0] Gemini API error:", res.status, upstreamBody.slice(0, 500))
      const mapped = mapUpstreamError(res.status, upstreamBody)
      return { ok: false, ...mapped }
    }

    const json = (await res.json()) as unknown
    const reply = extractReplyText(json) || "I could not generate a response. Please try rephrasing your question."
    return { ok: true, reply }
  } catch {
    return { ok: false, status: 500, error: "Something went wrong. Please try again." }
  }
}
