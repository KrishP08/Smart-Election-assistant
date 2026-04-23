"use client"

import { buildYouTubeEmbedUrl, VOTER_EDUCATION_VIDEOS } from "@/lib/google-services"
import { Card, CardContent } from "@/components/ui/card"
import { PlayCircle } from "lucide-react"

export function VoterEducationVideos() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <PlayCircle className="h-4 w-4 text-primary" aria-hidden="true" />
        Official voter-education videos, streamed from YouTube.
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {VOTER_EDUCATION_VIDEOS.map((video) => (
          <Card key={video.id} className="overflow-hidden">
            <div className="aspect-video w-full bg-muted">
              <iframe
                title={video.title}
                src={buildYouTubeEmbedUrl(video.id)}
                className="h-full w-full border-0"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <CardContent className="p-4">
              <div className="font-medium text-foreground">{video.title}</div>
              <div className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {video.description}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
