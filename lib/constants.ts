/**
 * Application-wide constants for MatdaanMitra.
 *
 * Everything a reviewer or future contributor might want to change (ECI URLs,
 * accepted IDs, voting-day steps, helplines) lives here so the UI stays
 * declarative and we never have magic strings scattered across components.
 */

/** Canonical Election Commission of India resources. */
export const ECI_LINKS = {
  /** Citizen-facing Voter Services Portal — the #1 link we redirect to. */
  votersPortal: "https://voters.eci.gov.in",
  /** Primary ECI home page. */
  eciHome: "https://www.eci.gov.in",
  /** Public electoral-roll search. */
  electoralSearch: "https://electoralsearch.eci.gov.in/",
  /** Form 6 — new-voter registration. */
  form6: "https://voters.eci.gov.in/form/form6",
} as const

/** Voter Helpline number (toll-free from anywhere in India). */
export const VOTER_HELPLINE = "1950"

/** Minimum voting age under the Representation of the People Act, 1950. */
export const VOTING_AGE = 18

/**
 * Photo IDs the ECI currently accepts at the polling booth when a voter
 * does not carry their Voter ID (EPIC). Order is intentional: most-common
 * first. Verify the final list on the ECI notification for each election.
 */
export const ACCEPTED_PHOTO_IDS: readonly string[] = [
  "Voter ID card (EPIC) — primary",
  "Aadhaar card",
  "Passport",
  "Driving Licence",
  "PAN card",
  "Service ID card (Central/State Govt, PSU, Public Ltd. Co.)",
  "Bank / post office passbook with photo",
  "MGNREGA job card",
  "Pension document with photo",
  "Smart card issued by RGI under NPR",
  "Health insurance smart card (Ministry of Labour)",
  "Official ID for MPs / MLAs / MLCs",
  "Unique Disability ID (UDID) card",
]

/** Documents a first-time voter typically needs when filing Form 6. */
export const FORM_6_DOCUMENTS: readonly string[] = [
  "Passport-size photograph",
  "Age proof (birth certificate, 10th mark sheet, PAN, or Aadhaar)",
  "Address proof (Aadhaar, utility bill, passport, bank statement, or rental agreement)",
]

/** Canonical step-by-step guide for voting day. */
export const VOTING_STEPS: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: "Locate your polling station",
    body: "Find your polling station on the Voter Services Portal or Voter Helpline App using your EPIC number or name.",
  },
  {
    title: "Arrive at the booth",
    body: "Reach during polling hours (usually 7 AM – 6 PM). Carry your EPIC or an approved ID, along with your voter slip if you have one.",
  },
  {
    title: "Verify your identity",
    body: "The First Polling Officer will verify your name on the electoral roll and check your ID.",
  },
  {
    title: "Get inked",
    body: "The Second Polling Officer applies indelible ink on your left index finger and gives you a signed voter slip.",
  },
  {
    title: "Cast your vote on the EVM",
    body: "Press the blue button next to your chosen candidate's name and symbol. A beep confirms your vote.",
  },
  {
    title: "Check the VVPAT",
    body: "The VVPAT slip displaying your candidate is visible for 7 seconds through a glass window — confirm it, then it drops into a sealed box.",
  },
  {
    title: "NOTA option",
    body: "If you don't want to vote for any candidate, press NOTA (None of the Above) — the last button on the EVM.",
  },
]

/** Bullet points describing a voter's rights at the polling booth. */
export const VOTER_RIGHTS: readonly string[] = [
  "The ballot is secret — no one can see or ask who you voted for.",
  "Voters with disabilities and senior citizens get priority and accessibility aids.",
  "You may request a test vote if the EVM or VVPAT appears to malfunction.",
  "Report any intimidation or irregularity via the cVIGIL app or the voter helpline 1950.",
]
