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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get("year")
    const branch = searchParams.get("branch")
    const semester = searchParams.get("semester")

    const where: { year?: string; branch?: string; semester?: string } = {}
    if (year) where.year = year
    if (branch) where.branch = branch
    if (semester) where.semester = semester

    const syllabus = await prisma.syllabus.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(syllabus)
  } catch (error) {
    console.error("Syllabus GET error:", error)
    return NextResponse.json({ error: "Failed to fetch syllabus" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { year, branch, semester, subject, pdfUrl } = body
    if (!year || !branch || !semester || !subject || !pdfUrl) {
      return NextResponse.json(
        { error: "Missing required fields: year, branch, semester, subject, pdfUrl" },
        { status: 400 }
      )
    }
    const syllabus = await prisma.syllabus.create({
      data: { year, branch, semester, subject, pdfUrl },
    })
    return NextResponse.json(syllabus, { status: 201 })
  } catch (error) {
    console.error("Syllabus POST error:", error)
    return NextResponse.json({ error: "Failed to upload syllabus" }, { status: 500 })
  }
}
