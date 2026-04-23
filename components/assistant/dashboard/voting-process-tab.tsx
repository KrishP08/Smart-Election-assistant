"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Vote, ShieldCheck } from "lucide-react"
import { VOTER_RIGHTS, VOTING_STEPS } from "@/lib/constants"

/** Step-by-step voting walkthrough + voter rights. */
export function VotingProcessTab() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-2xl">
            <Vote className="h-5 w-5 text-primary" aria-hidden="true" />
            Step-by-step voting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {VOTING_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary"
                >
                  {i + 1}
                </div>
                <div>
                  <div className="font-medium text-foreground">{s.title}</div>
                  <div className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {s.body}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-xl">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            Your rights as a voter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            {VOTER_RIGHTS.map((right) => (
              <li key={right} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent"
                />
                <span>{right}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
