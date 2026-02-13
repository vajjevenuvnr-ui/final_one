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
    const category = searchParams.get("category")
    const upcoming = searchParams.get("upcoming") === "true"
    const past = searchParams.get("past") === "true"

    const where: { category?: string } = {}
    if (category && category !== "all") where.category = category

    let events = await prisma.event.findMany({
      where,
      orderBy: { createdAt: "desc" },
    })

    if (upcoming) {
      const now = new Date()
      events = events.filter((e) => {
        const eventDate = new Date(e.date + "T" + (e.time || "00:00"))
        return eventDate >= now
      })
    } else if (past) {
      const now = new Date()
      events = events.filter((e) => {
        const eventDate = new Date(e.date + "T" + (e.time || "00:00"))
        return eventDate < now
      })
    }

    return NextResponse.json(events)
  } catch (error) {
    console.error("Events GET error:", error)
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { title, description, date, time, location, category, imageUrl, organizer } = body
    if (!title || !date || !location || !category || !organizer) {
      return NextResponse.json(
        { error: "Missing required fields: title, date, location, category, organizer" },
        { status: 400 }
      )
    }
    const event = await prisma.event.create({
      data: {
        title,
        description: description ?? "",
        date,
        time: time ?? "",
        location,
        category,
        imageUrl: imageUrl ?? null,
        organizer,
      },
    })
    return NextResponse.json(event, { status: 201 })
  } catch (error) {
    console.error("Events POST error:", error)
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: "Event ID required" }, { status: 400 })
    const event = await prisma.event.update({
      where: { id },
      data,
    })
    return NextResponse.json(event)
  } catch (error) {
    console.error("Events PUT error:", error)
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 })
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
    if (!id) return NextResponse.json({ error: "Event ID required" }, { status: 400 })
    await prisma.event.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Events DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 })
  }
}
