"use client"

import { Button } from "@/components/ui/button"
import { useElection } from "@/lib/election-context"
import { ArrowRight, CheckCircle2, MessageCircle, Vote } from "lucide-react"

export function WelcomeScreen() {
  const { goTo } = useElection()

  const features = [
    {
      icon: CheckCircle2,
      title: "Check your eligibility",
      description: "Find out if you can vote based on age and citizenship.",
    },
    {
      icon: Vote,
      title: "Register step-by-step",
      description: "Clear instructions to enroll as a voter via Form 6.",
    },
    {
      icon: MessageCircle,
      title: "Ask anything",
      description: "Our AI assistant answers questions about the voting process.",
    },
  ]

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-16 text-center md:py-24">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        Powered by the Election Commission of India guidelines
      </div>

      <h1 className="text-balance font-serif text-5xl leading-tight tracking-tight text-foreground md:text-7xl">
        Your guide to voting in India.
      </h1>

      <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
        MatdaanMitra walks you through eligibility, registration, and the voting process — so you can
        exercise your democratic right with confidence.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          className="h-12 px-8 text-base"
          onClick={() => goTo("age-check")}
        >
          Get started
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-12 px-8 text-base"
          onClick={() => {
            const el = document.getElementById("features")
            el?.scrollIntoView({ behavior: "smooth" })
          }}
        >
          Learn more
        </Button>
      </div>

      <div
        id="features"
        className="mt-24 grid w-full grid-cols-1 gap-4 md:grid-cols-3"
      >
        {features.map((f) => (
          <div
            key={f.title}
            className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-6 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <f.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-medium text-card-foreground">{f.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {f.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
