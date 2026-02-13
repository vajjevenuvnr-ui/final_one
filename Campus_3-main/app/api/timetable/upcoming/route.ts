import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]

function parseTimeToMinutes(t: string): number {
  // "09:00", "9:00 AM", "09:00-10:00" -> minutes since midnight
  const cleaned = t.trim().split("-")[0].trim()
  const match = cleaned.match(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i)
  if (!match) return 0
  let h = parseInt(match[1], 10)
  const m = parseInt(match[2], 10)
  const ampm = match[3]?.toUpperCase()
  if (ampm === "PM" && h < 12) h += 12
  if (ampm === "AM" && h === 12) h = 0
  return h * 60 + m
}

async function getAuthUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth-token")?.value
  if (!token) return null
  const payload = await verifyToken(token)
  if (!payload) return null
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, role: true, branch: true, year: true },
  })
  return user
}

export async function GET() {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (user.role?.toLowerCase() !== "student") {
      return NextResponse.json({ error: "Student only" }, { status: 403 })
    }

    const now = new Date()
    const today = DAY_NAMES[now.getDay()]
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    const allEntries = await prisma.timetable.findMany({
      where: { day: { equals: today, mode: "insensitive" } },
      orderBy: [{ startTime: "asc" }, { time: "asc" }],
    })

    const filtered = allEntries.filter((e) => {
      if (e.userId === user.id) return true
      if (e.branch && user.branch && e.branch !== user.branch) return false
      if (e.year && user.year && e.year !== user.year) return false
      return true
    })

    const enriched = filtered
      .map((e) => {
        const startMins = e.startTime ? parseTimeToMinutes(e.startTime) : parseTimeToMinutes(e.time)
        const endMins = e.endTime ? parseTimeToMinutes(e.endTime) : startMins + 60
        return {
          ...e,
          startTimeParsed: startMins,
          endTimeParsed: endMins,
          startTimeFormatted: e.startTime || e.time.split("-")[0]?.trim() || e.time,
          endTimeFormatted: e.endTime || e.time.split("-")[1]?.trim() || "",
        }
      })
      .filter((e) => e.endTimeParsed > currentMinutes && (!ongoing || e.id !== ongoing.id))
      .sort((a, b) => a.startTimeParsed - b.startTimeParsed)

    const ongoing = (() => {
      for (const e of filtered) {
        const startMins = e.startTime ? parseTimeToMinutes(e.startTime) : parseTimeToMinutes(e.time)
        const endMins = e.endTime ? parseTimeToMinutes(e.endTime) : startMins + 60
        if (currentMinutes >= startMins && currentMinutes < endMins) {
          return {
            ...e,
            startTimeParsed: startMins,
            endTimeParsed: endMins,
            startTimeFormatted: e.startTime || e.time.split("-")[0]?.trim() || e.time,
            endTimeFormatted: e.endTime || e.time.split("-")[1]?.trim() || "",
          }
        }
      }
      return null
    })()

    const upcoming = ongoing ? [ongoing, ...enriched] : enriched

    return NextResponse.json({
      ongoing: ongoing || null,
      upcoming: upcoming.slice(0, 10),
    })
  } catch (error) {
    console.error("Upcoming classes error:", error)
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  }
}
