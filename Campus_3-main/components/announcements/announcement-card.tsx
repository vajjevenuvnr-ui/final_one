"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp } from "lucide-react"

interface AnnouncementCardProps {
  title: string
  content: string
  priority: string
  createdBy: string
  createdAt: string
  onMarkRead?: () => void
}

const priorityColors: Record<string, string> = {
  High: "bg-destructive/20 text-destructive border-destructive/30",
  Medium: "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30",
  Low: "bg-muted text-muted-foreground border-border",
}

export function AnnouncementCard({
  title,
  content,
  priority,
  createdBy,
  createdAt,
}: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(false)
  const preview = content.length > 100 ? content.slice(0, 100) + "…" : content

  return (
    <Card className="overflow-hidden hover:border-primary/30 transition-colors">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-base leading-tight">{title}</h3>
          <Badge
            variant="outline"
            className={priorityColors[priority] ?? priorityColors.Low}
          >
            {priority}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {new Date(createdAt).toLocaleDateString()} • By {createdBy || "Admin"}
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground">
          {expanded ? content : preview}
        </p>
        {content.length > 100 && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 -ml-2"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                <ChevronUp className="size-4 mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="size-4 mr-1" />
                Read more
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
