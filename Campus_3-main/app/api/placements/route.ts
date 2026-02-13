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
    const recent = searchParams.get("recent") === "true"
    const limit = parseInt(searchParams.get("limit") ?? "50", 10)

    let placements = await prisma.placement.findMany({
      orderBy: { date: "desc" },
      take: limit,
    })

    if (recent) {
      const sixMonthsAgo = new Date()
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
      placements = placements.filter((p) => new Date(p.date) >= sixMonthsAgo)
    }

    return NextResponse.json(placements)
  } catch (error) {
    console.error("Placements GET error:", error)
    return NextResponse.json({ error: "Failed to fetch placements" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { companyName, studentName, package: pkg, branch, year, role, imageUrl } = body
    if (!companyName || !studentName || pkg == null || !branch || !year || !role) {
      return NextResponse.json(
        { error: "Missing required fields: companyName, studentName, package, branch, year, role" },
        { status: 400 }
      )
    }
    const placement = await prisma.placement.create({
      data: {
        companyName,
        studentName,
        package: Number(pkg),
        branch,
        year,
        role,
        imageUrl: imageUrl ?? null,
      },
    })
    return NextResponse.json(placement, { status: 201 })
  } catch (error) {
    console.error("Placements POST error:", error)
    return NextResponse.json({ error: "Failed to add placement" }, { status: 500 })
  }
}
