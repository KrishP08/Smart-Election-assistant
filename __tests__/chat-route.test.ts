/**
 * Integration tests for the /api/chat Route Handler.
 * We stub global.fetch so the real Gemini endpoint is never hit.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest"
import { POST } from "@/app/api/chat/route"

const ORIGINAL_KEY = process.env.GEMINI_API_KEY

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

describe("/api/chat POST", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key"
  })

  afterEach(() => {
    process.env.GEMINI_API_KEY = ORIGINAL_KEY
    vi.unstubAllGlobals()
  })

  it("returns 500 when GEMINI_API_KEY is not set", async () => {
    process.env.GEMINI_API_KEY = ""
    const res = await POST(makeRequest({ messages: [{ role: "user", content: "hi" }] }))
    expect(res.status).toBe(500)
  })

  it("returns 400 when no messages are provided", async () => {
    const res = await POST(makeRequest({ messages: [] }))
    expect(res.status).toBe(400)
  })

  it("returns a reply when Gemini responds successfully", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              candidates: [
                { content: { parts: [{ text: "Form 6 is used to register as a new voter." }] } },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
      ),
    )
    const res = await POST(makeRequest({ messages: [{ role: "user", content: "What is Form 6?" }] }))
    expect(res.status).toBe(200)
    const json = (await res.json()) as { reply: string }
    expect(json.reply).toContain("Form 6")
  })

  it("returns 502 when Gemini itself errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("boom", { status: 500 })),
    )
    const res = await POST(makeRequest({ messages: [{ role: "user", content: "hi" }] }))
    expect(res.status).toBe(502)
  })

  it("returns 500 when the request body is malformed JSON", async () => {
    const req = new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{{not json",
    })
    const res = await POST(req)
    expect(res.status).toBe(500)
  })
})
