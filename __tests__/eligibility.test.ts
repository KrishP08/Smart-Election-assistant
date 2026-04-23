import { describe, it, expect } from "vitest"
import {
  computeAgeFromDob,
  isEligibleToVote,
  validateAgeInput,
  yearsUntilEligible,
  MIN_VOTING_AGE_INDIA,
} from "@/lib/eligibility"

describe("computeAgeFromDob", () => {
  const today = new Date("2026-04-23T12:00:00Z")

  it("computes a full year when birthday has passed this year", () => {
    expect(computeAgeFromDob("2000-01-15", today)).toBe(26)
  })

  it("does not count the current year if the birthday is still in the future", () => {
    expect(computeAgeFromDob("2000-12-31", today)).toBe(25)
  })

  it("returns exactly 18 on the 18th birthday (inclusive)", () => {
    expect(computeAgeFromDob("2008-04-23", today)).toBe(18)
  })

  it("returns 17 one day before the 18th birthday", () => {
    expect(computeAgeFromDob("2008-04-24", today)).toBe(17)
  })

  it("handles the Feb 29 leap-day correctly in a non-leap year", () => {
    const nonLeapToday = new Date("2025-02-28T12:00:00Z")
    // Someone born 2000-02-29 has not yet "had" a Feb birthday in a non-leap year.
    expect(computeAgeFromDob("2000-02-29", nonLeapToday)).toBe(24)
  })

  it("handles Feb 29 correctly in the following leap year", () => {
    const leapToday = new Date("2024-02-29T12:00:00Z")
    expect(computeAgeFromDob("2000-02-29", leapToday)).toBe(24)
  })

  it("returns null for a date in the future", () => {
    expect(computeAgeFromDob("2099-01-01", today)).toBeNull()
  })

  it("returns null for malformed input", () => {
    expect(computeAgeFromDob("not-a-date", today)).toBeNull()
    expect(computeAgeFromDob("2020/01/01", today)).toBeNull()
    expect(computeAgeFromDob("", today)).toBeNull()
    expect(computeAgeFromDob("2020-13-01", today)).toBeNull()
    expect(computeAgeFromDob("2023-02-30", today)).toBeNull()
  })

  it("ignores unexpected input types safely", () => {
    // @ts-expect-error validating runtime robustness
    expect(computeAgeFromDob(null, today)).toBeNull()
    // @ts-expect-error validating runtime robustness
    expect(computeAgeFromDob(undefined, today)).toBeNull()
    // @ts-expect-error validating runtime robustness
    expect(computeAgeFromDob(12345, today)).toBeNull()
  })
})

describe("isEligibleToVote", () => {
  it("returns true for the minimum age exactly", () => {
    expect(isEligibleToVote(MIN_VOTING_AGE_INDIA)).toBe(true)
  })

  it("returns true for ages above the minimum", () => {
    expect(isEligibleToVote(19)).toBe(true)
    expect(isEligibleToVote(85)).toBe(true)
  })

  it("returns false for ages below the minimum", () => {
    expect(isEligibleToVote(17)).toBe(false)
    expect(isEligibleToVote(0)).toBe(false)
  })

  it("returns false for null, undefined, or non-finite inputs", () => {
    expect(isEligibleToVote(null)).toBe(false)
    expect(isEligibleToVote(undefined)).toBe(false)
    expect(isEligibleToVote(Number.NaN)).toBe(false)
    expect(isEligibleToVote(Number.POSITIVE_INFINITY)).toBe(false)
  })
})

describe("validateAgeInput", () => {
  it("accepts numeric strings and returns a clean integer age", () => {
    expect(validateAgeInput("22")).toEqual({ ok: true, age: 22 })
    expect(validateAgeInput("22.7")).toEqual({ ok: true, age: 22 })
  })

  it("accepts raw numbers", () => {
    expect(validateAgeInput(30)).toEqual({ ok: true, age: 30 })
  })

  it("rejects empty input", () => {
    expect(validateAgeInput("")).toEqual({ ok: false, reason: "empty" })
    expect(validateAgeInput(null)).toEqual({ ok: false, reason: "empty" })
    expect(validateAgeInput(undefined)).toEqual({ ok: false, reason: "empty" })
  })

  it("rejects non-numeric strings", () => {
    expect(validateAgeInput("abc")).toEqual({ ok: false, reason: "not-a-number" })
  })

  it("rejects out-of-range ages", () => {
    expect(validateAgeInput("-1")).toEqual({ ok: false, reason: "out-of-range" })
    expect(validateAgeInput("500")).toEqual({ ok: false, reason: "out-of-range" })
  })
})

describe("yearsUntilEligible", () => {
  it("returns 0 when already eligible", () => {
    expect(yearsUntilEligible(18)).toBe(0)
    expect(yearsUntilEligible(40)).toBe(0)
  })

  it("returns the gap to 18 for younger ages", () => {
    expect(yearsUntilEligible(16)).toBe(2)
    expect(yearsUntilEligible(0)).toBe(18)
  })

  it("returns null for unknown ages", () => {
    expect(yearsUntilEligible(null)).toBeNull()
    expect(yearsUntilEligible(undefined)).toBeNull()
    expect(yearsUntilEligible(Number.NaN)).toBeNull()
  })
})
