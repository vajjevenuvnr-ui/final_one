"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/dashboard/header"
import { AttendanceChart } from "@/components/attendance/attendance-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { exportToExcel, exportToPDF } from "@/lib/export"
import { BackToDashboard } from "@/components/dashboard/back-to-dashboard"
import { canEditAttendance } from "@/lib/rbac"

interface AttendanceSummary {
  subject: string
  totalClasses: number
  attendedClasses: number
  percentage: number
  dates: { date: string; status: string }[]
}

export default function AttendancePage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState<AttendanceSummary[]>([])
  const [loading, setLoading] = useState(true)
  const canEdit = canEditAttendance(user?.role)

  useEffect(() => {
    fetch("/api/attendance", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setSummary(data.summary ?? []))
      .catch(() => setSummary([]))
      .finally(() => setLoading(false))
  }, [])

  const getColor = (pct: number) => {
    if (pct >= 75) return "bg-green-500"
    if (pct >= 65) return "bg-yellow-500"
    return "bg-red-500"
  }

  const classesToMaintain75 = (attended: number, total: number) => {
    if (total === 0) return 0
    const required = Math.ceil(total * 0.75)
    return Math.max(0, required - attended)
  }

  return (
    <>
      <Header
        title="Attendance"
        description={canEdit ? "Manage attendance" : "View your attendance (View only)"}
      />
      <div className="p-4 lg:p-6 space-y-6">
        <BackToDashboard className="mb-4" />
        {summary.length > 0 && (
          <div className="flex justify-end gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={() => exportToPDF(summary.map((s) => `${s.subject}: ${s.percentage}% (${s.attendedClasses}/${s.totalClasses})`).join("\n"), "Attendance Report", "attendance-report")}>
              <Download className="size-4 mr-1" />
              Export PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToExcel(summary.map((s) => ({ subject: s.subject, percentage: s.percentage, attended: s.attendedClasses, total: s.totalClasses })), "Attendance", "attendance-report")}>
              <Download className="size-4 mr-1" />
              Export Excel
            </Button>
          </div>
        )}
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-48 bg-muted rounded-lg" />
          </div>
        ) : summary.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground rounded-lg border border-dashed">
            <p>No attendance records found.</p>
            <p className="text-sm mt-2">
              {canEdit ? "Mark attendance from the admin panel." : "Records will appear once faculty marks attendance."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Subject-wise Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <AttendanceChart summary={summary} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {summary.map((s) => (
                    <div key={s.subject}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{s.subject}</span>
                        <span>{s.percentage}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${getColor(s.percentage)}`}
                          style={{ width: `${s.percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-muted-foreground">
                          {s.attendedClasses} / {s.totalClasses} classes
                        </span>
                        {s.percentage < 75 && (
                          <span className="text-xs text-amber-600">
                            Need {classesToMaintain75(s.attendedClasses, s.totalClasses)} more for 75%
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Date-wise Records</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {summary.map((s) => (
                    <div key={s.subject}>
                      <h4 className="font-medium mb-2">{s.subject}</h4>
                      <div className="flex flex-wrap gap-2">
                        {s.dates.slice(0, 14).map((d) => (
                          <span
                            key={d.date}
                            className={`text-xs px-2 py-1 rounded ${
                              d.status === "Present"
                                ? "bg-green-500/20 text-green-700 dark:text-green-400"
                                : "bg-red-500/20 text-red-700 dark:text-red-400"
                            }`}
                          >
                            {d.date} ({d.status})
                          </span>
                        ))}
                        {s.dates.length > 14 && (
                          <span className="text-xs text-muted-foreground">
                            +{s.dates.length - 14} more
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </>
  )
}
