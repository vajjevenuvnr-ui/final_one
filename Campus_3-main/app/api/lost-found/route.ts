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

export async function GET() {
  try {
    const items = await prisma.lostAndFound.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(items)
  } catch (error) {
    console.error("Lost and Found GET error:", error)
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { itemName, description, imageUrl, dateFound, location, contact } = body
    if (!itemName || !dateFound || !location) {
      return NextResponse.json(
        { error: "Missing required fields: itemName, dateFound, location" },
        { status: 400 }
      )
    }
    const item = await prisma.lostAndFound.create({
      data: {
        itemName,
        description: description ?? "",
        imageUrl: imageUrl ?? null,
        dateFound,
        location,
        contact: contact ?? null,
      },
    })
    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error("Lost and Found POST error:", error)
    return NextResponse.json({ error: "Failed to create" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthUser()
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Admin only" }, { status: 403 })
    }
    const body = await request.json()
    const { id, itemName, description, imageUrl, dateFound, location, contact, status } = body
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 })
    const data: Record<string, unknown> = {}
    if (itemName != null) data.itemName = itemName
    if (description != null) data.description = description
    if (imageUrl != null) data.imageUrl = imageUrl
    if (dateFound != null) data.dateFound = dateFound
    if (location != null) data.location = location
    if (contact != null) data.contact = contact
    if (status != null) data.status = status
    const item = await prisma.lostAndFound.update({
      where: { id },
      data,
    })
    return NextResponse.json(item)
  } catch (error) {
    console.error("Lost and Found PUT error:", error)
    return NextResponse.json({ error: "Failed to update" }, { status: 500 })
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
    await prisma.lostAndFound.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Lost and Found DELETE error:", error)
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 })
  }
}
