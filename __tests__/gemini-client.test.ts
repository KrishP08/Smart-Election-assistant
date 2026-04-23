import { describe, it, expect, vi } from "vitest"
import {
  buildGeminiUrl,
  callGemini,
  extractReplyText,
  mapUpstreamError,
  toGeminiContents,
  GEMINI_MODEL,
} from "@/lib/gemini-client"

describe("buildGeminiUrl", () => {
  it("targets the v1beta generateContent endpoint for the configured model", () => {
    const url = buildGeminiUrl(GEMINI_MODEL, "test-key")
    expect(url).toContain("generativelanguage.googleapis.com/v1beta/models/")
    expect(url).toContain(`${GEMINI_MODEL}:generateContent`)
    expect(url).toContain("key=test-key")
  })

  it("encodes the model and api key to prevent URL injection", () => {
    const url = buildGeminiUrl("weird model", "a&b=c")
    expect(url).toContain("weird%20model")
    expect(url).toContain("a%26b%3Dc")
  })

  it("throws on empty model or key", () => {
    expect(() => buildGeminiUrl("", "k")).toThrow()
    expect(() => buildGeminiUrl("m", "")).toThrow()
  })
})

describe("toGeminiContents", () => {
  it("maps assistant -> model and user -> user", () => {
    const out = toGeminiContents([
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ])
    expect(out).toEqual([
      { role: "user", parts: [{ text: "hi" }] },
      { role: "model", parts: [{ text: "hello" }] },
    ])
  })

  it("filters out blank or missing messages", () => {
    const out = toGeminiContents([
      { role: "user", content: "" },
      { role: "user", content: "   " },
      // @ts-expect-error validating runtime robustness
      { role: "user" },
      { role: "user", content: "real" },
    ])
    expect(out).toHaveLength(1)
    expect(out[0].parts[0].text).toBe("real")
  })
})

describe("extractReplyText", () => {
  it("concatenates all text parts from the first candidate", () => {
    const payload = {
      candidates: [
        {
          content: {
            parts: [{ text: "Hello " }, { text: "world" }],
          },
        },
      ],
    }
    expect(extractReplyText(payload)).toBe("Hello world")
  })

  it("returns an empty string when the response is shaped unexpectedly", () => {
    expect(extractReplyText({})).toBe("")
    expect(extractReplyText(null)).toBe("")
    expect(extractReplyText({ candidates: [] })).toBe("")
  })
})

describe("mapUpstreamError", () => {
  it("returns 429 with a rate-limit hint for 429 upstream", () => {
    const m = mapUpstreamError(429)
    expect(m.status).toBe(429)
    expect(m.error.toLowerCase()).toContain("too many requests")
  })

  it("flags auth errors (401/403) as a misconfiguration", () => {
    expect(mapUpstreamError(401).error.toLowerCase()).toContain("misconfigured")
    expect(mapUpstreamError(403).error.toLowerCase()).toContain("misconfigured")
  })

  it("maps upstream 5xx to a 502 with a temporary-unavailable hint", () => {
    const m = mapUpstreamError(503)
    expect(m.status).toBe(502)
    expect(m.error.toLowerCase()).toContain("temporarily unavailable")
  })

  it("detects safety blocks from a 400 response body", () => {
    const m = mapUpstreamError(400, "request blocked by safety filters")
    expect(m.status).toBe(400)
    expect(m.error.toLowerCase()).toContain("safety filters")
  })

  it("defaults unknown statuses to a 502 fallback", () => {
    const m = mapUpstreamError(418)
    expect(m.status).toBe(502)
  })
})

describe("callGemini", () => {
  const validMessages = [{ role: "user" as const, content: "How do I register to vote?" }]

  it("refuses to call the API without a key", async () => {
    const fetchMock = vi.fn()
    const result = await callGemini(validMessages, "", fetchMock)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(500)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns a 400 error when the messages array is empty", async () => {
    const fetchMock = vi.fn()
    const result = await callGemini([], "key", fetchMock)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("returns a clean reply on a successful response", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: "You can register on voters.eci.gov.in." }] } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    )
    const result = await callGemini(validMessages, "key", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.reply).toContain("voters.eci.gov.in")
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it("sends a JSON body containing the system instruction", async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(init?.body as string)
      expect(body.systemInstruction.parts[0].text).toContain("MatdaanMitra")
      expect(body.contents).toHaveLength(1)
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: "ok" }] } }] }),
        { status: 200 },
      )
    })
    const result = await callGemini(validMessages, "k", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(true)
  })

  it("surfaces a 429 with a rate-limit message when Gemini returns 429", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("rate limited", { status: 429 }),
    )
    const result = await callGemini(validMessages, "k", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.status).toBe(429)
      expect(result.error.toLowerCase()).toContain("too many requests")
    }
  })

  it("surfaces a 502 when Gemini returns a 5xx", async () => {
    const fetchMock = vi.fn(async () =>
      new Response("internal", { status: 503 }),
    )
    const result = await callGemini(validMessages, "k", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(502)
  })

  it("returns a friendly fallback reply when Gemini yields no text", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ candidates: [] }), { status: 200 }),
    )
    const result = await callGemini(validMessages, "k", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.reply.length).toBeGreaterThan(0)
  })

  it("recovers gracefully when fetch itself throws", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("network down")
    })
    const result = await callGemini(validMessages, "k", fetchMock as unknown as typeof fetch)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(500)
  })
})
