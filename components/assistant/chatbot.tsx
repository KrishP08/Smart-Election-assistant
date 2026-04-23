"use client"

import { memo, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { MessageCircle, Send, X, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

type Source = { url: string; title: string }

type Message = {
  role: "user" | "assistant"
  content: string
  sources?: Source[]
}

const SUGGESTED = [
  "What documents do I need to register?",
  "How do I find my polling booth?",
  "Can I vote without a Voter ID?",
  "What is VVPAT?",
]

const INITIAL_GREETING: Message = {
  role: "assistant",
  content:
    "Namaste! I'm MatdaanMitra, your guide to India's election process. Ask me anything about registration, eligibility, voting day, or accepted IDs.",
}

export function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([INITIAL_GREETING])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  useEffect(() => {
    if (open) {
      // small delay to let the panel animate in
      const t = setTimeout(() => inputRef.current?.focus(), 150)
      return () => clearTimeout(t)
    }
  }, [open])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    setError(null)
    const next: Message[] = [...messages, { role: "user", content: trimmed }]
    setMessages(next)
    setInput("")
    setIsLoading(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      })
      const data = (await res.json()) as {
        reply?: string
        sources?: Source[]
        error?: string
      }
      if (!res.ok || !data.reply) {
        throw new Error(data.error ?? "Failed to get a response.")
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply!, sources: data.sources ?? [] },
      ])
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong."
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    sendMessage(input)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  return (
    <>
      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open assistant"}
        aria-expanded={open}
        className={cn(
          "fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          open && "scale-0 opacity-0",
        )}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
        <span className="sr-only">Chat with MatdaanMitra</span>
      </button>

      {/* Chat panel */}
      <div
        role="dialog"
        aria-label="MatdaanMitra chat assistant"
        aria-hidden={!open}
        className={cn(
          "fixed bottom-6 right-6 z-40 flex w-[calc(100vw-3rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl transition-all duration-200",
          "h-[min(600px,calc(100vh-3rem))]",
          open
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-4 scale-95 opacity-0",
        )}
      >
        <header className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/10">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight">MatdaanMitra</div>
              <div className="text-xs leading-tight text-primary-foreground/70">
                AI election guide
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
            aria-label="Close assistant"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-muted/30 px-4 py-4"
          aria-live="polite"
        >
          <div className="space-y-3">
            {messages.map((m, i) => (
              <MessageBubble key={i} message={m} />
            ))}
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="inline-flex max-w-[85%] items-center gap-2 rounded-2xl rounded-bl-sm bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-sm">
                  <Spinner className="h-3.5 w-3.5" />
                  Thinking…
                </div>
              </div>
            ) : null}
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </div>
            ) : null}
          </div>

          {messages.length === 1 && !isLoading ? (
            <div className="mt-5">
              <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Try asking
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 border-t border-border bg-card p-3"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about registration, voting, IDs..."
            className="flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            aria-label="Your question"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      </div>
    </>
  )
}

/**
 * Memoised to avoid re-rendering every prior bubble on each streamed token
 * and each input-text keystroke — keeps the list fast as the conversation grows.
 */
const MessageBubble = memo(function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user"
  const sources = !isUser && message.sources ? message.sources : []
  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-card text-card-foreground",
        )}
      >
        {message.content}
      </div>
      {sources.length > 0 ? (
        <div className="mt-1.5 max-w-[85%] space-y-1 rounded-lg border border-border bg-card/50 px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Sources (Google Search)
          </div>
          <ul className="space-y-0.5">
            {sources.slice(0, 4).map((s, idx) => (
              <li key={`${s.url}-${idx}`} className="truncate text-xs">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-2 hover:underline"
                  title={s.title}
                >
                  {idx + 1}. {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
})
