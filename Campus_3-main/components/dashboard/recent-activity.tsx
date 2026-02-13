"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { MessageSquareWarning, Wrench, AlertTriangle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

const iconMap: Record<string, typeof MessageSquareWarning> = {
  complaint: MessageSquareWarning,
  alert: AlertTriangle,
  maintenance: Wrench,
}

export function RecentActivity() {
  const [activities, setActivities] = useState<Array<{
    id: string
    type: string
    title: string
    description: string
    time: string
    status: string
  }>>([])

  useEffect(() => {
    fetch("/api/activity")
      .then((res) => res.ok ? res.json() : [])
      .then(setActivities)
      .catch(() => setActivities([]))
  }, [])
  return (
    <div className="rounded-xl bg-card border border-border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-card-foreground">Recent Activity</h3>
        <Link href="/complaints" className="text-xs text-primary hover:underline">View all</Link>
      </div>
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No recent activity</p>
        ) : activities.map((activity) => {
          const Icon = iconMap[activity.type] || MessageSquareWarning
          return (
          <div
            key={activity.id}
            className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
          >
            <div
              className={cn(
                "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg",
                activity.status === "resolved" && "bg-success/10 text-success",
                activity.status === "pending" && "bg-warning/10 text-warning",
                activity.status === "active" && "bg-destructive/10 text-destructive",
                activity.status === "in-progress" && "bg-primary/10 text-primary"
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-card-foreground truncate">
                {activity.title}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {activity.description}
              </p>
            </div>
            <span className="text-xs text-muted-foreground flex-shrink-0">
              {activity.time}
            </span>
          </div>
        )})}
      </div>
    </div>
  )
}
