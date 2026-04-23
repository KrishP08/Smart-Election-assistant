"use client"

import { useElection } from "@/lib/election-context"
import { LanguageSwitcher } from "@/components/assistant/language-switcher"
import { Vote } from "lucide-react"

export function SiteHeader() {
  const { reset } = useElection()
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="MatdaanMitra home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Vote className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="text-left">
            <div className="font-serif text-lg leading-none tracking-tight text-foreground">
              MatdaanMitra
            </div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Election process assistant
            </div>
          </div>
        </button>
        <div className="flex items-center gap-2">
          <a
            href="https://voters.eci.gov.in"
            target="_blank"
            rel="noreferrer noopener"
            className="hidden text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:inline"
          >
            voters.eci.gov.in
          </a>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
