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
    select: { id: true, role: true },
  })
  return user
}

function isAdmin(user: { role: string } | null) {
  return user?.role?.toLowerCase() === "admin"
}

function isAdminOrTeacher(user: { role: string } | null) {
  const r = user?.role?.toLowerCase()
  return r === "admin" || r === "teacher"
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || user.id

    const [byUser, bySection] = await Promise.all([
      prisma.timetable.findMany({
        where: { userId },
        orderBy: [{ day: "asc" }, { startTime: "asc" }, { time: "asc" }],
      }),
      prisma.timetable.findMany({
        where: { userId: null },
        orderBy: [{ day: "asc" }, { startTime: "asc" }, { time: "asc" }],
      }),
    ])

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { branch: true, year: true },
    })

    const sectionFiltered = bySection.filter((e) => {
      if (e.branch && fullUser?.branch && e.branch !== fullUser.branch) return false
      if (e.year && fullUser?.year && e.year !== fullUser.year) return false
      return true
    })

    const ids = new Set(byUser.map((e) => e.id))
    const merged = [...byUser, ...sectionFiltered.filter((e) => !ids.has(e.id))]
    merged.sort((a, b) => {
      const d = (a.day || "").localeCompare(b.day || "")
      if (d !== 0) return d
      const ta = a.startTime || a.time
      const tb = b.startTime || b.time
      return (ta || "").localeCompare(tb || "")
    })

    return NextResponse.json(merged)
  } catch (error) {
    console.error("Timetable GET error:", error)
    return NextResponse.json({ error: "Failed to fetch timetable" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdminOrTeacher(user)) {
      return NextResponse.json({ error: "Admin or Teacher only" }, { status: 403 })
    }
    const body = await request.json()
    const { userId, branch, year, semester, day, period, subject, faculty, room, block, time, startTime, endTime } = body
    if (!day || !period || !subject || !faculty || !room || !time) {
      return NextResponse.json(
        { error: "Missing required fields: day, period, subject, faculty, room, time" },
        { status: 400 }
      )
    }
    const entry = await prisma.timetable.create({
      data: {
        userId: userId ?? null,
        branch: branch ?? null,
        year: year ?? null,
        semester: semester ?? null,
        day,
        period,
        subject,
        faculty,
        room,
        block: block ?? null,
        time,
        startTime: startTime ?? null,
        endTime: endTime ?? null,
      },
    })
    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    console.error("Timetable POST error:", error)
    return NextResponse.json({ error: "Failed to create timetable entry" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { id, day, period, subject, faculty, room, time, branch, year, semester, block, startTime, endTime } = body
    if (!id) return NextResponse.json({ error: "Entry ID required" }, { status: 400 })
    const data: Record<string, unknown> = {}
    if (day != null) data.day = day
    if (period != null) data.period = period
    if (subject != null) data.subject = subject
    if (faculty != null) data.faculty = faculty
    if (room != null) data.room = room
    if (time != null) data.time = time
    if (branch != null) data.branch = branch
    if (year != null) data.year = year
    if (semester != null) data.semester = semester
    if (block != null) data.block = block
    if (startTime != null) data.startTime = startTime
    if (endTime != null) data.endTime = endTime
    const entry = await prisma.timetable.update({
      where: { id },
      data,
    })
    return NextResponse.json(entry)
  } catch (error) {
    console.error("Timetable PUT error:", error)
    return NextResponse.json({ error: "Failed to update timetable" }, { status: 500 })
  }
}
