/**
 * Security primitives for the chat API.
 *
 * Extracted from the route handler so every piece can be unit-tested in
 * isolation (no network, no HTTP). The route composes these together.
 *
 * What's here:
 *   - `ChatPayloadSchema`       — zod schema that validates the request body
 *   - `checkRateLimit`          — per-IP in-memory sliding-window limiter
 *   - `getClientIp`             — extract the caller IP from request headers
 *   - `redactPII`               — strip Aadhaar / OTP / long digit strings
 *                                 before sending text to the model
 */

import { z } from "zod"

// ---------------------------------------------------------------------------
// Payload validation
// ---------------------------------------------------------------------------

/**
 * A single chat turn. `content` is capped to keep per-request token cost
 * bounded and to give a clear 400 instead of letting huge bodies reach the
 * provider.
 */
export const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
})

/** The payload our `/api/chat` POST accepts. */
export const ChatPayloadSchema = z.object({
  messages: z.array(MessageSchema).min(1).max(20),
})

export type ChatMessage = z.infer<typeof MessageSchema>
export type ChatPayload = z.infer<typeof ChatPayloadSchema>

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------

/** Sliding-window config. Tuned to Gemini 2.5 Flash free-tier (5 RPM). */
export const RATE_LIMIT_WINDOW_MS = 60_000
export const RATE_LIMIT_MAX_REQUESTS = 8

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export type RateLimitResult =
  | { ok: true; remaining: number; resetAt: number }
  | { ok: false; retryAfterSeconds: number; resetAt: number }

/**
 * In-memory per-IP limiter. Good enough for a single-region Node runtime;
 * for multi-region we would swap this for Upstash Redis without changing
 * the call sites.
 */
export function checkRateLimit(ip: string, now: number = Date.now()): RateLimitResult {
  const existing = buckets.get(ip)
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS
    buckets.set(ip, { count: 1, resetAt })
    return { ok: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt }
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      resetAt: existing.resetAt,
    }
  }
  existing.count += 1
  return {
    ok: true,
    remaining: RATE_LIMIT_MAX_REQUESTS - existing.count,
    resetAt: existing.resetAt,
  }
}

/** Exposed for tests — nukes all in-memory state so cases don't bleed. */
export function __resetRateLimit(): void {
  buckets.clear()
}

/**
 * Best-effort IP extraction. We never throw — unknown callers just share a
 * single "unknown" bucket, which is a safe default.
 */
export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")
  if (fwd) {
    const first = fwd.split(",")[0]?.trim()
    if (first) return first
  }
  const real = headers.get("x-real-ip")
  if (real && real.trim()) return real.trim()
  return "unknown"
}

// ---------------------------------------------------------------------------
// PII redaction
// ---------------------------------------------------------------------------

/**
 * Redact common Indian-PII patterns before sending user text to the model
 * or logging it. We intentionally over-redact — privacy > answer quality
 * for identifiers the model has no business seeing.
 *
 * Handled:
 *   - Aadhaar: 12 digits, optionally grouped as 4-4-4 with spaces or dashes
 *   - OTP context: `otp: 123456`, `one time password 9981`
 *   - Any bare digit run of 10+ characters (ration card, phone, PAN-plus-digits)
 *
 * Order matters — we redact Aadhaar first so its digits aren't later caught
 * by the generic long-number rule as a separate token.
 */
export function redactPII(input: string): string {
  if (!input) return input
  let out = input

  // Aadhaar: 4-4-4 grouping with optional space/dash separators
  out = out.replace(
    /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    "[REDACTED_AADHAAR]",
  )

  // OTP-context: "otp 1234", "otp: 123456", "one-time password 4821"
  out = out.replace(
    /\b(otp|one[-\s]?time[-\s]?password)\s*[:=-]?\s*\d{4,8}\b/gi,
    "$1 [REDACTED_OTP]",
  )

  // Catch-all: any standalone run of 10+ digits (e.g. 10-digit phone,
  // 17-digit EPIC serials) that wasn't already redacted above.
  out = out.replace(/\b\d{10,}\b/g, "[REDACTED_NUMBER]")

  return out
}
