"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useElection } from "@/lib/election-context"
import { PollingBoothMap } from "@/components/assistant/polling-booth-map"
import { VoterEducationVideos } from "@/components/assistant/voter-education-videos"
import { GoogleServicesBadge } from "@/components/assistant/google-services-badge"
import {
  MapPin,
  IdCard,
  Vote,
  ShieldCheck,
  ExternalLink,
  CircleCheck,
  Fingerprint,
  Phone,
  RotateCcw,
  PlayCircle,
} from "lucide-react"

const validIds = [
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

const votingSteps = [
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

export function VoterDashboard() {
  const { user, reset } = useElection()

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-foreground">
            <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {user.isRegistered === true
              ? "You're a registered voter"
              : user.isRegistered === false
                ? "Information for when you're registered"
                : "Voter information"}
          </div>
          <h2 className="font-serif text-4xl leading-tight tracking-tight text-foreground md:text-5xl">
            Everything you need to vote.
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            Find your booth, know what to bring, and walk into the polling station with confidence.
          </p>
        </div>
        <Button variant="outline" onClick={reset} className="self-start sm:self-auto">
          <RotateCcw className="h-4 w-4" />
          Start over
        </Button>
      </div>

      <Tabs defaultValue="process" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="process">
            <Vote className="mr-2 hidden h-4 w-4 sm:inline" aria-hidden="true" />
            Voting process
          </TabsTrigger>
          <TabsTrigger value="ids">
            <IdCard className="mr-2 hidden h-4 w-4 sm:inline" aria-hidden="true" />
            Valid IDs
          </TabsTrigger>
          <TabsTrigger value="booth">
            <MapPin className="mr-2 hidden h-4 w-4 sm:inline" aria-hidden="true" />
            Find booth
          </TabsTrigger>
          <TabsTrigger value="learn">
            <PlayCircle className="mr-2 hidden h-4 w-4 sm:inline" aria-hidden="true" />
            Learn
          </TabsTrigger>
        </TabsList>

        <TabsContent value="process" className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif text-2xl">
                <Vote className="h-5 w-5 text-primary" aria-hidden="true" />
                Step-by-step voting
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {votingSteps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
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
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                  The ballot is secret — no one can see or ask who you voted for.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                  Voters with disabilities and senior citizens get priority and accessibility aids.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                  You may request a test vote if the EVM or VVPAT appears to malfunction.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                  Report any intimidation or irregularity via the <span className="font-medium text-foreground">cVIGIL app</span> or the voter helpline <span className="font-medium text-foreground">1950</span>.
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ids" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif text-2xl">
                <Fingerprint className="h-5 w-5 text-primary" aria-hidden="true" />
                Accepted identity proofs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                Your <span className="font-medium text-foreground">Voter ID (EPIC)</span> is the
                primary document. If you don&apos;t have it, the ECI allows any one of these
                approved photo IDs at the polling booth:
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {validIds.map((id) => (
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
                Note: accepted alternate IDs may vary slightly per election — always verify the
                final list on the ECI notification for the specific election.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="booth" className="mt-6 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif text-2xl">
                <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
                Find your polling station
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Search nearby polling stations on Google Maps, then verify your official booth,
                Part number, and Serial number on the ECI portal.
              </p>

              <PollingBoothMap />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Button asChild className="h-11 justify-between">
                  <a
                    href="https://electoralsearch.eci.gov.in/"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Search electoral roll
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-11 justify-between">
                  <a
                    href="https://voters.eci.gov.in"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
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
                  Dial <span className="font-semibold text-foreground">1950</span> (add your STD
                  code when calling from outside the state) for information on registration,
                  polling stations, and elections.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learn" className="mt-6 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-serif text-2xl">
                <PlayCircle className="h-5 w-5 text-primary" aria-hidden="true" />
                Learn how voting works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <VoterEducationVideos />
            </CardContent>
          </Card>

          <GoogleServicesBadge />
        </TabsContent>
      </Tabs>

      <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-5">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-medium text-foreground">Still have questions?</div>
            <div className="text-sm text-muted-foreground">
              Tap the chat button in the corner — our assistant is here to help.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
