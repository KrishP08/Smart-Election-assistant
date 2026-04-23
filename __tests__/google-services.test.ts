import { describe, it, expect } from "vitest"
import {
  GOOGLE_SERVICES,
  GOOGLE_TRANSLATE_LANGUAGES,
  VOTER_EDUCATION_VIDEOS,
  buildMapsEmbedUrl,
  buildYouTubeEmbedUrl,
  isSupportedTranslateLanguage,
  isValidYouTubeId,
} from "@/lib/google-services"

describe("GOOGLE_SERVICES registry", () => {
  it("lists at least five distinct Google services", () => {
    expect(GOOGLE_SERVICES.length).toBeGreaterThanOrEqual(5)
    const ids = new Set(GOOGLE_SERVICES.map((s) => s.id))
    expect(ids.size).toBe(GOOGLE_SERVICES.length)
  })

  it("every service has a non-empty name, description, and docs URL", () => {
    for (const service of GOOGLE_SERVICES) {
      expect(service.name.length).toBeGreaterThan(0)
      expect(service.description.length).toBeGreaterThan(0)
      expect(service.docsUrl).toMatch(/^https?:\/\//)
    }
  })

  it("registers Gemini and Google Search grounding as separate services", () => {
    const ids = GOOGLE_SERVICES.map((s) => s.id)
    expect(ids).toContain("gemini")
    expect(ids).toContain("google-search-grounding")
  })
})

describe("buildMapsEmbedUrl", () => {
  it("produces a Google Maps URL with an encoded query", () => {
    const url = buildMapsEmbedUrl("Indiranagar, Bengaluru")
    const parsed = new URL(url)
    expect(parsed.host).toBe("www.google.com")
    expect(parsed.pathname).toBe("/maps")
    expect(parsed.searchParams.get("q")).toBe("Indiranagar, Bengaluru")
    expect(parsed.searchParams.get("output")).toBe("embed")
  })

  it("trims and clamps the query to prevent unbounded input", () => {
    const big = "a".repeat(500)
    const parsed = new URL(buildMapsEmbedUrl(big))
    expect((parsed.searchParams.get("q") ?? "").length).toBeLessThanOrEqual(200)
  })

  it("throws on empty input to surface bugs early", () => {
    expect(() => buildMapsEmbedUrl("")).toThrow()
    expect(() => buildMapsEmbedUrl("    ")).toThrow()
  })
})

describe("buildYouTubeEmbedUrl", () => {
  it("uses the privacy-enhanced nocookie host", () => {
    expect(buildYouTubeEmbedUrl("dQw4w9WgXcQ")).toContain("youtube-nocookie.com/embed/dQw4w9WgXcQ")
  })

  it("rejects malformed video ids", () => {
    expect(() => buildYouTubeEmbedUrl("short")).toThrow()
    expect(() => buildYouTubeEmbedUrl("has spaces!!")).toThrow()
    expect(() => buildYouTubeEmbedUrl("")).toThrow()
  })

  it("isValidYouTubeId matches the 11-character id format", () => {
    expect(isValidYouTubeId("abcdefghijk")).toBe(true)
    expect(isValidYouTubeId("abcdefghij-")).toBe(true)
    expect(isValidYouTubeId("abcdefghij_")).toBe(true)
    expect(isValidYouTubeId("abc")).toBe(false)
    expect(isValidYouTubeId("abcdefghijkl")).toBe(false)
  })
})

describe("VOTER_EDUCATION_VIDEOS", () => {
  it("every curated video has a valid id", () => {
    for (const v of VOTER_EDUCATION_VIDEOS) {
      expect(isValidYouTubeId(v.id)).toBe(true)
      expect(v.title.length).toBeGreaterThan(0)
      expect(v.description.length).toBeGreaterThan(0)
    }
  })
})

describe("GOOGLE_TRANSLATE_LANGUAGES", () => {
  it("always includes English as the base language", () => {
    expect(GOOGLE_TRANSLATE_LANGUAGES.find((l) => l.code === "en")).toBeDefined()
  })

  it("isSupportedTranslateLanguage recognises every registered code", () => {
    for (const lang of GOOGLE_TRANSLATE_LANGUAGES) {
      expect(isSupportedTranslateLanguage(lang.code)).toBe(true)
    }
    expect(isSupportedTranslateLanguage("zz")).toBe(false)
  })
})
