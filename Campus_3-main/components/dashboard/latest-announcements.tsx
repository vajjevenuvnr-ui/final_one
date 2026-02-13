"use client"

import { useState, useEffect } from "react"
import { Megaphone } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface Announcement {
  id: string
  title: string
  content: string
  priority: string
  createdByName?: string
  createdAt: string
}

const priorityColors: Record<string, string> = {
  High: "bg-destructive/20 text-destructive",
  Medium: "bg-amber-500/20 text-amber-700 dark:text-amber-400",
  Low: "bg-muted text-muted-foreground",
}

export function LatestAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])

  useEffect(() => {
    fetch("/api/announcements?limit=5", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setAnnouncements(Array.isArray(data) ? data : []))
      .catch(() => setAnnouncements([]))
  }, [])

  return (
    <Card className="transition-all hover:border-primary/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Megaphone className="size-4 text-primary" />
          </div>
          Latest Announcements
        </CardTitle>
      </CardHeader>
      <CardContent>
        {announcements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No announcements</p>
        ) : (
          <ul className="space-y-3">
            {announcements.map((a) => (
              <li key={a.id}>
                <Link
                  href="/announcements"
                  className="block hover:bg-muted/50 rounded p-2 -m-2 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] shrink-0 ${priorityColors[a.priority] ?? ""}`}
                    >
                      {a.priority}
                    </Badge>
                    <div className="min-w-0">
                      <p className="font-medium text-sm line-clamp-1">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          href="/announcements"
          className="text-sm text-primary hover:underline mt-2 inline-block"
        >
          View all
        </Link>
      </CardContent>
    </Card>
  )
}
