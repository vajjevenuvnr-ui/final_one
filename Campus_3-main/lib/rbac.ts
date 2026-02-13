/**
 * Role-Based Access Control helpers
 * Roles: Admin, Student (and optionally Staff, Faculty)
 */

export function isAdmin(role: string | undefined | null): boolean {
  return role?.toLowerCase() === "admin"
}

export function isStudent(role: string | undefined | null): boolean {
  return role?.toLowerCase() === "student"
}

export function canEditTimetable(role: string | undefined | null): boolean {
  return isAdmin(role)
}

export function canEditSyllabus(role: string | undefined | null): boolean {
  return isAdmin(role)
}

export function canEditAttendance(role: string | undefined | null): boolean {
  return isAdmin(role)
}

export function canManageLostAndFound(role: string | undefined | null): boolean {
  return isAdmin(role)
}
