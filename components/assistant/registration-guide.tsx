"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useElection } from "@/lib/election-context"
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Smartphone,
  Building2,
  UserCheck,
  MapPin,
  Camera,
} from "lucide-react"

const documents = [
  { label: "Age proof", examples: "Birth certificate, Class X certificate, Aadhaar, passport" },
  { label: "Address proof", examples: "Aadhaar, passport, bank passbook, utility bill, rent agreement" },
  { label: "Passport-size photo", examples: "Recent colour photo" },
  { label: "Self-declaration", examples: "Citizenship declaration (part of Form 6)" },
]

const steps = [
  {
    icon: Smartphone,
    title: "Visit the Voter Services Portal",
    body: (
      <>
        Go to{" "}
        <a
          href="https://voters.eci.gov.in"
          target="_blank"
          rel="noreferrer noopener"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          voters.eci.gov.in
        </a>{" "}
        or download the <span className="font-medium text-foreground">Voter Helpline App</span>{" "}
        from the Play Store / App Store.
      </>
    ),
  },
  {
    icon: UserCheck,
    title: "Sign up & log in",
    body: "Create an account using your mobile number and verify with OTP.",
  },
  {
    icon: FileText,
    title: "Fill Form 6",
    body: "Select 'New Registration for General Electors' and fill Form 6 with your personal details, address, and constituency.",
  },
  {
    icon: Camera,
    title: "Upload documents",
    body: "Upload clear scans of your age proof, address proof, and a recent passport-size photo.",
  },
  {
    icon: MapPin,
    title: "Verify & submit",
    body: "Review everything carefully, submit the form, and note your reference number for tracking.",
  },
  {
    icon: Building2,
    title: "Field verification",
    body: "A Booth Level Officer (BLO) may visit to verify your details. Your name is then added to the electoral roll and your EPIC (Voter ID) is issued.",
  },
]

export function RegistrationGuide() {
  const { goTo } = useElection()

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <button
        type="button"
        onClick={() => goTo("registration-check")}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          Step-by-step registration
        </div>
        <h2 className="font-serif text-4xl leading-tight tracking-tight text-foreground md:text-5xl">
          How to register as a voter.
        </h2>
        <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          You&apos;ll register using <span className="font-medium text-foreground">Form 6</span> on
          the Election Commission&apos;s official portal. It&apos;s free and usually takes 10–15
          minutes to submit.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Documents you&apos;ll need</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {documents.map((d) => (
              <li
                key={d.label}
                className="rounded-lg border border-border bg-muted/30 p-4"
              >
                <div className="font-medium text-foreground">{d.label}</div>
                <div className="mt-1 text-sm text-muted-foreground">{d.examples}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <ol className="relative space-y-4 border-l border-border pl-8">
        {steps.map((s, i) => (
          <li key={s.title} className="relative">
            <div className="absolute -left-[42px] flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-xs font-medium text-foreground">
              {i + 1}
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-2 flex items-center gap-2">
                <s.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <h3 className="font-medium text-card-foreground">{s.title}</h3>
              </div>
              <div className="text-sm leading-relaxed text-muted-foreground">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-12">
          <a
            href="https://voters.eci.gov.in"
            target="_blank"
            rel="noreferrer noopener"
          >
            Open Voter Services Portal
            <ExternalLink className="ml-1 h-4 w-4" />
          </a>
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="h-12"
          onClick={() => goTo("voter-dashboard")}
        >
          Skip to voting info
        </Button>
      </div>
    </div>
  )
}
