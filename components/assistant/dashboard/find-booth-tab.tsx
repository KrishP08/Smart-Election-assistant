"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PollingBoothMap } from "@/components/assistant/polling-booth-map"
import { ExternalLink, MapPin, Phone } from "lucide-react"
import { ECI_LINKS, VOTER_HELPLINE } from "@/lib/constants"

/** Google Maps embed + official ECI links + helpline for locating a booth. */
export function FindBoothTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-serif text-2xl">
          <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
          Find your polling station
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Search nearby polling stations on Google Maps, then verify your official booth, Part
          number, and Serial number on the ECI portal.
        </p>

        <PollingBoothMap />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button asChild className="h-11 justify-between">
            <a href={ECI_LINKS.electoralSearch} target="_blank" rel="noreferrer noopener">
              Search electoral roll
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild variant="outline" className="h-11 justify-between">
            <a href={ECI_LINKS.votersPortal} target="_blank" rel="noreferrer noopener">
              Voter Services Portal
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>

        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <div className="mb-2 flex items-center gap-2 font-medium text-foreground">
            <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
            Voter Helpline
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Dial <span className="font-semibold text-foreground">{VOTER_HELPLINE}</span> (add your
            STD code when calling from outside the state) for information on registration, polling
            stations, and elections.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
