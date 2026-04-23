"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useElection } from "@/lib/election-context"
import { ECI_LINKS } from "@/lib/constants"
import { ArrowLeft, IdCard, CheckCircle2, XCircle, HelpCircle } from "lucide-react"

export function RegistrationCheck() {
  const { setRegistered, goTo, user } = useElection()

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <button
        type="button"
        onClick={() => goTo("age-check")}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <Card>
        <CardHeader>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <IdCard className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="font-serif text-3xl">
            Great — you&apos;re eligible.
          </CardTitle>
          <CardDescription>
            You&apos;re {user.age} years old. Next, let&apos;s check if you&apos;re already registered to
            vote.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            A registered voter has a{" "}
            <span className="font-medium text-foreground">Voter ID card (EPIC)</span> and their name
            on the electoral roll of their constituency.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRegistered(true)}
              className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 text-left transition-colors hover:border-primary hover:bg-primary/5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-medium text-card-foreground">Yes, I&apos;m registered</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  I have a Voter ID card.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRegistered(false)}
              className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 text-left transition-colors hover:border-accent hover:bg-accent/10"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-foreground transition-colors group-hover:bg-accent">
                <XCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-medium text-card-foreground">No, not yet</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Help me register.
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            <HelpCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
            <span>
              Not sure? You can verify your enrollment on the Voter Services Portal at{" "}
              <a
                href={ECI_LINKS.votersPortal}
                target="_blank"
                rel="noreferrer noopener"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                voters.eci.gov.in
              </a>{" "}
              by searching your name in the electoral roll.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
