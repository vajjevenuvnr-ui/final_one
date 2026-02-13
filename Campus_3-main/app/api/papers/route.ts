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

function isAdminOrFaculty(user: { role: string } | null) {
  const r = user?.role?.toLowerCase()
  return r === "admin" || r === "faculty"
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get("year")
    const branch = searchParams.get("branch")
    const semester = searchParams.get("semester")
    const examType = searchParams.get("examType")
    const subject = searchParams.get("subject")
    const page = parseInt(searchParams.get("page") ?? "1", 10)
    const limit = parseInt(searchParams.get("limit") ?? "10", 10)
    const skip = (page - 1) * limit

    const where: Record<string, string | object> = {}
    if (year) where.year = year
    if (branch) where.branch = branch
    if (semester) where.semester = semester
    if (examType) where.examType = examType
    if (subject) where.subject = { contains: subject }

    const [papers, total] = await Promise.all([
      prisma.previousPaper.findMany({
        where: Object.keys(where).length ? where : undefined,
        orderBy: { uploadedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.previousPaper.count({
        where: Object.keys(where).length ? where : undefined,
      }),
    ])

    return NextResponse.json({ papers, total, page, limit })
  } catch (error) {
    console.error("Papers GET error:", error)
    return NextResponse.json({ error: "Failed to fetch papers" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdminOrFaculty(user)) {
      return NextResponse.json({ error: "Admin or faculty only" }, { status: 403 })
    }
    const body = await request.json()
    const { year, branch, semester, subject, examType, pdfUrl } = body
    if (!year || !branch || !semester || !subject || !examType || !pdfUrl) {
      return NextResponse.json(
        { error: "Missing required fields: year, branch, semester, subject, examType, pdfUrl" },
        { status: 400 }
      )
    }
    const paper = await prisma.previousPaper.create({
      data: { year, branch, semester, subject, examType, pdfUrl },
    })
    return NextResponse.json(paper, { status: 201 })
  } catch (error) {
    console.error("Papers POST error:", error)
    return NextResponse.json({ error: "Failed to upload paper" }, { status: 500 })
  }
}
