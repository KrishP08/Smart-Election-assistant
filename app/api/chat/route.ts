/**
 * Chat route — Gemini 2.5 Flash via the OFFICIAL Google SDK
 * (`@google/generative-ai`) with Google Search grounding.
 *
 * Google services in play:
 *   - Google Generative Language API (Gemini 2.5 Flash)
 *   - Google Search grounding tool (tool name MUST be `google_search`)
 *
 * Security posture:
 *   - Zod payload validation
 *   - Per-IP in-memory rate limit (see lib/security.ts)
 *   - Message count + length caps to bound token cost
 *   - PII redaction for Aadhaar / OTP / long digit runs before model call
 *   - Generic error responses — stack traces / env details never reach the client
 */

import { GoogleGenerativeAI } from "@google/generative-ai"

import {
  ChatPayloadSchema,
  checkRateLimit,
  getClientIp,
  redactPII,
} from "@/lib/security"

// Google SDK requires the Node runtime (streams + crypto). Edge is unsupported.
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MODEL_NAME = "gemini-2.5-flash"

const SYSTEM_PROMPT = `You are MatdaanMitra, a friendly, non-partisan AI assistant that helps Indian citizens understand the election process run by the Election Commission of India (ECI).

Scope:
- Voter eligibility (age 18+, Indian citizenship, ordinary residence)
- Voter registration: Form 6 and the Voter Services Portal (voters.eci.gov.in)
- Accepted photo IDs at the polling booth (EPIC + 12 alternates such as Aadhaar, PAN, Passport, Driving Licence, MGNREGA card)
- Voting day: how to find your polling booth, VVPAT, NOTA, accessibility for PwD voters
- Helpline 1950 and official ECI resources

Rules:
- Be concise. Prefer numbered steps for procedural answers.
- Never express a political opinion, endorse any party/candidate, or predict results.
- If asked about candidates, manifestos, or campaign content, redirect to the ECI Suvidha / Know Your Candidate portal.
- If you are unsure, say so and direct the user to voters.eci.gov.in or the 1950 helpline.
- Always finish registration-related answers with the canonical link: https://voters.eci.gov.in
- Use the google_search tool to verify current rules, dates, or portal URLs when the answer could be time-sensitive.

Output:
- Plain text, short paragraphs, numbered lists where helpful.
- Do not use markdown headings (#, ##). Bold with **asterisks** sparingly.
- Never echo back redacted tokens like [REDACTED_AADHAAR]; instead, tell the user you don't need their ID number to help.`

/** Singleton Gemini client bound to the server-side API key. */
function getGenerativeModel() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  const genAI = new GoogleGenerativeAI(apiKey)
  return genAI.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction: SYSTEM_PROMPT,
    // Provider-side Google Search grounding — the tool name MUST be `google_search`.
    // The official SDK accepts a typed variant of this struct.
    tools: [{ google_search: {} }] as unknown as Parameters<
      GoogleGenerativeAI["getGenerativeModel"]
    >[0]["tools"],
  })
}

/** Uniform JSON response helper. */
function json(body: unknown, status: number, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extra },
  })
}

/** Shape returned by the google_search grounding metadata. */
type GroundingChunk = {
  web?: { uri?: string; title?: string }
}

function extractSources(response: unknown): Array<{ url: string; title: string }> {
  const r = response as {
    candidates?: Array<{
      groundingMetadata?: { groundingChunks?: GroundingChunk[] }
    }>
  }
  const chunks = r.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []
  const seen = new Set<string>()
  const sources: Array<{ url: string; title: string }> = []
  for (const chunk of chunks) {
    const uri = chunk.web?.uri
    if (!uri || seen.has(uri)) continue
    seen.add(uri)
    sources.push({ url: uri, title: chunk.web?.title || uri })
  }
  return sources
}

export async function POST(req: Request) {
  // 1. Config check — server-only, generic message to the client.
  const model = getGenerativeModel()
  if (!model) {
    return json({ error: "The assistant is not configured on the server." }, 500)
  }

  // 2. Rate limit — cheap, runs before we parse or call the model.
  const ip = getClientIp(req.headers)
  const limit = checkRateLimit(ip)
  if (!limit.ok) {
    return json(
      {
        error:
          "The assistant is receiving too many requests. Please wait a minute and try again.",
      },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) },
    )
  }

  // 3. Parse + validate.
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return json({ error: "Invalid JSON body." }, 400)
  }
  const parsed = ChatPayloadSchema.safeParse(raw)
  if (!parsed.success) {
    return json({ error: "Invalid request payload." }, 400)
  }

  // 4. PII redaction + format conversion for the Google SDK.
  //    Google uses role="model" (not "assistant") and parts: [{ text }].
  const contents = parsed.data.messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: redactPII(m.content) }],
  }))

  // 5. Call Gemini.
  try {
    const result = await model.generateContent({ contents })
    const reply = result.response.text().trim()
    if (!reply) {
      return json(
        {
          error:
            "The assistant didn't produce a reply. Please try rephrasing your question.",
        },
        502,
      )
    }
    const sources = extractSources(result.response)
    return json({ reply, sources }, 200)
  } catch (err) {
    // Map common upstream failures to actionable messages without leaking internals.
    const message = err instanceof Error ? err.message : ""
    console.error("[v0] chat route error:", message.slice(0, 500))

    if (/quota|rate[-_ ]?limit|429/i.test(message)) {
      return json(
        {
          error:
            "The assistant is receiving too many requests. Please wait a minute and try again.",
        },
        429,
      )
    }
    if (/api[-_ ]?key|unauthorized|permission|401|403/i.test(message)) {
      return json(
        { error: "The assistant is misconfigured on the server. Please contact support." },
        502,
      )
    }
    if (/safety|blocked/i.test(message)) {
      return json(
        { error: "That request was blocked by safety filters. Please rephrase and try again." },
        400,
      )
    }
    return json(
      { error: "The assistant is temporarily unavailable. Please try again." },
      502,
    )
  }
}
