"use client"

import dynamic from "next/dynamic"
import { ElectionProvider, useElection } from "@/lib/election-context"
import { ECI_LINKS, VOTER_HELPLINE } from "@/lib/constants"
import { WelcomeScreen } from "./welcome-screen"
import { AgeCheck } from "./age-check"
import { NotEligible } from "./not-eligible"
import { RegistrationCheck } from "./registration-check"
import { RegistrationGuide } from "./registration-guide"
import { VoterDashboard } from "./voter-dashboard"
import { SiteHeader } from "./site-header"
import { ProgressIndicator } from "./progress-indicator"

/**
 * The chatbot is the heaviest client-side component (modal, streaming client,
 * suggestion chips). We defer its JS until after the critical path renders so
 * the welcome screen ships the smallest possible bundle.
 */
const Chatbot = dynamic(
  () => import("./chatbot").then((m) => ({ default: m.Chatbot })),
  { ssr: false, loading: () => null },
)

function Flow() {
  const { user } = useElection()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      {user.step !== "welcome" ? <ProgressIndicator step={user.step} /> : null}
      <main className="flex-1">
        {user.step === "welcome" && <WelcomeScreen />}
        {user.step === "age-check" && <AgeCheck />}
        {user.step === "not-eligible" && <NotEligible />}
        {user.step === "registration-check" && <RegistrationCheck />}
        {user.step === "registration-guide" && <RegistrationGuide />}
        {user.step === "voter-dashboard" && <VoterDashboard />}
      </main>
      <SiteFooter />
      <Chatbot />
    </div>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-6 text-xs text-muted-foreground md:flex-row md:items-center">
        <div>
          MatdaanMitra is an informational tool and not an official ECI product. Always verify
          details at{" "}
          <a
            href={ECI_LINKS.eciHome}
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            eci.gov.in
          </a>
          .
        </div>
        <div>Voter helpline: {VOTER_HELPLINE}</div>
      </div>
    </footer>
  )
}

/** Top-level assistant shell. Wraps the flow in the ElectionProvider. */
export function AssistantFlow() {
  return (
    <ElectionProvider>
      <Flow />
    </ElectionProvider>
  )
}
