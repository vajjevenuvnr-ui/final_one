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
    const id = searchParams.get("id")
    const category = searchParams.get("category")
    const page = parseInt(searchParams.get("page") ?? "1", 10)
    const limit = parseInt(searchParams.get("limit") ?? "20", 10)
    const skip = (page - 1) * limit

    if (id) {
      const club = await prisma.club.findUnique({ where: { id } })
      if (!club) return NextResponse.json({ error: "Club not found" }, { status: 404 })
      return NextResponse.json(club)
    }

    const where: { category?: string } = {}
    if (category && category !== "all") where.category = category

    const [clubs, total] = await Promise.all([
      prisma.club.findMany({ where, orderBy: { createdAt: "desc" }, skip, take: limit }),
      prisma.club.count({ where }),
    ])

    return NextResponse.json({ clubs, total, page, limit })
  } catch (error) {
    console.error("Clubs GET error:", error)
    return NextResponse.json({ error: "Failed to fetch clubs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { name, description, category, president, faculty, imageUrl, members } = body
    if (!name || !category || !president || !faculty) {
      return NextResponse.json(
        { error: "Missing required fields: name, category, president, faculty" },
        { status: 400 }
      )
    }
    const club = await prisma.club.create({
      data: {
        name,
        description: description ?? "",
        category,
        president,
        faculty,
        imageUrl: imageUrl ?? null,
        members: members ?? 0,
      },
    })
    return NextResponse.json(club, { status: 201 })
  } catch (error) {
    console.error("Clubs POST error:", error)
    return NextResponse.json({ error: "Failed to create club" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { id, ...data } = body
    if (!id) return NextResponse.json({ error: "Club ID required" }, { status: 400 })
    const club = await prisma.club.update({
      where: { id },
      data,
    })
    return NextResponse.json(club)
  } catch (error) {
    console.error("Clubs PUT error:", error)
    return NextResponse.json({ error: "Failed to update club" }, { status: 500 })
  }
}
