"use client"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useElection } from "@/lib/election-context"
import { VotingProcessTab } from "@/components/assistant/dashboard/voting-process-tab"
import { AcceptedIdsTab } from "@/components/assistant/dashboard/accepted-ids-tab"
import { FindBoothTab } from "@/components/assistant/dashboard/find-booth-tab"
import { LearnTab } from "@/components/assistant/dashboard/learn-tab"
import { CircleCheck, IdCard, MapPin, PlayCircle, RotateCcw, Vote } from "lucide-react"

/**
 * Final dashboard shown to registered voters. The four tabs are each their
 * own focused component, which keeps this file as a thin orchestrator.
 */
export function VoterDashboard() {
  const { user, reset } = useElection()

  const registrationBadge =
    user.isRegistered === true
      ? "You're a registered voter"
      : user.isRegistered === false
        ? "Information for when you're registered"
        : "Voter information"

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-foreground">
            <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {registrationBadge}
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
      </header>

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

        <TabsContent value="process" className="mt-6">
          <VotingProcessTab />
        </TabsContent>
        <TabsContent value="ids" className="mt-6">
          <AcceptedIdsTab />
        </TabsContent>
        <TabsContent value="booth" className="mt-6">
          <FindBoothTab />
        </TabsContent>
        <TabsContent value="learn" className="mt-6">
          <LearnTab />
        </TabsContent>
      </Tabs>

      <aside className="mt-8 rounded-xl border border-dashed border-border bg-card p-5">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-medium text-foreground">Still have questions?</div>
            <div className="text-sm text-muted-foreground">
              Tap the chat button in the corner — our assistant is here to help.
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
