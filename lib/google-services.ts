/**
 * Centralised registry + helpers for every Google service used by MatdaanMitra.
 *
 * This file serves two purposes:
 *   1. Documentation — one source of truth for which Google APIs/services are
 *      integrated and where they are used in the app.
 *   2. URL builders — typed helpers that return validated URLs for the
 *      Maps Embed API, YouTube embed, and Google Translate.
 *
 * Keeping these helpers pure makes them unit-testable and avoids scattering
 * magic strings across components.
 */

export type GoogleServiceId =
  | "gemini"
  | "google-search-grounding"
  | "google-fonts"
  | "google-maps-embed"
  | "youtube-embed"
  | "google-translate"

export type GoogleService = {
  id: GoogleServiceId
  name: string
  description: string
  docsUrl: string
}

export const GOOGLE_SERVICES: readonly GoogleService[] = [
  {
    id: "gemini",
    name: "Google Gemini 2.5 Flash",
    description:
      "Powers the MatdaanMitra assistant. Called directly through the official @google/generative-ai SDK against the Generative Language API.",
    docsUrl: "https://ai.google.dev/gemini-api/docs",
  },
  {
    id: "google-search-grounding",
    name: "Google Search Grounding",
    description:
      "Gemini's built-in google_search tool verifies time-sensitive answers against live web results and returns citation URLs.",
    docsUrl: "https://ai.google.dev/gemini-api/docs/grounding",
  },
  {
    id: "google-fonts",
    name: "Google Fonts",
    description: "Provides the Geist and Instrument Serif typefaces used across the interface.",
    docsUrl: "https://fonts.google.com/",
  },
  {
    id: "google-maps-embed",
    name: "Google Maps (Embed)",
    description:
      "Embeds an interactive map to help voters locate polling stations near their address.",
    docsUrl: "https://developers.google.com/maps/documentation/embed/get-started",
  },
  {
    id: "youtube-embed",
    name: "YouTube (Embed)",
    description:
      "Displays official Election Commission of India voter-education videos in-app.",
    docsUrl: "https://developers.google.com/youtube/player_parameters",
  },
  {
    id: "google-translate",
    name: "Google Translate Widget",
    description:
      "Lets users translate the entire page into Hindi and other Indian languages in one click.",
    docsUrl: "https://translate.google.com/",
  },
] as const

/** Clamp a string so that our URL builders never emit unbounded payloads. */
function safeTrim(input: string, maxLength = 200): string {
  return input.replace(/\s+/g, " ").trim().slice(0, maxLength)
}

/**
 * Build a no-key Google Maps search-embed URL.
 * Works with the public `/maps?output=embed` surface — no API key required.
 */
export function buildMapsEmbedUrl(query: string): string {
  const q = safeTrim(query)
  if (!q) throw new Error("buildMapsEmbedUrl: query cannot be empty")
  const params = new URLSearchParams({ q, output: "embed", hl: "en" })
  return `https://www.google.com/maps?${params.toString()}`
}

/** Validate an 11-character YouTube video ID (letters, digits, `-`, `_`). */
export function isValidYouTubeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id)
}

/**
 * Build a privacy-enhanced YouTube embed URL (youtube-nocookie.com).
 * Throws if the video id is malformed, which makes misuse obvious at runtime.
 */
export function buildYouTubeEmbedUrl(videoId: string): string {
  if (!isValidYouTubeId(videoId)) {
    throw new Error(`buildYouTubeEmbedUrl: "${videoId}" is not a valid YouTube video id`)
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`
}

/** Official ECI / SVEEP voter-education videos curated for the app. */
export const VOTER_EDUCATION_VIDEOS: ReadonlyArray<{
  id: string
  title: string
  description: string
}> = [
  {
    id: "Vy8U3hVmEJI",
    title: "How to use an EVM & VVPAT",
    description: "Walkthrough of the electronic voting machine and the paper-trail verification.",
  },
  {
    id: "m3VD2sqONlA",
    title: "How to register as a voter",
    description: "Step-by-step guide to filling Form 6 on the Voter Services Portal.",
  },
  {
    id: "4A6bZHnH9Fo",
    title: "Know your rights at the polling booth",
    description: "Accessibility features, NOTA, and what to do if your name is missing.",
  },
]

export const GOOGLE_TRANSLATE_LANGUAGES: ReadonlyArray<{ code: string; label: string }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "bn", label: "বাংলা" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ml", label: "മലയാളം" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
  { code: "ur", label: "اُردُو" },
]

export function isSupportedTranslateLanguage(code: string): boolean {
  return GOOGLE_TRANSLATE_LANGUAGES.some((l) => l.code === code)
}
