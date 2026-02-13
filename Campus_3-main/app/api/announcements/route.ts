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
    const user = await getAuthUser()
    const role = user?.role ?? "All"
    const { searchParams } = new URL(request.url)
    const priority = searchParams.get("priority")
    const targetRole = searchParams.get("targetRole")
    const limit = parseInt(searchParams.get("limit") ?? "50", 10)

    const where: { priority?: string; targetRole?: string | null } = {}
    if (priority && priority !== "all") where.priority = priority
    if (targetRole && targetRole !== "all") where.targetRole = targetRole

    let announcements = await prisma.announcement.findMany({
      where: Object.keys(where).length ? where : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    })

    // Resolve createdBy to user name
    const userIds = [...new Set(announcements.map((a) => a.createdBy))]
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true },
    })
    const userMap = Object.fromEntries(users.map((u) => [u.id, u.name]))

    announcements = announcements.map((a) => ({
      ...a,
      createdByName: userMap[a.createdBy] ?? "Admin",
    }))

    // Filter by target role: All, or user's role
    announcements = announcements.filter(
      (a) => !a.targetRole || a.targetRole === "All" || a.targetRole.toLowerCase() === role.toLowerCase()
    )

    return NextResponse.json(announcements)
  } catch (error) {
    console.error("Announcements GET error:", error)
    return NextResponse.json({ error: "Failed to fetch announcements" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { title, content, priority, targetRole, expiresAt } = body
    if (!title || !content || !priority) {
      return NextResponse.json(
        { error: "Missing required fields: title, content, priority" },
        { status: 400 }
      )
    }
    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        priority,
        targetRole: targetRole ?? "All",
        createdBy: user!.id,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    })
    return NextResponse.json(announcement, { status: 201 })
  } catch (error) {
    console.error("Announcements POST error:", error)
    return NextResponse.json({ error: "Failed to create announcement" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { id, title, content, priority, targetRole, expiresAt } = body
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 })
    const announcement = await prisma.announcement.update({
      where: { id },
      data: {
        ...(title != null && { title }),
        ...(content != null && { content }),
        ...(priority != null && { priority }),
        ...(targetRole != null && { targetRole }),
        ...(expiresAt != null && { expiresAt: new Date(expiresAt) }),
      },
    })
    return NextResponse.json(announcement)
  } catch (error) {
    console.error("Announcements PUT error:", error)
    return NextResponse.json({ error: "Failed to update announcement" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 })
    await prisma.announcement.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Announcements DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete announcement" }, { status: 500 })
  }
}
