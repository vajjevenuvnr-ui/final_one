"use client"

import { useState, useEffect } from "react"
import { UserCheck } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

interface SubjectSummary {
  subject: string
  percentage: number
}

export function AttendanceSummary() {
  const [summary, setSummary] = useState<SubjectSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/attendance", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setSummary(data.summary ?? []))
      .catch(() => setSummary([]))
      .finally(() => setLoading(false))
  }, [])

  const avgPct =
    summary.length > 0
      ? Math.round(
          summary.reduce((a, s) => a + s.percentage, 0) / summary.length
        )
      : 0

  const getColor = (p: number) =>
    p >= 75 ? "text-green-600" : p >= 65 ? "text-amber-600" : "text-red-600"

  if (loading || summary.length === 0) {
    return (
      <Card className="transition-all hover:border-primary/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <UserCheck className="size-4 text-primary" />
            </div>
            Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading..." : "No attendance data yet"}
          </p>
          <Link href="/dashboard/attendance" className="text-sm text-primary hover:underline mt-2 inline-block">
            View details
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="transition-all hover:border-primary/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <UserCheck className="size-4 text-primary" />
          </div>
          Attendance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className={`text-2xl font-bold ${getColor(avgPct)}`}>{avgPct}%</p>
        <p className="text-xs text-muted-foreground mb-3">Overall average</p>
        <ul className="space-y-1">
          {summary.slice(0, 4).map((s) => (
            <li key={s.subject} className="flex justify-between text-sm">
              <span className="truncate max-w-[120px]">{s.subject}</span>
              <span className={getColor(s.percentage)}>{s.percentage}%</span>
            </li>
          ))}
        </ul>
        <Link href="/dashboard/attendance" className="text-sm text-primary hover:underline mt-2 inline-block">
          View all
        </Link>
      </CardContent>
    </Card>
  )
}
