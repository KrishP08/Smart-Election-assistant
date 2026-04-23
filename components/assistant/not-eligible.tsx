"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useElection } from "@/lib/election-context"
import { Clock, Calendar, BookOpen, ArrowLeft } from "lucide-react"

export function NotEligible() {
  const { user, goTo, reset } = useElection()
  const yearsToWait = user.age !== null ? Math.max(0, 18 - user.age) : 0
  const eligibleYear = new Date().getFullYear() + yearsToWait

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
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-foreground">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="font-serif text-3xl">Almost there.</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-pretty leading-relaxed text-muted-foreground">
            You&apos;re <span className="font-medium text-foreground">{user.age}</span> years old.
            In India, you must be{" "}
            <span className="font-medium text-foreground">18 or older</span> on the qualifying date
            to register as a voter. You&apos;ll be eligible around{" "}
            <span className="font-medium text-foreground">{eligibleYear}</span>.
          </p>

          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <h3 className="mb-3 flex items-center gap-2 font-medium text-foreground">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              What you can do now
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li className="flex gap-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>
                  Learn how the election process works — you can still ask our assistant anything.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>
                  You can apply as an advance applicant three months before turning 18 on the
                  qualifying date.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                <span>
                  Encourage family members who are eligible to check their registration status.
                </span>
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>
              Qualifying dates fall on 1 Jan, 1 Apr, 1 Jul, and 1 Oct of each year.
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={reset}>
              Start over
            </Button>
            <Button className="flex-1" onClick={() => goTo("voter-dashboard")}>
              Explore voting info
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
