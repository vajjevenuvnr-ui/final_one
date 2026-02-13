"use client"

import { useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface TimetableEntry {
  id: string
  day: string
  period: string
  subject: string
  faculty: string
  room: string
  time: string
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const TIME_SLOTS = [
  "8:00 AM",
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
]

const SUBJECT_COLORS: Record<string, string> = {
  default: "bg-primary/20 border-primary/40",
  Maths: "bg-blue-500/20 border-blue-500/40",
  Physics: "bg-green-500/20 border-green-500/40",
  Chemistry: "bg-amber-500/20 border-amber-500/40",
  English: "bg-purple-500/20 border-purple-500/40",
  Programming: "bg-cyan-500/20 border-cyan-500/40",
}

function getSubjectColor(subject: string) {
  for (const [key, color] of Object.entries(SUBJECT_COLORS)) {
    if (subject.toLowerCase().includes(key.toLowerCase())) return color
  }
  return SUBJECT_COLORS.default
}

function parseTimeToMinutes(timeStr: string): number {
  const [time, period] = timeStr.replace(/\s/g, "").toLowerCase().split(/(am|pm)/)
  const [h, m] = (time || "0:00").split(":").map(Number)
  let minutes = (h % 12) * 60 + (m || 0)
  if (period === "pm" && h !== 12) minutes += 12 * 60
  if (period === "am" && h === 12) minutes = m || 0
  return minutes
}

function isCurrentSlot(day: string, time: string): boolean {
  const now = new Date()
  const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
  const currentDay = dayNames[now.getDay()]
  if (currentDay !== day.toLowerCase()) return false
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const slotStart = parseTimeToMinutes(time)
  const slotEnd = slotStart + 60
  return currentMinutes >= slotStart && currentMinutes < slotEnd
}

interface TimetableGridProps {
  entries: TimetableEntry[]
  onDownload?: () => void
}

export function TimetableGrid({ entries, onDownload }: TimetableGridProps) {
  const [selected, setSelected] = useState<TimetableEntry | null>(null)
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  })

  const byDayAndTime = entries.reduce<Record<string, Record<string, TimetableEntry>>>(
    (acc, e) => {
      if (!acc[e.day]) acc[e.day] = {}
      acc[e.day][e.time] = e
      return acc
    },
    {}
  )

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={onDownload}>
          Download as Image
        </Button>
      </div>

      {/* Desktop: full week */}
      <div className="hidden lg:block overflow-x-auto">
        <div className="min-w-[800px] rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-2 text-left font-medium w-24">Time</th>
                {DAYS.map((d) => (
                  <th key={d} className="p-2 text-center font-medium min-w-[120px]">
                    {d.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((slot) => (
                <tr key={slot} className="border-b last:border-0">
                  <td className="p-2 text-muted-foreground text-xs">{slot}</td>
                  {DAYS.map((day) => {
                    const entry = byDayAndTime[day]?.[slot]
                    const isCurrent = entry && isCurrentSlot(day, slot)
                    return (
                      <td key={day} className="p-1">
                        {entry ? (
                          <button
                            type="button"
                            onClick={() => setSelected(entry)}
                            className={`w-full p-2 rounded text-left border transition-all hover:ring-2 hover:ring-primary/50 ${getSubjectColor(entry.subject)} ${isCurrent ? "ring-2 ring-primary" : ""}`}
                          >
                            <p className="font-medium truncate text-xs">{entry.subject}</p>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {entry.room} • {entry.faculty}
                            </p>
                          </button>
                        ) : (
                          <div className="p-2 min-h-[48px]" />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile: swipeable days */}
      <div className="lg:hidden overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4 -ml-4">
          {DAYS.map((day) => (
            <div
              key={day}
              className="flex-[0_0_85%] min-w-0 pl-4"
            >
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-4">{day}</h3>
                  <div className="space-y-2">
                    {TIME_SLOTS.map((slot) => {
                      const entry = byDayAndTime[day]?.[slot]
                      const isCurrent = entry && isCurrentSlot(day, slot)
                      return entry ? (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelected(entry)}
                          className={`w-full p-3 rounded-lg border text-left ${getSubjectColor(entry.subject)} ${isCurrent ? "ring-2 ring-primary" : ""}`}
                        >
                          <p className="text-xs text-muted-foreground">{slot}</p>
                          <p className="font-medium">{entry.subject}</p>
                          <p className="text-xs text-muted-foreground">
                            {entry.room} • {entry.faculty}
                          </p>
                        </button>
                      ) : null
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.subject}</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Time:</span> {selected.time}
                </p>
                <p>
                  <span className="font-medium">Day:</span> {selected.day}
                </p>
                <p>
                  <span className="font-medium">Faculty:</span> {selected.faculty}
                </p>
                <p>
                  <span className="font-medium">Room:</span> {selected.room}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
