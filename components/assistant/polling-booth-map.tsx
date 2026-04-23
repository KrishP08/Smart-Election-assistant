"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { buildMapsEmbedUrl } from "@/lib/google-services"
import { MapPin, Search, LocateFixed } from "lucide-react"

export function PollingBoothMap() {
  const [query, setQuery] = useState("")
  const [mapUrl, setMapUrl] = useState<string | null>(null)
  const [isLocating, setIsLocating] = useState(false)

  function search(location: string) {
    const trimmed = location.trim()
    if (!trimmed) return
    try {
      setMapUrl(buildMapsEmbedUrl(`polling station near ${trimmed}, India`))
    } catch {
      setMapUrl(null)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    search(query)
  }

  function useCurrentLocation() {
    if (typeof window === "undefined" || !navigator.geolocation) return
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`
        setQuery(coords)
        search(coords)
        setIsLocating(false)
      },
      () => setIsLocating(false),
      { timeout: 8000 },
    )
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="booth-search">Your area or PIN code</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="booth-search"
                placeholder="e.g. Indiranagar, Bengaluru or 560038"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="postal-code"
              />
              <InputGroupAddon align="inline-end">
                <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" className="h-10 flex-1" disabled={!query.trim()}>
              <MapPin className="h-4 w-4" />
              Show nearby booths
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              onClick={useCurrentLocation}
              disabled={isLocating}
            >
              <LocateFixed className="h-4 w-4" />
              {isLocating ? "Locating…" : "Use current location"}
            </Button>
          </div>
        </FieldGroup>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-muted">
        {mapUrl ? (
          <iframe
            title={`Google Map showing polling stations near ${query}`}
            src={mapUrl}
            className="h-80 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="geolocation"
          />
        ) : (
          <div className="flex h-48 flex-col items-center justify-center gap-2 p-6 text-center">
            <MapPin className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              Enter your locality or PIN code above to see nearby polling stations on Google Maps.
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Map powered by Google Maps. For your official booth number and Part/Serial on the
        electoral roll, always verify on the ECI Voter Services Portal.
      </p>
    </div>
  )
}
