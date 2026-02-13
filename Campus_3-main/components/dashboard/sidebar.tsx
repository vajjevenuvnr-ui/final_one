"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  MessageSquareWarning,
  Building2,
  Bell,
  Settings,
  GraduationCap,
  Menu,
  X,
  LogOut,
  Calendar,
  Users,
  BookOpen,
  Map,
  FileText,
  DollarSign,
  Briefcase,
  ClipboardList,
  UserCheck,
  Megaphone,
  ShieldCheck,
  Package,
  Home,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/auth-context"

const navGroups = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Home Page", href: "/", icon: Home },
      { title: "Admin", href: "/admin", icon: ShieldCheck, adminOnly: true },
      { title: "Teacher Dashboard", href: "/dashboard/teacher", icon: GraduationCap, teacherOnly: true },
    ],
  },
  {
    label: "Academics",
    items: [
      { title: "Timetable", href: "/dashboard/timetable", icon: ClipboardList },
      { title: "Attendance", href: "/dashboard/attendance", icon: UserCheck },
      { title: "Syllabus", href: "/dashboard/syllabus", icon: BookOpen },
      { title: "Previous Papers", href: "/papers", icon: FileText },
    ],
  },
  {
    label: "Campus",
    items: [
      { title: "Announcements", href: "/announcements", icon: Megaphone },
      { title: "Events", href: "/events", icon: Calendar },
      { title: "Clubs & Chapters", href: "/clubs", icon: Users },
      { title: "Campus Map", href: "/campus-map", icon: Map },
      { title: "Lost & Found Management", href: "/dashboard/lost-found", icon: Package, adminOnly: true },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Complaints", href: "/complaints", icon: MessageSquareWarning },
      { title: "Classrooms", href: "/classrooms", icon: Building2 },
      { title: "Alerts", href: "/alerts", icon: Bell },
      { title: "Placements", href: "/placements", icon: Briefcase },
      { title: "Fee Structure", href: "/fees", icon: DollarSign },
    ],
  },
  {
    label: "Account",
    items: [
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const router = useRouter()
  const isAdmin = user?.role?.toLowerCase() === "admin"
  const isTeacher = user?.role?.toLowerCase() === "teacher"

  const handleLogout = async () => {
    await logout()
    router.push("/")
    router.refresh()
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden text-foreground"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-6 border-b border-sidebar-border">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-sidebar-foreground text-sm">Campus Ops</h1>
              <p className="text-xs text-muted-foreground">Dashboard</p>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items
                    .filter((item) => {
                    if ("adminOnly" in item && item.adminOnly && !isAdmin) return false
                    if ("teacherOnly" in item && item.teacherOnly && !isTeacher) return false
                    return true
                  })
                    .map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px]",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-primary"
                            : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                        )}
                      >
                        <item.icon className="h-5 w-5 flex-shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="px-4 py-4 border-t border-sidebar-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 px-2 w-full rounded-lg hover:bg-sidebar-accent/50 py-2 transition-colors text-left min-h-[44px]">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-primary">
                      {user?.name?.slice(0, 2).toUpperCase() || "AD"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-sidebar-foreground truncate">
                      {user?.name || "User"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email || ""}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out (return to Home)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>
    </>
  )
}
