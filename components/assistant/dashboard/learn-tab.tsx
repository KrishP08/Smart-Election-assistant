"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { VoterEducationVideos } from "@/components/assistant/voter-education-videos"
import { GoogleServicesBadge } from "@/components/assistant/google-services-badge"
import { PlayCircle } from "lucide-react"

/** YouTube-embedded voter-education content + Google services showcase. */
export function LearnTab() {
  return (
    <div className="space-y-5">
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
    </div>
  )
}
