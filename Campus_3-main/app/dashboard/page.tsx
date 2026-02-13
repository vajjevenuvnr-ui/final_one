"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { AnalyticsChart } from "@/components/dashboard/analytics-chart"
import { TodaysTimetable } from "@/components/dashboard/todays-timetable"
import { AttendanceSummary } from "@/components/dashboard/attendance-summary"
import { LatestAnnouncements } from "@/components/dashboard/latest-announcements"
import {
  MessageSquareWarning,
  Wrench,
  Building2,
  AlertTriangle,
  Calendar,
  Briefcase,
  BookOpen,
  ClipboardList,
  UserCheck,
  ChevronRight,
  Package,
} from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent } from "@/components/ui/card"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    complaints: 0,
    activeMaintenance: 0,
    availableClassrooms: 0,
    criticalAlerts: 0,
    operationalImpactScore: 100,
  })
  const [events, setEvents] = useState<{ id: string; title: string; date: string }[]>([])
  const [placements, setPlacements] = useState<{ companyName: string; package: number }[]>([])

  const { user } = useAuth()
  const role = (user?.role || "Admin").toLowerCase()
  const isAdmin = role === "admin"
  const isStudent = role === "student"
  const isStaff = !isAdmin && !isStudent

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    fetch("/api/events?upcoming=true")
      .then((res) => res.json())
      .then((d) => setEvents(Array.isArray(d) ? d.slice(0, 3) : []))
      .catch(() => {})
    fetch("/api/placements")
      .then((res) => res.json())
      .then((d) => setPlacements(Array.isArray(d) ? d.slice(0, 3) : []))
      .catch(() => {})
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats")
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch stats", error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      <Header
        title="Dashboard Overview"
        description={
          isStudent
            ? "See your campus status at a glance"
            : "Monitor campus operations at a glance"
        }
      />
      <div className="p-4 lg:p-6 space-y-8">
        {/* Welcome Banner */}
        <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6">
          <h2 className="text-xl font-semibold">
            Welcome back, {user?.name?.split(" ")[0] ?? "User"}!
          </h2>
          <p className="text-muted-foreground mt-1">
            {isStudent
              ? "Here&apos;s what&apos;s happening with your academics today."
              : "Here&apos;s an overview of campus operations."}
          </p>
        </div>

        {/* Quick Actions - Student & All */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
            Quick Access
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <Link href="/dashboard/timetable">
              <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md cursor-pointer group">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <ClipboardList className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">Timetable</p>
                    <p className="text-xs text-muted-foreground">View schedule</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/syllabus">
              <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md cursor-pointer group">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">Syllabus</p>
                    <p className="text-xs text-muted-foreground">Browse subjects</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/attendance">
              <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md cursor-pointer group">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <UserCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">Attendance</p>
                    <p className="text-xs text-muted-foreground">Track records</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                </CardContent>
              </Card>
            </Link>
            {isAdmin && (
              <Link href="/dashboard/lost-found">
                <Card className="h-full transition-all hover:border-primary/40 hover:shadow-md cursor-pointer group">
                  <CardContent className="flex items-center gap-4 p-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Lost & Found</p>
                      <p className="text-xs text-muted-foreground">Manage items</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {!isStudent && (
            <StatCard
              title="Operational Impact Score"
              value={stats.operationalImpactScore}
              change={
                stats.operationalImpactScore >= 80
                  ? "Healthy operations"
                  : stats.operationalImpactScore >= 50
                    ? "Moderate disruption"
                    : "High disruption"
              }
              changeType={
                stats.operationalImpactScore >= 80
                  ? "positive"
                  : stats.operationalImpactScore >= 50
                    ? "neutral"
                    : "negative"
              }
              icon={AlertTriangle}
            />
          )}
          <StatCard
            title={isStudent ? "Campus Complaints" : "Total Complaints"}
            value={stats.complaints}
            change="+12% from last week"
            changeType="negative"
            icon={MessageSquareWarning}
          />
          {!isStudent && (
            <StatCard
              title={isStaff ? "Rooms You Maintain" : "Active Maintenance"}
              value={stats.activeMaintenance}
              change="8 assigned today"
              changeType="neutral"
              icon={Wrench}
              iconColor="text-warning"
            />
          )}
          {!isStudent && (
            <StatCard
              title="Available Classrooms"
              value={stats.availableClassrooms}
              change="85% capacity"
              changeType="positive"
              icon={Building2}
              iconColor="text-success"
            />
          )}
          <StatCard
            title="Emergency Alerts"
            value={stats.criticalAlerts}
            change="2 critical"
            changeType="negative"
            icon={AlertTriangle}
            iconColor="text-destructive"
          />
        </div>

        {/* Role-based widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isStudent && (
            <>
              <TodaysTimetable />
              <AttendanceSummary />
            </>
          )}
          <LatestAnnouncements />
          {events.length > 0 && (
            <Card className="transition-all hover:border-primary/30">
              <CardContent className="p-5">
                <h3 className="font-semibold flex items-center gap-2 mb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Calendar className="size-4 text-primary" />
                  </div>
                  Upcoming Events
                </h3>
                <ul className="space-y-3">
                  {events.map((e) => (
                    <li key={e.id} className="text-sm flex justify-between items-start gap-2">
                      <Link href="/events" className="hover:text-primary transition-colors font-medium">
                        {e.title}
                      </Link>
                      <span className="text-muted-foreground text-xs shrink-0">{e.date}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/events" className="text-sm text-primary hover:underline mt-3 inline-flex items-center gap-1">
                  View all events <ChevronRight className="size-3" />
                </Link>
              </CardContent>
            </Card>
          )}
          {placements.length > 0 && (
            <Card className="transition-all hover:border-primary/30">
              <CardContent className="p-5">
                <h3 className="font-semibold flex items-center gap-2 mb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Briefcase className="size-4 text-primary" />
                  </div>
                  Recent Placements
                </h3>
                <ul className="space-y-3">
                  {placements.map((p, i) => (
                    <li key={i} className="text-sm flex justify-between">
                      <span className="font-medium">{p.companyName}</span>
                      <span className="text-primary">₹{p.package} LPA</span>
                    </li>
                  ))}
                </ul>
                <Link href="/placements" className="text-sm text-primary hover:underline mt-3 inline-flex items-center gap-1">
                  View all placements <ChevronRight className="size-3" />
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AnalyticsChart />
          </div>
          <div>
            <RecentActivity />
          </div>
        </div>
      </div>
    </div>
  )
}
