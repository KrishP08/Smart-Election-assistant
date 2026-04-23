/**
 * Pure eligibility helpers for the Indian electoral process.
 *
 * Extracted into their own module so they can be unit-tested in
 * isolation from React components. These functions are deterministic
 * when `today` is provided, which makes the tests stable across time.
 */

export const MIN_VOTING_AGE_INDIA = 18
export const MAX_REASONABLE_AGE = 130

/**
 * Compute age in whole years from a YYYY-MM-DD date of birth.
 * Returns null if the input is empty, malformed, or in the future.
 *
 * Uses calendar-correct arithmetic: a person born on Feb 29 is
 * considered to "have a birthday" on Feb 28 in non-leap years.
 */
export function computeAgeFromDob(dob: string, today: Date = new Date()): number | null {
  if (!dob || typeof dob !== "string") return null

  // Enforce strict YYYY-MM-DD to avoid locale-specific surprises.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2]) // 1-12
  const day = Number(match[3]) // 1-31

  if (month < 1 || month > 12 || day < 1 || day > 31) return null

  const birth = new Date(Date.UTC(year, month - 1, day))
  // Reject invalid calendar dates (e.g. 2023-02-30 rolls over).
  if (
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day
  ) {
    return null
  }

  const now = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  if (birth.getTime() > now.getTime()) return null

  let age = now.getUTCFullYear() - birth.getUTCFullYear()
  const monthDiff = now.getUTCMonth() - birth.getUTCMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < birth.getUTCDate())) {
    age--
  }
  return age
}

/**
 * Validate a raw age input (string or number) and return a clean integer age,
 * or an error code describing why it was rejected.
 */
export type AgeValidation =
  | { ok: true; age: number }
  | { ok: false; reason: "empty" | "not-a-number" | "out-of-range" }

export function validateAgeInput(raw: string | number | null | undefined): AgeValidation {
  if (raw === null || raw === undefined || raw === "") {
    return { ok: false, reason: "empty" }
  }
  const n = typeof raw === "number" ? raw : Number(raw)
  if (!Number.isFinite(n)) return { ok: false, reason: "not-a-number" }
  if (n < 0 || n > MAX_REASONABLE_AGE) return { ok: false, reason: "out-of-range" }
  return { ok: true, age: Math.floor(n) }
}

/**
 * Returns true if `age` meets India's minimum voting age of 18.
 * Null / undefined ages are not eligible.
 */
export function isEligibleToVote(age: number | null | undefined): boolean {
  if (age === null || age === undefined) return false
  if (!Number.isFinite(age)) return false
  return age >= MIN_VOTING_AGE_INDIA
}

/**
 * How many years until a person is eligible to vote.
 * Returns 0 if already eligible, or null if age is unknown/invalid.
 */
export function yearsUntilEligible(age: number | null | undefined): number | null {
  if (age === null || age === undefined || !Number.isFinite(age)) return null
  if (age >= MIN_VOTING_AGE_INDIA) return 0
  return MIN_VOTING_AGE_INDIA - Math.floor(age)
}
