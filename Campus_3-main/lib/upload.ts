import { writeFile, mkdir } from "fs/promises"
import path from "path"

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")
const MAX_PDF_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_PDF_TYPES = ["application/pdf"]
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]

function generateFilename(original: string, prefix: string): string {
  const ext = path.extname(original) || ".bin"
  const base = path.basename(original, ext).replace(/[^a-zA-Z0-9-_]/g, "_")
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  return `${prefix}-${base}-${unique}${ext}`
}

export async function ensureUploadDir(subdir: string): Promise<string> {
  const dir = path.join(UPLOAD_DIR, subdir)
  await mkdir(dir, { recursive: true })
  return dir
}

export interface UploadResult {
  success: boolean
  path?: string
  url?: string
  error?: string
}

export async function uploadPDF(
  file: File,
  subdir: "syllabus" | "papers" = "syllabus"
): Promise<UploadResult> {
  if (!ALLOWED_PDF_TYPES.includes(file.type)) {
    return { success: false, error: "Only PDF files are allowed" }
  }
  if (file.size > MAX_PDF_SIZE) {
    return { success: false, error: "PDF must be under 10MB" }
  }
  const dir = await ensureUploadDir(subdir)
  const filename = generateFilename(file.name, subdir)
  const filepath = path.join(dir, filename)
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(filepath, buffer)
  const url = `/uploads/${subdir}/${filename}`
  return { success: true, path: filepath, url }
}

export async function uploadImage(
  file: File,
  subdir: "events" | "clubs" | "placements" = "events"
): Promise<UploadResult> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { success: false, error: "Only JPEG, PNG, WebP, GIF images are allowed" }
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return { success: false, error: "Image must be under 5MB" }
  }
  const dir = await ensureUploadDir(subdir)
  const filename = generateFilename(file.name, subdir)
  const filepath = path.join(dir, filename)
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(filepath, buffer)
  const url = `/uploads/${subdir}/${filename}`
  return { success: true, path: filepath, url }
}

export function validateFile(
  file: File,
  type: "pdf" | "image"
): { valid: boolean; error?: string } {
  if (type === "pdf") {
    if (!ALLOWED_PDF_TYPES.includes(file.type))
      return { valid: false, error: "Only PDF files allowed" }
    if (file.size > MAX_PDF_SIZE)
      return { valid: false, error: "PDF must be under 10MB" }
  } else {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type))
      return { valid: false, error: "Only JPEG, PNG, WebP, GIF allowed" }
    if (file.size > MAX_IMAGE_SIZE)
      return { valid: false, error: "Image must be under 5MB" }
  }
  return { valid: true }
}
