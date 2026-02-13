import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createToken } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, name, role, year, branch, department, enrollmentNumber, phone } = body

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Email, password, and name are required" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const normalizedRole: string =
      typeof role === "string" && role.trim().length > 0 ? role : "Student"
    const roleLower = normalizedRole.toLowerCase()

    let initialDepartment: string | null = department ?? null
    if (!initialDepartment) {
      if (roleLower === "admin" || roleLower === "staff") initialDepartment = "admin"
      else if (roleLower === "maintenance") initialDepartment = "maintenance"
      else if (roleLower === "security") initialDepartment = "security"
    }

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: normalizedRole,
        department: initialDepartment,
        year: year || null,
        branch: branch || null,
        enrollmentNumber: enrollmentNumber || null,
        phone: phone || null,
      },
    })

    let token
    try {
      token = await createToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    })
    } catch (tokenError) {
      console.error("Token creation error:", tokenError)
      // Delete the user we just created since we can't complete signup
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {})
      return NextResponse.json(
        { error: "Failed to create account" },
        { status: 500 }
      )
    }

    const response = NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      token,
    })

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Signup error:", error)
    const message = error instanceof Error ? error.message : "Unknown error"
    // Return specific error for unique constraint (email already exists)
    if (message.includes("Unique") || message.includes("UNIQUE") || message.includes("unique")) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: process.env.NODE_ENV === "development" ? message : "Failed to create account" },
      { status: 500 }
    )
  }
}
