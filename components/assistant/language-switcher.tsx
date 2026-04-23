"use client"

import { useEffect, useState } from "react"
import Script from "next/script"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Languages, Check } from "lucide-react"
import {
  GOOGLE_TRANSLATE_LANGUAGES,
  isSupportedTranslateLanguage,
} from "@/lib/google-services"

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: {
      translate?: {
        TranslateElement?: new (
          opts: { pageLanguage: string; autoDisplay: boolean },
          elementId: string,
        ) => unknown
      }
    }
  }
}

const HIDDEN_MOUNT_ID = "google_translate_element_mount"

function readLangCookie(): string {
  if (typeof document === "undefined") return "en"
  const raw = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("googtrans="))
  if (!raw) return "en"
  const value = decodeURIComponent(raw.split("=")[1] ?? "")
  const parts = value.split("/")
  const code = parts[2]
  return code && isSupportedTranslateLanguage(code) ? code : "en"
}

function writeLangCookie(code: string) {
  if (!isSupportedTranslateLanguage(code)) return
  const value = code === "en" ? "" : `/en/${code}`
  document.cookie = `googtrans=${value}; path=/`
  // Some deployments set on the host cookie; set it there too.
  document.cookie = `googtrans=${value}; path=/; domain=${window.location.hostname}`
}

export function LanguageSwitcher() {
  const [lang, setLang] = useState("en")

  useEffect(() => {
    setLang(readLangCookie())
    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          { pageLanguage: "en", autoDisplay: false },
          HIDDEN_MOUNT_ID,
        )
      }
    }
  }, [])

  function selectLanguage(code: string) {
    setLang(code)
    writeLangCookie(code)
    // Google Translate reads the cookie on load — force a reload to apply.
    window.location.reload()
  }

  const current = GOOGLE_TRANSLATE_LANGUAGES.find((l) => l.code === lang) ?? GOOGLE_TRANSLATE_LANGUAGES[0]

  return (
    <>
      <Script
        id="google-translate-loader"
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
      />
      <div id={HIDDEN_MOUNT_ID} aria-hidden="true" className="sr-only" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" aria-label="Choose language" className="gap-2">
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{current.label}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Translate page</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {GOOGLE_TRANSLATE_LANGUAGES.map((l) => (
            <DropdownMenuItem
              key={l.code}
              onClick={() => selectLanguage(l.code)}
              className="flex items-center justify-between"
            >
              <span>{l.label}</span>
              {l.code === lang ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
