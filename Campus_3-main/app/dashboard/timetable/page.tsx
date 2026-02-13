"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/dashboard/header"
import { TimetableGrid } from "@/components/timetable/timetable-grid"
import { BackToDashboard } from "@/components/dashboard/back-to-dashboard"
import { canEditTimetable } from "@/lib/rbac"

interface TimetableEntry {
  id: string
  day: string
  period: string
  subject: string
  faculty: string
  room: string
  time: string
}

export default function TimetablePage() {
  const { user } = useAuth()
  const [entries, setEntries] = useState<TimetableEntry[]>([])
  const [loading, setLoading] = useState(true)
  const canEdit = canEditTimetable(user?.role)

  useEffect(() => {
    fetch("/api/timetable", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setEntries(Array.isArray(data) ? data : []))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDownload = () => {
    window.print()
  }

  return (
    <>
      <Header
        title="Timetable"
        description={canEdit ? "Manage your weekly class schedule" : "Your weekly class schedule (View only)"}
      />
      <div className="p-4 lg:p-6">
        <div className="flex items-center justify-between mb-4">
          <BackToDashboard />
          {canEdit && (
            <span className="text-xs text-muted-foreground">Admin: Full edit access</span>
          )}
        </div>
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-64 bg-muted rounded-lg" />
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground rounded-lg border border-dashed">
            <p>No timetable found.</p>
            <p className="text-sm mt-2">
              {canEdit
                ? "Add timetable entries from the admin panel."
                : "Your timetable will appear here once it's added."}
            </p>
          </div>
        ) : (
          <TimetableGrid entries={entries} onDownload={canEdit ? handleDownload : undefined} />
        )}
      </div>
    </>
  )
}
