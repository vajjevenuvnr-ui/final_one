"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Header } from "@/components/dashboard/header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Building2, Users, Clock, Wrench, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { ClassroomHeatMap } from "@/components/classrooms/classroom-heatmap"
import { StudentUpcomingClasses } from "@/components/classrooms/student-upcoming-classes"

const statusConfig = {
  Available: {
    color: "bg-success/10 text-success border-success/20",
    icon: Building2,
  },
  Occupied: {
    color: "bg-primary/10 text-primary border-primary/20",
    icon: Users,
  },
  "Under Maintenance": {
    color: "bg-warning/10 text-warning border-warning/20",
    icon: Wrench,
  },
}

interface Classroom {
  id: string
  name: string
  block: string
  department: string
  capacity: number
  status: string
  currentClass: string | null
}

export default function ClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [loading, setLoading] = useState(true)
  const [blockFilter, setBlockFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [editRoom, setEditRoom] = useState<Classroom | null>(null)
  const [editStatus, setEditStatus] = useState("")
  const [editCurrentClass, setEditCurrentClass] = useState("")

  const { user } = useAuth()
  const role = (user?.role || "Admin").toLowerCase()
  const isStudent = role === "student"

  useEffect(() => {
    fetchClassrooms()
  }, [blockFilter, departmentFilter])

  const fetchClassrooms = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (blockFilter !== 'all') params.append('block', blockFilter)
      if (departmentFilter !== 'all') params.append('department', departmentFilter)

      const res = await fetch(`/api/classrooms?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setClassrooms(data)
      }
    } catch (error) {
      console.error("Failed to fetch classrooms", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRoom = async () => {
    if (!editRoom) return
    try {
      const res = await fetch("/api/classrooms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editRoom.id,
          status: editStatus || editRoom.status,
          currentClass: editCurrentClass || null,
        }),
      })
      if (res.ok) {
        setEditRoom(null)
        fetchClassrooms()
      }
    } catch (error) {
      console.error("Failed to update classroom", error)
    }
  }

  const openEdit = (room: Classroom) => {
    setEditRoom(room)
    setEditStatus(room.status)
    setEditCurrentClass(room.currentClass || "")
  }

  const stats = {
    available: classrooms.filter((r: any) => r.status === "Available").length,
    occupied: classrooms.filter((r: any) => r.status === "Occupied").length,
    maintenance: classrooms.filter((r: any) => r.status === "Under Maintenance").length,
  }

  return (
    <ProtectedRoute>
    <DashboardLayout>
      <Header
        title="Classroom Utilization"
        description="Monitor room availability across campus"
      />
      <div className="p-4 lg:p-6 space-y-6">
        {/* Stats Bar */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-success/10 border border-success/20">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span className="text-sm font-medium text-success">
              {stats.available} Available
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-sm font-medium text-primary">
              {stats.occupied} Occupied
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-warning/10 border border-warning/20">
            <div className="w-2 h-2 rounded-full bg-warning" />
            <span className="text-sm font-medium text-warning">
              {stats.maintenance} Under Maintenance
            </span>
          </div>
        </div>

        {/* Student View - Upcoming Classes (only for students) */}
        {isStudent && (
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-4">
              <h3 className="font-semibold mb-4">Student View</h3>
              <StudentUpcomingClasses />
            </div>
            <div className="rounded-xl border border-dashed bg-muted/30 p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Sample Timetable (CSE Second Year)</h4>
              <p className="text-xs text-muted-foreground mb-3">
                Dummy timetable for testing. Log in as student@campus.edu / admin123 to see upcoming classes.
              </p>
              <div className="overflow-x-auto text-sm">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Day</th>
                      <th className="text-left py-2">Time</th>
                      <th className="text-left py-2">Subject</th>
                      <th className="text-left py-2">Room</th>
                      <th className="text-left py-2">Faculty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { day: "Mon", time: "09:00-10:00", subject: "Data Structures", room: "CR101", faculty: "Prof. Smith" },
                      { day: "Mon", time: "10:00-11:00", subject: "Discrete Mathematics", room: "CR102", faculty: "Prof. Johnson" },
                      { day: "Tue", time: "09:00-10:00", subject: "Discrete Mathematics", room: "CR101", faculty: "Prof. Johnson" },
                      { day: "Wed", time: "11:15-12:15", subject: "Data Structures", room: "CR201", faculty: "Prof. Smith" },
                    ].map((r, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="py-2">{r.day}</td>
                        <td className="py-2">{r.time}</td>
                        <td className="py-2">{r.subject}</td>
                        <td className="py-2">{r.room}</td>
                        <td className="py-2">{r.faculty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Heat Map */}
        {!loading && classrooms.length > 0 && (
          <div className="rounded-xl border bg-card p-6">
            <ClassroomHeatMap classrooms={classrooms} />
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Select value={blockFilter} onValueChange={setBlockFilter}>
            <SelectTrigger className="w-40 bg-secondary border-border text-foreground">
              <SelectValue placeholder="Filter by block" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Blocks</SelectItem>
              <SelectItem value="Block A">Block A</SelectItem>
              <SelectItem value="Block B">Block B</SelectItem>
              <SelectItem value="Block C">Block C</SelectItem>
              <SelectItem value="Block D">Block D</SelectItem>
            </SelectContent>
          </Select>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-48 bg-secondary border-border text-foreground">
              <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="Computer Science">Computer Science</SelectItem>
              <SelectItem value="Physics">Physics</SelectItem>
              <SelectItem value="Chemistry">Chemistry</SelectItem>
              <SelectItem value="Electronics">Electronics</SelectItem>
              <SelectItem value="Mechanical">Mechanical</SelectItem>
              <SelectItem value="General">General</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Room Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {loading ? (
            <div className="col-span-full text-center py-10">Loading classrooms...</div>
          ) : classrooms.map((room) => {
            const config = statusConfig[room.status as keyof typeof statusConfig]
            const StatusIcon = config.icon
            return (
              <div
                key={room.id}
                className="rounded-xl bg-card border border-border p-5 transition-all hover:border-primary/30"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {room.id}
                    </p>
                    <h3 className="font-semibold text-card-foreground mt-1">
                      {room.name}
                    </h3>
                  </div>
                  <Badge variant="outline" className={cn("font-medium", config.color)}>
                    {room.status}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span>{room.block}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Capacity: {room.capacity}</span>
                  </div>
                  {room.currentClass && (
                    <div className="flex items-center gap-2 text-primary">
                      <Clock className="h-4 w-4" />
                      <span className="truncate">{room.currentClass}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Department: {room.department}
                  </p>
                  {!isStudent && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-muted-foreground hover:text-foreground"
                      onClick={() => openEdit(room)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Edit Classroom Modal (staff/admin only) */}
        {!isStudent && (
          <Dialog open={!!editRoom} onOpenChange={() => setEditRoom(null)}>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-foreground">Edit Classroom</DialogTitle>
              </DialogHeader>
              {editRoom && (
                <div className="space-y-4 pt-4">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Status</p>
                    <Select value={editStatus} onValueChange={setEditStatus}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Available">Available</SelectItem>
                        <SelectItem value="Occupied">Occupied</SelectItem>
                        <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Current Class</p>
                    <Input
                      value={editCurrentClass}
                      onChange={(e) => setEditCurrentClass(e.target.value)}
                      placeholder="e.g., Data Structures - Prof. Smith"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <Button
                    className="w-full bg-primary text-primary-foreground"
                    onClick={handleUpdateRoom}
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
    </ProtectedRoute>
  )
}
