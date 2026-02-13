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

function isFaculty(user: { role: string } | null) {
  const r = user?.role?.toLowerCase()
  return r === "faculty" || r === "admin" || r === "teacher"
}

export async function GET(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId") || user.id

    const records = await prisma.attendance.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    })

    // Group by subject and calculate percentages
    const bySubject = records.reduce<
      Record<
        string,
        { total: number; attended: number; dates: { date: string; status: string }[] }
      >
    >((acc, r) => {
      if (!acc[r.subject]) {
        acc[r.subject] = { total: 0, attended: 0, dates: [] }
      }
      acc[r.subject].total += r.totalClasses
      acc[r.subject].attended += r.attendedClasses
      acc[r.subject].dates.push({
        date: r.date.toISOString().split("T")[0],
        status: r.status,
      })
      return acc
    }, {})

    const summary = Object.entries(bySubject).map(([subject, data]) => ({
      subject,
      totalClasses: data.total,
      attendedClasses: data.attended,
      percentage: data.total > 0 ? Math.round((data.attended / data.total) * 100) : 0,
      dates: data.dates,
    }))

    return NextResponse.json({ records, summary })
  } catch (error) {
    console.error("Attendance GET error:", error)
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isFaculty(user)) {
      return NextResponse.json({ error: "Faculty only" }, { status: 403 })
    }
    const body = await request.json()
    const { userId, subject, status, totalClasses, attendedClasses } = body
    if (!userId || !subject || !status) {
      return NextResponse.json(
        { error: "Missing required fields: userId, subject, status" },
        { status: 400 }
      )
    }
    const total = totalClasses ?? 1
    const attended = attendedClasses ?? (status === "Present" ? 1 : 0)
    const percentage = total > 0 ? (attended / total) * 100 : 0
    const record = await prisma.attendance.create({
      data: {
        userId,
        subject,
        status,
        totalClasses: total,
        attendedClasses: attended,
        percentage,
      },
    })
    return NextResponse.json(record, { status: 201 })
  } catch (error) {
    console.error("Attendance POST error:", error)
    return NextResponse.json({ error: "Failed to mark attendance" }, { status: 500 })
  }
}
