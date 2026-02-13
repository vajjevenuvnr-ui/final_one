"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import {
  Users,
  Calendar,
  FileText,
  Briefcase,
  Megaphone,
  Activity,
} from "lucide-react"
import Link from "next/link"

export default function AdminPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    users: 0,
    events: 0,
    clubs: 0,
    papers: 0,
    placements: 0,
    announcements: 0,
  })

  useEffect(() => {
    const role = user?.role?.toLowerCase()
    if (role !== "admin") {
      router.replace("/dashboard")
      return
    }
    Promise.all([
      fetch("/api/admin/users").then((r) => r.json()).then((d) => d.users ?? []).catch(() => []),
      fetch("/api/events").then((r) => r.json()).catch(() => []),
      fetch("/api/clubs").then((r) => r.json()).then((d) => d.clubs ?? []).catch(() => []),
      fetch("/api/papers").then((r) => r.json()).then((d) => d.papers ?? []).catch(() => []),
      fetch("/api/placements").then((r) => r.json()).catch(() => []),
      fetch("/api/announcements").then((r) => r.json()).catch(() => []),
    ]).then(([usersList, events, clubs, papers, placements, announcements]) => {
      setStats({
        users: Array.isArray(usersList) ? usersList.length : 0,
        events: Array.isArray(events) ? events.length : 0,
        clubs: Array.isArray(clubs) ? clubs.length : 0,
        papers: Array.isArray(papers) ? papers.length : 0,
        placements: Array.isArray(placements) ? placements.length : 0,
        announcements: Array.isArray(announcements) ? announcements.length : 0,
      })
    })
  }, [user, router])

  const quickActions = [
    { label: "Add Event", href: "/events", icon: Calendar },
    { label: "Add Club", href: "/clubs", icon: Users },
    { label: "Upload Syllabus", href: "/syllabus", icon: FileText },
    { label: "Upload Paper", href: "/papers", icon: FileText },
    { label: "Add Placement", href: "/placements", icon: Briefcase },
    { label: "Create Announcement", href: "/announcements", icon: Megaphone },
  ]

  return (
    <DashboardLayout>
      <Header title="Admin Dashboard" description="Manage campus content and users" />
      <div className="p-4 lg:p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-6">
              <Users className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.users}</p>
              <p className="text-sm text-muted-foreground">Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Calendar className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.events}</p>
              <p className="text-sm text-muted-foreground">Events</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Users className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.clubs}</p>
              <p className="text-sm text-muted-foreground">Clubs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <FileText className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.papers}</p>
              <p className="text-sm text-muted-foreground">Papers</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Briefcase className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.placements}</p>
              <p className="text-sm text-muted-foreground">Placements</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Megaphone className="size-8 text-primary mb-2" />
              <p className="text-2xl font-bold">{stats.announcements}</p>
              <p className="text-sm text-muted-foreground">Announcements</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {quickActions.map((a) => (
                <Link key={a.href} href={a.href}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="pt-6 flex flex-col items-center gap-2">
                      <a.icon className="size-8 text-primary" />
                      <span className="text-sm font-medium text-center">{a.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Manage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Link href="/admin/users">
                <span className="text-primary hover:underline">User Management</span>
              </Link>
              <Link href="/admin/analytics">
                <span className="text-primary hover:underline">Analytics</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
