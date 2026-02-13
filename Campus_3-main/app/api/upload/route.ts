import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { verifyToken } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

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

function isFaculty(user: { role: string } | null) {
  const r = user?.role?.toLowerCase()
  return r === "admin" || r === "faculty"
}

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")
const MAX_PDF = 10 * 1024 * 1024
const MAX_IMAGE = 5 * 1024 * 1024

export async function POST(request: Request) {
  try {
    const user = await getAuthUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const subdir = (formData.get("subdir") as string) || "uploads"
    const type = (formData.get("type") as string) || "image"

    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 })

    const allowedSubdirs = ["syllabus", "papers", "events", "clubs", "placements", "uploads"]
    if (!allowedSubdirs.includes(subdir)) {
      return NextResponse.json({ error: "Invalid subdir" }, { status: 400 })
    }

    if (type === "pdf") {
      if (file.type !== "application/pdf")
        return NextResponse.json({ error: "Only PDF allowed" }, { status: 400 })
      if (file.size > MAX_PDF)
        return NextResponse.json({ error: "PDF must be under 10MB" }, { status: 400 })
    } else {
      const imgTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
      if (!imgTypes.includes(file.type))
        return NextResponse.json({ error: "Only images allowed" }, { status: 400 })
      if (file.size > MAX_IMAGE)
        return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 })
    }

    const dir = path.join(UPLOAD_DIR, subdir)
    await mkdir(dir, { recursive: true })
    const ext = path.extname(file.name) || (type === "pdf" ? ".pdf" : ".jpg")
    const filename = `${subdir}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`
    const filepath = path.join(dir, filename)
    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(filepath, buffer)
    const url = `/uploads/${subdir}/${filename}`

    return NextResponse.json({ url })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
