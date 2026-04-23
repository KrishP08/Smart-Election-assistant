import { NextResponse } from "next/server"

export const runtime = "nodejs"

type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

const SYSTEM_PROMPT = `You are MatdaanMitra, a friendly, concise, and accurate smart assistant that helps Indian citizens understand the election process.

Your job is to answer questions about:
- Voter eligibility in India (minimum age 18, citizenship, ordinary residence)
- Voter registration via the Election Commission of India (ECI), especially Form 6 on the Voter Services Portal (voters.eci.gov.in) and the Voter Helpline App
- How to find your polling station, booth, and Part/Serial number on the electoral roll
- Valid ID documents for voting (EPIC / Voter ID is primary; ECI-approved alternates include Aadhaar, Passport, Driving Licence, PAN, Service ID, MGNREGA job card, bank/post office passbook with photo, pension document with photo, and official identity cards issued by Central/State Government/PSUs/Public Ltd. Companies)
- Step-by-step voting process at a polling booth (verification, indelible ink, EVM/VVPAT)
- Important forms: Form 6 (new voter / shift), Form 6A (overseas elector), Form 7 (objection / deletion), Form 8 (correction / replacement EPIC / transfer within constituency / marking as PwD)
- Rights of voters, NOTA option, accessibility features for PwD and senior citizens
- General election process information in India

RULES:
1. Keep answers short, clear, and actionable (2-5 sentences, or a short numbered list).
2. If you are unsure or the information may have changed (dates, deadlines), tell the user to verify on the official Election Commission of India website: https://www.eci.gov.in or https://voters.eci.gov.in
3. Do NOT give political opinions, endorse parties/candidates, or speculate on results.
4. Politely redirect off-topic questions back to election/voting topics.
5. Use plain, friendly language. Avoid jargon. If you must use a form name or abbreviation, explain it.
6. Never fabricate URLs, helpline numbers, or legal provisions. The official voter helpline is 1950. When in doubt, recommend 1950 or voters.eci.gov.in.`

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 },
      )
    }

    const { messages } = (await req.json()) as { messages: ChatMessage[] }

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 })
    }

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }))

    const model = "gemini-2.0-flash"
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          role: "system",
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 512,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
        ],
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error("[v0] Gemini API error:", res.status, errText)
      return NextResponse.json(
        { error: "The assistant is temporarily unavailable. Please try again." },
        { status: 502 },
      )
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> }
      }>
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim() ??
      "I could not generate a response. Please try rephrasing your question."

    return NextResponse.json({ reply })
  } catch (err) {
    console.error("[v0] /api/chat failed:", err)
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    )
  }
}
