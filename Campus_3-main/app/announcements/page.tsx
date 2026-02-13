"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { AnnouncementCard } from "@/components/announcements/announcement-card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Announcement {
  id: string
  title: string
  content: string
  priority: string
  targetRole: string | null
  createdBy: string
  createdByName?: string
  createdAt: string
}

export default function AnnouncementsPage() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")

  useEffect(() => {
    const params = new URLSearchParams()
    if (priorityFilter !== "all") params.set("priority", priorityFilter)
    if (roleFilter !== "all") params.set("targetRole", roleFilter)
    fetch(`/api/announcements?${params}`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setAnnouncements(Array.isArray(data) ? data : []))
      .catch(() => setAnnouncements([]))
      .finally(() => setLoading(false))
  }, [priorityFilter, roleFilter])

  return (
    <DashboardLayout>
      <Header
        title="Announcements"
        description="Latest campus updates"
      />
      <div className="p-4 lg:p-6 space-y-6">
        <div className="flex flex-wrap gap-4">
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Target" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Student">Student</SelectItem>
              <SelectItem value="Faculty">Faculty</SelectItem>
              <SelectItem value="Admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground rounded-lg border border-dashed">
            <p>No announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((a) => (
              <AnnouncementCard
                key={a.id}
                title={a.title}
                content={a.content}
                priority={a.priority}
                createdBy={a.createdBy}
                createdBy={a.createdByName ?? a.createdBy}
                createdAt={a.createdAt}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
