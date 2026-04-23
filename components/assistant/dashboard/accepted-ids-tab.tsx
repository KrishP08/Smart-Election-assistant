"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CircleCheck, Fingerprint } from "lucide-react"
import { ACCEPTED_PHOTO_IDS } from "@/lib/constants"

/** Grid of ECI-approved photo IDs accepted at the polling booth. */
export function AcceptedIdsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-serif text-2xl">
          <Fingerprint className="h-5 w-5 text-primary" aria-hidden="true" />
          Accepted identity proofs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          Your <span className="font-medium text-foreground">Voter ID (EPIC)</span> is the primary
          document. If you don&apos;t have it, the ECI allows any one of these approved photo IDs
          at the polling booth:
        </p>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ACCEPTED_PHOTO_IDS.map((id) => (
            <li
              key={id}
              className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm"
            >
              <CircleCheck
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="text-foreground">{id}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Note: accepted alternate IDs may vary slightly per election — always verify the final
          list on the ECI notification for the specific election.
        </p>
      </CardContent>
    </Card>
  )
}
