"use client"

import type { Step } from "@/lib/election-context"
import { cn } from "@/lib/utils"

const STEPS: { id: Step; label: string }[] = [
  { id: "age-check", label: "Eligibility" },
  { id: "registration-check", label: "Registration" },
  { id: "voter-dashboard", label: "Voting info" },
]

function stepIndex(step: Step): number {
  if (step === "age-check" || step === "not-eligible") return 0
  if (step === "registration-check" || step === "registration-guide") return 1
  if (step === "voter-dashboard") return 2
  return -1
}

export function ProgressIndicator({ step }: { step: Step }) {
  const current = stepIndex(step)
  if (current === -1) return null

  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto max-w-3xl px-6 py-3">
        <ol className="flex items-center gap-2">
          {STEPS.map((s, i) => {
            const done = i < current
            const active = i === current
            return (
              <li key={s.id} className="flex flex-1 items-center gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-medium",
                      done && "bg-primary text-primary-foreground",
                      active && "border-2 border-primary bg-background text-primary",
                      !done && !active && "border border-border bg-muted text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      (done || active) ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 ? (
                  <div
                    className={cn(
                      "h-px flex-1",
                      done ? "bg-primary" : "bg-border",
                    )}
                    aria-hidden="true"
                  />
                ) : null}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
