import { NextResponse } from "next/server"
import { callGemini, type ChatMessage } from "@/lib/gemini-client"

export const runtime = "nodejs"

export async function POST(req: Request) {
  try {
    const { messages } = (await req.json()) as { messages: ChatMessage[] }
    const result = await callGemini(messages, process.env.GEMINI_API_KEY ?? "")

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ reply: result.reply })
  } catch (err) {
    console.error("[v0] /api/chat failed:", err)
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    )
  }
}
