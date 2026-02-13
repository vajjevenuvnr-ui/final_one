"use client"

import { useState, useEffect } from "react"
import { ClipboardList } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

interface TimetableEntry {
  id: string
  day: string
  time: string
  subject: string
  faculty: string
  room: string
}

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]

export function TodaysTimetable() {
  const [entries, setEntries] = useState<TimetableEntry[]>([])

  useEffect(() => {
    fetch("/api/timetable", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        const today = DAY_NAMES[new Date().getDay()]
        setEntries(list.filter((e: TimetableEntry) => e.day.toLowerCase() === today))
      })
      .catch(() => setEntries([]))
  }, [])

  if (entries.length === 0) {
    return (
      <Card className="transition-all hover:border-primary/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ClipboardList className="size-4 text-primary" />
            </div>
            Today&apos;s Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No classes today</p>
          <Link href="/dashboard/timetable" className="text-sm text-primary hover:underline mt-2 inline-block">
            View full timetable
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
            <ClipboardList className="size-4 text-primary" />
          </div>
          Today&apos;s Schedule
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {entries.slice(0, 5).map((e) => (
            <li key={e.id} className="flex justify-between text-sm py-2 border-b last:border-0">
              <div>
                <p className="font-medium">{e.subject}</p>
                <p className="text-xs text-muted-foreground">{e.faculty} • {e.room}</p>
              </div>
              <span className="text-muted-foreground text-xs">{e.time}</span>
            </li>
          ))}
        </ul>
        <Link href="/dashboard/timetable" className="text-sm text-primary hover:underline mt-2 inline-block">
          View all
        </Link>
      </CardContent>
    </Card>
  )
}
