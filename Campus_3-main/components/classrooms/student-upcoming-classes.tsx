"use client"

import { useState, useEffect } from "react"
import { Clock, MapPin, User, BookOpen, Zap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface UpcomingClass {
  id: string
  subject: string
  faculty: string
  room: string
  block: string | null
  time: string
  startTimeFormatted?: string
  endTimeFormatted?: string
  startTimeParsed?: number
  endTimeParsed?: number
}

export function StudentUpcomingClasses() {
  const [ongoing, setOngoing] = useState<UpcomingClass | null>(null)
  const [upcoming, setUpcoming] = useState<UpcomingClass[]>([])
  const [loading, setLoading] = useState(true)
  const [nextIn, setNextIn] = useState<string | null>(null)

  const fetchData = () => {
    fetch("/api/timetable/upcoming", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : { ongoing: null, upcoming: [] }))
      .then((data) => {
        setOngoing(data.ongoing || null)
        setUpcoming(Array.isArray(data.upcoming) ? data.upcoming : [])
      })
      .catch(() => {
        setOngoing(null)
        setUpcoming([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (upcoming.length === 0) {
      setNextIn(null)
      return
    }
    const first = upcoming[0]
    const startMins = first.startTimeParsed ?? 0
    const now = new Date()
    const currentMins = now.getHours() * 60 + now.getMinutes()
    const diff = startMins - currentMins
    if (diff <= 0) {
      setNextIn(null)
      return
    }
    const h = Math.floor(diff / 60)
    const m = diff % 60
    setNextIn(h > 0 ? `${h}h ${m}m` : `${m} minutes`)
  }, [upcoming])

  if (loading) {
    return (
      <Card className="border-primary/20 bg-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="size-4 text-primary" />
            Upcoming Classes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const all = ongoing
    ? [ongoing, ...upcoming.filter((u) => u.id !== ongoing.id)]
    : upcoming

  return (
    <Card className="border-primary/20 bg-card">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <BookOpen className="size-4 text-primary" />
          Upcoming Classes
        </CardTitle>
        {nextIn && (
          <p className="text-xs text-primary font-medium flex items-center gap-1 mt-1">
            <Zap className="size-3" />
            Next class in: {nextIn}
          </p>
        )}
      </CardHeader>
      <CardContent>
        {all.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            No upcoming classes today
          </p>
        ) : (
          <div className="space-y-3">
            {all.map((c) => {
              const isOngoing = ongoing?.id === c.id
              const startT = c.startTimeFormatted || c.time.split("-")[0]?.trim() || ""
              const endT = c.endTimeFormatted || c.time.split("-")[1]?.trim() || ""
              return (
                <div
                  key={c.id}
                  className={`rounded-lg border p-4 transition-all ${
                    isOngoing
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  {isOngoing && (
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 block">
                      Ongoing Now
                    </span>
                  )}
                  <p className="font-semibold">{c.subject}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {c.room}
                      {c.block && ` (${c.block})`}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="size-3" />
                      {c.faculty}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {startT}-{endT}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
