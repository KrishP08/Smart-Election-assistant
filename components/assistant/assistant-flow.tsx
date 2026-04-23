"use client"

import { ElectionProvider, useElection } from "@/lib/election-context"
import { WelcomeScreen } from "./welcome-screen"
import { AgeCheck } from "./age-check"
import { NotEligible } from "./not-eligible"
import { RegistrationCheck } from "./registration-check"
import { RegistrationGuide } from "./registration-guide"
import { VoterDashboard } from "./voter-dashboard"
import { Chatbot } from "./chatbot"
import { SiteHeader } from "./site-header"
import { ProgressIndicator } from "./progress-indicator"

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
            href="https://www.eci.gov.in"
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            eci.gov.in
          </a>
          .
        </div>
        <div>Voter helpline: 1950</div>
      </div>
    </footer>
  )
}

export function AssistantFlow() {
  return (
    <ElectionProvider>
      <Flow />
    </ElectionProvider>
  )
}
