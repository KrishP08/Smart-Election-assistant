import { describe, it, expect, beforeEach } from "vitest"
import {
  ChatPayloadSchema,
  MessageSchema,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  __resetRateLimit,
  checkRateLimit,
  getClientIp,
  redactPII,
} from "@/lib/security"

describe("MessageSchema / ChatPayloadSchema", () => {
  it("accepts a well-formed payload", () => {
    const ok = ChatPayloadSchema.safeParse({
      messages: [
        { role: "user", content: "How do I register?" },
        { role: "assistant", content: "You can register on voters.eci.gov.in." },
      ],
    })
    expect(ok.success).toBe(true)
  })

  it("rejects unknown roles", () => {
    const r = MessageSchema.safeParse({ role: "system", content: "hi" })
    expect(r.success).toBe(false)
  })

  it("rejects empty content", () => {
    const r = MessageSchema.safeParse({ role: "user", content: "" })
    expect(r.success).toBe(false)
  })

  it("rejects oversized content", () => {
    const r = MessageSchema.safeParse({ role: "user", content: "x".repeat(4001) })
    expect(r.success).toBe(false)
  })

  it("rejects empty message arrays and overlong threads", () => {
    expect(ChatPayloadSchema.safeParse({ messages: [] }).success).toBe(false)
    const many = Array.from({ length: 21 }, () => ({ role: "user" as const, content: "hi" }))
    expect(ChatPayloadSchema.safeParse({ messages: many }).success).toBe(false)
  })

  it("rejects non-object payloads", () => {
    expect(ChatPayloadSchema.safeParse(null).success).toBe(false)
    expect(ChatPayloadSchema.safeParse("oops").success).toBe(false)
    expect(ChatPayloadSchema.safeParse({ messages: "nope" }).success).toBe(false)
  })
})

describe("checkRateLimit", () => {
  beforeEach(() => __resetRateLimit())

  it("allows up to RATE_LIMIT_MAX_REQUESTS within the window", () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      const r = checkRateLimit("1.2.3.4", 1_000)
      expect(r.ok).toBe(true)
    }
  })

  it("blocks the (N+1)th request and returns a Retry-After", () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) checkRateLimit("1.2.3.4", 1_000)
    const blocked = checkRateLimit("1.2.3.4", 1_000)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) {
      expect(blocked.retryAfterSeconds).toBeGreaterThan(0)
      expect(blocked.retryAfterSeconds).toBeLessThanOrEqual(RATE_LIMIT_WINDOW_MS / 1000)
    }
  })

  it("resets the bucket once the window has elapsed", () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) checkRateLimit("9.9.9.9", 0)
    const blocked = checkRateLimit("9.9.9.9", 0)
    expect(blocked.ok).toBe(false)
    const afterReset = checkRateLimit("9.9.9.9", RATE_LIMIT_WINDOW_MS + 1)
    expect(afterReset.ok).toBe(true)
  })

  it("tracks IPs independently", () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) checkRateLimit("a", 0)
    expect(checkRateLimit("a", 0).ok).toBe(false)
    expect(checkRateLimit("b", 0).ok).toBe(true)
  })
})

describe("getClientIp", () => {
  it("prefers the first entry in x-forwarded-for", () => {
    const h = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1, 172.16.0.2" })
    expect(getClientIp(h)).toBe("203.0.113.9")
  })

  it("falls back to x-real-ip", () => {
    const h = new Headers({ "x-real-ip": "198.51.100.7" })
    expect(getClientIp(h)).toBe("198.51.100.7")
  })

  it("returns 'unknown' when no header is present", () => {
    expect(getClientIp(new Headers())).toBe("unknown")
  })

  it("does not crash on a malformed x-forwarded-for", () => {
    const h = new Headers({ "x-forwarded-for": "  ,  ," })
    // first token is empty after trimming, so we fall through to 'unknown'
    expect(getClientIp(h)).toBe("unknown")
  })
})

describe("redactPII", () => {
  it("redacts 12-digit Aadhaar numbers with or without separators", () => {
    expect(redactPII("My Aadhaar is 1234 5678 9012")).toContain("[REDACTED_AADHAAR]")
    expect(redactPII("Aadhaar: 1234-5678-9012")).toContain("[REDACTED_AADHAAR]")
    expect(redactPII("ID 123456789012 please")).toContain("[REDACTED_AADHAAR]")
  })

  it("redacts OTPs in common phrasings", () => {
    expect(redactPII("My OTP is 123456").toLowerCase()).toContain("[redacted_otp]")
    expect(
      redactPII("one-time password: 4821").toLowerCase(),
    ).toContain("[redacted_otp]")
  })

  it("redacts bare 10+ digit runs not already caught", () => {
    expect(redactPII("Phone 9876543210")).toContain("[REDACTED_NUMBER]")
  })

  it("leaves short numbers alone (e.g. pin codes, ages)", () => {
    expect(redactPII("I'm 21 and my PIN is 560001")).toBe("I'm 21 and my PIN is 560001")
  })

  it("handles empty input", () => {
    expect(redactPII("")).toBe("")
  })
})
