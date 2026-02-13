"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/dashboard/header"
import { BackToDashboard } from "@/components/dashboard/back-to-dashboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BookOpen, UserCheck, BarChart3 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"]
const BRANCHES = ["CSE", "ECE", "MECH", "Civil", "EEE", "IT"]
const YEARS = ["First", "Second", "Third", "Fourth"]

export default function TeacherDashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  useEffect(() => {
    if (user && user.role?.toLowerCase() !== "teacher" && user.role?.toLowerCase() !== "admin") {
      router.replace("/dashboard")
    }
  }, [user, router])
  const [bookForm, setBookForm] = useState({
    day: "",
    period: "",
    subject: "",
    faculty: user?.name ?? "",
    room: "",
    block: "",
    branch: "",
    year: "",
    startTime: "",
    endTime: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [performance, setPerformance] = useState<{ subject: string; avg: number; count: number }[]>([])

  useEffect(() => {
    fetch("/api/attendance", { credentials: "include" })
      .then((res) => res.ok ? res.json() : { summary: [] })
      .then((data) => {
        const s = data.summary ?? []
        const bySubject: Record<string, { total: number; sum: number }> = {}
        for (const item of s) {
          if (!bySubject[item.subject]) bySubject[item.subject] = { total: 0, sum: 0 }
          bySubject[item.subject].total += item.attendedClasses
          bySubject[item.subject].sum += item.totalClasses
        }
        setPerformance(
          Object.entries(bySubject).map(([subject, d]) => ({
            subject,
            avg: d.sum > 0 ? Math.round((d.total / d.sum) * 100) : 0,
            count: d.sum,
          }))
        )
      })
      .catch(() => setPerformance([]))
  }, [])

  const handleBookClass = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const time = `${bookForm.startTime}-${bookForm.endTime}`
      const res = await fetch("/api/timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          day: bookForm.day,
          period: bookForm.period,
          subject: bookForm.subject,
          faculty: bookForm.faculty,
          room: bookForm.room,
          block: bookForm.block || null,
          branch: bookForm.branch || null,
          year: bookForm.year || null,
          time,
          startTime: bookForm.startTime,
          endTime: bookForm.endTime,
        }),
      })
      if (res.ok) {
        setBookForm({
          day: "",
          period: "",
          subject: "",
          faculty: user?.name ?? "",
          room: "",
          block: "",
          branch: "",
          year: "",
          startTime: "",
          endTime: "",
        })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Header
        title="Teacher Dashboard"
        description="Book classes, mark attendance, view student performance"
      />
      <div className="p-4 lg:p-6 space-y-6">
        <BackToDashboard className="mb-4" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="size-5 text-primary" />
                Book Class
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBookClass} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Day</Label>
                    <Select value={bookForm.day} onValueChange={(v) => setBookForm((f) => ({ ...f, day: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Period</Label>
                    <Input
                      value={bookForm.period}
                      onChange={(e) => setBookForm((f) => ({ ...f, period: e.target.value }))}
                      placeholder="1, 2, 3..."
                    />
                  </div>
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    value={bookForm.subject}
                    onChange={(e) => setBookForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder="Data Structures"
                    required
                  />
                </div>
                <div>
                  <Label>Faculty</Label>
                  <Input
                    value={bookForm.faculty}
                    onChange={(e) => setBookForm((f) => ({ ...f, faculty: e.target.value }))}
                    placeholder="Prof. Name"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Room</Label>
                    <Input
                      value={bookForm.room}
                      onChange={(e) => setBookForm((f) => ({ ...f, room: e.target.value }))}
                      placeholder="CR101"
                      required
                    />
                  </div>
                  <div>
                    <Label>Block</Label>
                    <Input
                      value={bookForm.block}
                      onChange={(e) => setBookForm((f) => ({ ...f, block: e.target.value }))}
                      placeholder="Block A"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Branch</Label>
                    <Select value={bookForm.branch} onValueChange={(v) => setBookForm((f) => ({ ...f, branch: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Section" />
                      </SelectTrigger>
                      <SelectContent>
                        {BRANCHES.map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Year</Label>
                    <Select value={bookForm.year} onValueChange={(v) => setBookForm((f) => ({ ...f, year: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent>
                        {YEARS.map((y) => (
                          <SelectItem key={y} value={y}>{y}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={bookForm.startTime}
                      onChange={(e) => setBookForm((f) => ({ ...f, startTime: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={bookForm.endTime}
                      onChange={(e) => setBookForm((f) => ({ ...f, endTime: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Booking..." : "Book Class"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="size-5 text-primary" />
                  Mark Attendance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Mark attendance for your classes. Use the attendance page to record student presence.
                </p>
                <Button asChild>
                  <Link href="/dashboard/attendance">Go to Attendance</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="size-5 text-primary" />
                  Student Performance (Attendance)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {performance.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No attendance data yet.</p>
                ) : (
                  <div className="space-y-3">
                    {performance.map((p) => (
                      <div key={p.subject} className="flex justify-between items-center">
                        <span className="font-medium">{p.subject}</span>
                        <span className={p.avg >= 75 ? "text-green-600" : p.avg >= 65 ? "text-amber-600" : "text-red-600"}>
                          {p.avg}% avg ({p.count} classes)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
