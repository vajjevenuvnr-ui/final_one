import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        emailNotifications: true,
        pushNotifications: true,
        dailySummary: true,
        maintenanceUpdates: true,
        theme: true,
        compactMode: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      email,
      department,
      emailNotifications,
      pushNotifications,
      dailySummary,
      maintenanceUpdates,
      theme,
      compactMode,
    } = body

    const existing = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { role: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const role = (existing.role || "").toLowerCase()

    // Server-side role–department validation and normalization
    let normalizedDepartment: string | null | undefined = department

    if (role === "student") {
      if (department !== null && department !== undefined) {
        return NextResponse.json(
          { error: "Students cannot have a department." },
          { status: 400 }
        )
      }
      normalizedDepartment = null
    } else if (role === "maintenance") {
      if (department && department !== "maintenance") {
        return NextResponse.json(
          { error: "Maintenance users must belong to the Maintenance department." },
          { status: 400 }
        )
      }
      normalizedDepartment = "maintenance"
    } else if (role === "security") {
      if (department && department !== "security") {
        return NextResponse.json(
          { error: "Security users must belong to the Security department." },
          { status: 400 }
        )
      }
      normalizedDepartment = "security"
    } else if (role === "admin" || role === "staff") {
      if (!department || !["admin", "it"].includes(department)) {
        return NextResponse.json(
          { error: "Admin and Staff must belong to Administration or IT Department." },
          { status: 400 }
        )
      }
      normalizedDepartment = department
    }

    const data: Record<string, unknown> = {}
    if (name !== undefined) data.name = name
    if (email !== undefined) data.email = email
    if (normalizedDepartment !== undefined) data.department = normalizedDepartment
    if (emailNotifications !== undefined) data.emailNotifications = emailNotifications
    if (pushNotifications !== undefined) data.pushNotifications = pushNotifications
    if (dailySummary !== undefined) data.dailySummary = dailySummary
    if (maintenanceUpdates !== undefined) data.maintenanceUpdates = maintenanceUpdates
    if (theme !== undefined) data.theme = theme
    if (compactMode !== undefined) data.compactMode = compactMode

    const user = await prisma.user.update({
      where: { id: payload.userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        emailNotifications: true,
        pushNotifications: true,
        dailySummary: true,
        maintenanceUpdates: true,
        theme: true,
        compactMode: true,
      },
    })

    return NextResponse.json({ user })
  } catch (error) {
    console.error("User update error:", error)
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    )
  }
}

