/**
 * Smoke tests for the app-wide constants registry. These catch regressions
 * when someone accidentally breaks a canonical URL or empties a list.
 */
import { describe, it, expect } from "vitest"
import {
  ACCEPTED_PHOTO_IDS,
  ECI_LINKS,
  FORM_6_DOCUMENTS,
  VOTER_HELPLINE,
  VOTER_RIGHTS,
  VOTING_AGE,
  VOTING_STEPS,
} from "@/lib/constants"

describe("ECI_LINKS", () => {
  it("points every link at an ECI-owned HTTPS URL", () => {
    for (const url of Object.values(ECI_LINKS)) {
      expect(url).toMatch(/^https:\/\//)
      expect(url).toMatch(/eci\.gov\.in/)
    }
  })
})

describe("voter constants", () => {
  it("uses the legal voting age of 18", () => {
    expect(VOTING_AGE).toBe(18)
  })

  it("uses the canonical voter helpline", () => {
    expect(VOTER_HELPLINE).toBe("1950")
  })

  it("lists at least the EPIC and a reasonable spread of alternate IDs", () => {
    expect(ACCEPTED_PHOTO_IDS.length).toBeGreaterThanOrEqual(10)
    expect(ACCEPTED_PHOTO_IDS.some((id) => /EPIC/i.test(id))).toBe(true)
    expect(ACCEPTED_PHOTO_IDS.some((id) => /Aadhaar/i.test(id))).toBe(true)
  })

  it("covers the complete Form 6 document checklist", () => {
    expect(FORM_6_DOCUMENTS.length).toBeGreaterThanOrEqual(3)
    expect(FORM_6_DOCUMENTS.join(" ").toLowerCase()).toContain("address")
  })

  it("has at least 6 voting-day steps with both title and body", () => {
    expect(VOTING_STEPS.length).toBeGreaterThanOrEqual(6)
    for (const step of VOTING_STEPS) {
      expect(step.title.length).toBeGreaterThan(0)
      expect(step.body.length).toBeGreaterThan(10)
    }
  })

  it("lists non-empty voter-rights bullets", () => {
    expect(VOTER_RIGHTS.length).toBeGreaterThanOrEqual(3)
    for (const r of VOTER_RIGHTS) {
      expect(r.length).toBeGreaterThan(10)
    }
  })
})
