import { GOOGLE_SERVICES } from "@/lib/google-services"
import { Sparkles } from "lucide-react"

export function GoogleServicesBadge() {
  return (
    <section
      aria-labelledby="google-services-heading"
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
        <h3 id="google-services-heading" className="text-sm font-medium text-foreground">
          Built with Google services
        </h3>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {GOOGLE_SERVICES.map((service) => (
          <li
            key={service.id}
            className="rounded-lg border border-border/70 bg-muted/30 p-3 text-sm"
          >
            <div className="font-medium text-foreground">{service.name}</div>
            <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {service.description}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
