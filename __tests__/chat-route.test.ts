/**
 * Integration tests for the /api/chat Route Handler.
 *
 * We mock `@google/generative-ai` (the OFFICIAL Google SDK) so no network calls
 * leave the test process. This lets us exercise payload validation, rate
 * limiting, PII redaction, and error mapping without hitting Gemini.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"

// Hoisted mocks — vitest lifts `vi.mock` above the imports automatically.
const generateContentMock = vi.fn()
const getGenerativeModelMock = vi.fn(() => ({ generateContent: generateContentMock }))

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: getGenerativeModelMock,
  })),
}))

import { POST } from "@/app/api/chat/route"
import { __resetRateLimit } from "@/lib/security"

const ORIGINAL_KEY = process.env.GEMINI_API_KEY

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  })
}

/** Build a fake Gemini `GenerateContentResult` with a text reply + optional sources. */
function geminiResult(
  text: string,
  sources: Array<{ url: string; title: string }> = [],
) {
  return {
    response: {
      text: () => text,
      candidates: [
        {
          groundingMetadata: {
            groundingChunks: sources.map((s) => ({
              web: { uri: s.url, title: s.title },
            })),
          },
        },
      ],
    },
  }
}

describe("/api/chat POST", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key"
    generateContentMock.mockReset()
    getGenerativeModelMock.mockClear()
    __resetRateLimit()
  })

  afterEach(() => {
    process.env.GEMINI_API_KEY = ORIGINAL_KEY
  })

  it("returns 500 when GEMINI_API_KEY is not set", async () => {
    process.env.GEMINI_API_KEY = ""
    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.1" },
      ),
    )
    expect(res.status).toBe(500)
  })

  it("returns 400 when the payload is an empty messages array", async () => {
    const res = await POST(
      makeRequest({ messages: [] }, { "x-forwarded-for": "10.0.0.2" }),
    )
    expect(res.status).toBe(400)
  })

  it("returns 400 on malformed JSON", async () => {
    const res = await POST(makeRequest("{not json", { "x-forwarded-for": "10.0.0.3" }))
    expect(res.status).toBe(400)
  })

  it("returns 400 when role is unknown", async () => {
    const res = await POST(
      makeRequest(
        { messages: [{ role: "system", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.4" },
      ),
    )
    expect(res.status).toBe(400)
  })

  it("returns the reply and cites sources from google_search grounding", async () => {
    generateContentMock.mockResolvedValue(
      geminiResult("You can register using Form 6 on voters.eci.gov.in.", [
        { url: "https://voters.eci.gov.in", title: "ECI Voter Services Portal" },
        { url: "https://eci.gov.in/form-6", title: "Form 6" },
      ]),
    )

    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "How do I register as a voter?" }] },
        { "x-forwarded-for": "10.0.0.5" },
      ),
    )
    expect(res.status).toBe(200)

    const body = (await res.json()) as {
      reply: string
      sources: Array<{ url: string; title: string }>
    }
    expect(body.reply).toContain("Form 6")
    expect(body.sources).toHaveLength(2)
    expect(body.sources[0].url).toContain("voters.eci.gov.in")

    // Verify the model was configured with the google_search grounding tool.
    const modelArgs = getGenerativeModelMock.mock.calls[0]?.[0] as {
      tools: Array<Record<string, unknown>>
    }
    expect(modelArgs.tools[0]).toHaveProperty("google_search")
  })

  it("returns 502 when the model returns an empty reply", async () => {
    generateContentMock.mockResolvedValue(geminiResult("   "))
    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.6" },
      ),
    )
    expect(res.status).toBe(502)
  })

  it("maps upstream quota/429 errors to a 429 response", async () => {
    generateContentMock.mockRejectedValue(new Error("Quota exceeded: rate limit"))
    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.7" },
      ),
    )
    expect(res.status).toBe(429)
  })

  it("maps upstream auth failures to 502 with a misconfiguration hint", async () => {
    generateContentMock.mockRejectedValue(new Error("API key invalid (401)"))
    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.8" },
      ),
    )
    expect(res.status).toBe(502)
    const body = (await res.json()) as { error: string }
    expect(body.error.toLowerCase()).toContain("misconfigured")
  })

  it("maps safety-blocked errors to a 400", async () => {
    generateContentMock.mockRejectedValue(new Error("Response blocked by safety filter"))
    const res = await POST(
      makeRequest(
        { messages: [{ role: "user", content: "hi" }] },
        { "x-forwarded-for": "10.0.0.9" },
      ),
    )
    expect(res.status).toBe(400)
  })

  it("enforces the per-IP rate limit", async () => {
    generateContentMock.mockResolvedValue(geminiResult("ok"))
    const ip = { "x-forwarded-for": "10.0.0.99" }

    let saw429 = false
    for (let i = 0; i < 12; i++) {
      const res = await POST(
        makeRequest({ messages: [{ role: "user", content: `q${i}` }] }, ip),
      )
      if (res.status === 429) {
        saw429 = true
        break
      }
    }
    expect(saw429).toBe(true)
  })

  it("redacts Aadhaar numbers before sending them to the model", async () => {
    generateContentMock.mockResolvedValue(geminiResult("ok"))
    await POST(
      makeRequest(
        { messages: [{ role: "user", content: "My Aadhaar is 1234 5678 9012" }] },
        { "x-forwarded-for": "10.0.0.100" },
      ),
    )
    const callArgs = generateContentMock.mock.calls[0]?.[0] as {
      contents: Array<{ parts: Array<{ text: string }> }>
    }
    const sentText = callArgs.contents
      .flatMap((c) => c.parts)
      .map((p) => p.text)
      .join(" ")
    expect(sentText).toContain("[REDACTED_AADHAAR]")
    expect(sentText).not.toContain("1234 5678 9012")
  })

  it("converts the assistant role to Gemini's 'model' role", async () => {
    generateContentMock.mockResolvedValue(geminiResult("hi"))
    await POST(
      makeRequest(
        {
          messages: [
            { role: "user", content: "hello" },
            { role: "assistant", content: "hi there" },
            { role: "user", content: "thanks" },
          ],
        },
        { "x-forwarded-for": "10.0.0.101" },
      ),
    )
    const callArgs = generateContentMock.mock.calls[0]?.[0] as {
      contents: Array<{ role: string }>
    }
    expect(callArgs.contents.map((c) => c.role)).toEqual(["user", "model", "user"])
  })
})
