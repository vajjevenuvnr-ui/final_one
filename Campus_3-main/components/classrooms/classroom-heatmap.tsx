"use client"

import { useMemo } from "react"
import { Building2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface Classroom {
  id: string
  name: string
  block: string
  department: string
  capacity: number
  status: string
  currentClass: string | null
}

interface ClassroomHeatMapProps {
  classrooms: Classroom[]
}

const statusColors: Record<string, { bg: string; border: string; text: string }> = {
  Available: {
    bg: "bg-emerald-500/20 dark:bg-emerald-500/30",
    border: "border-emerald-500/50",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  Occupied: {
    bg: "bg-amber-500/20 dark:bg-amber-500/30",
    border: "border-amber-500/50",
    text: "text-amber-600 dark:text-amber-400",
  },
  "Under Maintenance": {
    bg: "bg-rose-500/20 dark:bg-rose-500/30",
    border: "border-rose-500/50",
    text: "text-rose-600 dark:text-rose-400",
  },
}

export function ClassroomHeatMap({ classrooms }: ClassroomHeatMapProps) {
  const byBlock = useMemo(() => {
    const map: Record<string, Classroom[]> = {}
    for (const r of classrooms) {
      if (!map[r.block]) map[r.block] = []
      map[r.block].push(r)
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => a.id.localeCompare(b.id))
    }
    return map
  }, [classrooms])

  const blocks = Object.keys(byBlock).sort()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Building2 className="size-5 text-primary" />
        <h3 className="font-semibold">Room Availability Heat Map</h3>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {blocks.map((block) => (
          <div key={block} className="rounded-xl border bg-card p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-4">{block}</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {byBlock[block].map((room) => {
                const config = statusColors[room.status] ?? statusColors.Available
                return (
                  <div
                    key={room.id}
                    className={cn(
                      "aspect-square min-h-[72px] rounded-lg border-2 flex flex-col items-center justify-center p-2 transition-transform hover:scale-105",
                      config.bg,
                      config.border
                    )}
                    title={`${room.name} - ${room.status}${room.currentClass ? `: ${room.currentClass}` : ""}`}
                  >
                    <span className="text-xs font-bold text-foreground truncate w-full text-center">
                      {room.id}
                    </span>
                    <span className={cn("text-[10px] font-medium truncate w-full text-center", config.text)}>
                      {room.status === "Available"
                        ? "Free"
                        : room.status === "Occupied"
                        ? "Busy"
                        : "Maint."}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-emerald-500" />
          Available
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-amber-500" />
          Occupied
        </span>
        <span className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-rose-500" />
          Under Maintenance
        </span>
      </div>
    </div>
  )
}
