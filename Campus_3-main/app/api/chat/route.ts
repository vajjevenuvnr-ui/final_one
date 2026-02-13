import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

async function getAuthUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth-token")?.value
  if (!token) return null
  const payload = await verifyToken(token)
  if (!payload) return null
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, name: true, role: true },
  })
  return user
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const limit = parseInt(new URL(request.url).searchParams.get("limit") ?? "20", 10)
    const messages = await prisma.chatMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: limit,
    })

    return NextResponse.json(messages.reverse())
  } catch (error) {
    console.error("Chat GET error:", error)
    return NextResponse.json({ error: "Failed to fetch chat history" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { message } = body
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message required" }, { status: 400 })
    }

    // Use AI API if configured; otherwise return contextual help
    const role = user.role?.toLowerCase() ?? "student"
    const apiKey = process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY

    let response: string

    if (apiKey && process.env.OPENAI_API_KEY) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "system",
                content: getSystemPrompt(role),
              },
              { role: "user", content: message },
            ],
          }),
        })
        const data = await res.json()
        response = data.choices?.[0]?.message?.content ?? getFallbackResponse(role, message)
      } catch {
        response = getFallbackResponse(role, message)
      }
    } else {
      response = getFallbackResponse(role, message)
    }

    const chatMessage = await prisma.chatMessage.create({
      data: {
        userId: user.id,
        message,
        response,
        context: role,
      },
    })

    return NextResponse.json(chatMessage)
  } catch (error) {
    console.error("Chat POST error:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}

function getSystemPrompt(role: string) {
  const prompts: Record<string, string> = {
    student:
      "You are a helpful campus assistant for students. Help with timetable, attendance, complaints, syllabus, events, and campus resources. Be concise and friendly.",
    staff:
      "You are a helpful campus assistant for staff. Help with assigned tasks, complaint updates, classroom utilization, and maintenance requests.",
    admin:
      "You are a helpful campus admin assistant. Help with announcements, analytics, management, and system oversight.",
    faculty:
      "You are a helpful campus assistant for faculty. Help with attendance, timetable, and teaching-related queries.",
  }
  return prompts[role] ?? prompts.student
}

function getFallbackResponse(role: string, message: string): string {
  const q = message.toLowerCase()
  if (q.includes("timetable") || q.includes("schedule"))
    return "You can view your timetable at /timetable. It shows your weekly schedule with subjects, faculty, and room numbers."
  if (q.includes("attendance"))
    return "Check your attendance at /attendance. You'll see subject-wise percentages with green (>75%), yellow (65-75%), and red (<65%) indicators."
  if (q.includes("complaint"))
    return "Submit complaints at /complaints. Track status and get updates there."
  if (q.includes("announcement"))
    return "View latest announcements on the dashboard or at /announcements."
  if (q.includes("event"))
    return "Browse upcoming events at /events."
  if (q.includes("syllabus"))
    return "Find syllabus by year, branch, and semester at /syllabus."
  return "I'm your campus assistant. Ask about timetable, attendance, complaints, events, or syllabus. For detailed help, set OPENAI_API_KEY in your environment."
}
