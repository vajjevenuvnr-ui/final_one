/**
 * Chat service - role-based system prompts and context extraction
 * Integrates with OpenAI/Claude when API keys are configured
 */

export type UserRole = "student" | "staff" | "admin" | "faculty"

export const SYSTEM_PROMPTS: Record<UserRole, string> = {
  student:
    "You are a helpful campus assistant for students. Help with timetable, attendance, complaints, syllabus, events, clubs, and campus resources. Be concise and friendly. When users ask about specific data, guide them to the relevant page (e.g., /timetable, /attendance, /complaints).",
  staff:
    "You are a helpful campus assistant for staff. Help with assigned tasks, complaint updates, classroom utilization, and maintenance requests. Guide users to /complaints and /classrooms for relevant actions.",
  admin:
    "You are a helpful campus admin assistant. Help with announcements, analytics, user management, and system oversight. Guide users to the appropriate admin pages.",
  faculty:
    "You are a helpful campus assistant for faculty. Help with attendance marking, timetable, teaching schedules, and student queries. Guide users to /attendance and /timetable.",
}

export function getSystemPrompt(role: string): string {
  const r = (role || "student").toLowerCase()
  return SYSTEM_PROMPTS[(r as UserRole)] ?? SYSTEM_PROMPTS.student
}

export function extractIntent(message: string): string[] {
  const q = message.toLowerCase()
  const intents: string[] = []
  if (q.includes("timetable") || q.includes("schedule")) intents.push("timetable")
  if (q.includes("attendance") || q.includes("present")) intents.push("attendance")
  if (q.includes("complaint") || q.includes("issue")) intents.push("complaints")
  if (q.includes("event")) intents.push("events")
  if (q.includes("syllabus") || q.includes("subject")) intents.push("syllabus")
  if (q.includes("announcement")) intents.push("announcements")
  if (q.includes("club")) intents.push("clubs")
  return intents
}

export const QUICK_ACTIONS = [
  { label: "View Timetable", path: "/timetable", intent: "timetable" },
  { label: "Check Attendance", path: "/attendance", intent: "attendance" },
  { label: "Submit Complaint", path: "/complaints", intent: "complaints" },
  { label: "Upcoming Events", path: "/events", intent: "events" },
  { label: "Syllabus", path: "/syllabus", intent: "syllabus" },
]
