"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  AlertTriangle,
  AlertCircle,
  Info,
  Bell,
  Clock,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"

const urgencyConfig = {
  Critical: {
    color: "bg-destructive/10 text-destructive border-destructive/20",
    icon: AlertTriangle,
    bgColor: "bg-destructive/5",
    borderColor: "border-destructive/30",
  },
  Warning: {
    color: "bg-warning/10 text-warning border-warning/20",
    icon: AlertCircle,
    bgColor: "bg-warning/5",
    borderColor: "border-warning/30",
  },
  Info: {
    color: "bg-primary/10 text-primary border-primary/20",
    icon: Info,
    bgColor: "bg-primary/5",
    borderColor: "border-primary/30",
  },
  Information: {
    color: "bg-primary/10 text-primary border-primary/20",
    icon: Info,
    bgColor: "bg-primary/5",
    borderColor: "border-primary/30",
  },
}

export default function AlertsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterUrgency, setFilterUrgency] = useState("all")

  const [editingAlert, setEditingAlert] = useState<{
    id: number
    title: string
    urgency: string
    type: string
    location: string
    description: string
    expiresAt: string
  } | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    urgency: "",
    type: "",
    location: "",
    description: "",
    expiresAt: "",
  })

  const { user } = useAuth()
  const role = (user?.role || "Admin").toLowerCase()
  const isAdmin = role === "admin"

  useEffect(() => {
    fetchAlerts()
  }, [filterUrgency])

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterUrgency !== 'all') params.append('urgency', filterUrgency)

      const res = await fetch(`/api/alerts?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setAlerts(data)
      }
    } catch (error) {
      console.error("Failed to fetch alerts", error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async () => {
    try {
      if (editingAlert) {
        const res = await fetch("/api/alerts", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingAlert.id, ...formData }),
        })
        if (res.ok) {
          setIsDialogOpen(false)
          setEditingAlert(null)
          setFormData({ title: "", urgency: "", type: "", location: "", description: "", expiresAt: "" })
          fetchAlerts()
        }
      } else {
        const res = await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        })
        if (res.ok) {
          setIsDialogOpen(false)
          setFormData({ title: "", urgency: "", type: "", location: "", description: "", expiresAt: "" })
          fetchAlerts()
        }
      }
    } catch (error) {
      console.error("Failed to save alert", error)
    }
  }

  const handleEdit = (alert: { id: number; title: string; urgency: string; type: string; location: string; description: string; expiresAt: string }) => {
    setEditingAlert(alert)
    setFormData({
      title: alert.title,
      urgency: alert.urgency,
      type: alert.type,
      location: alert.location,
      description: alert.description,
      expiresAt: alert.expiresAt,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this alert?")) return
    try {
      const res = await fetch(`/api/alerts?id=${id}`, { method: "DELETE" })
      if (res.ok) fetchAlerts()
    } catch (error) {
      console.error("Failed to delete alert", error)
    }
  }

  return (
    <DashboardLayout>
      <Header
        title="Alerts & Announcements"
        description="Manage campus-wide alerts and notifications"
      />
      <div className="p-4 lg:p-6 space-y-6">
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Select value={filterUrgency} onValueChange={setFilterUrgency}>
              <SelectTrigger className="w-40 bg-secondary border-border text-foreground">
                <SelectValue placeholder="Filter by urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Alerts</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="Warning">Warning</SelectItem>
                <SelectItem value="Info">Info</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isAdmin && (
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open)
                if (!open) setEditingAlert(null)
                if (open && !editingAlert)
                  setFormData({
                    title: "",
                    urgency: "",
                    type: "",
                    location: "",
                    description: "",
                    expiresAt: "",
                  })
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Post New Alert
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-foreground">
                    {editingAlert ? "Edit Alert" : "Create New Alert"}
                  </DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Post a new alert or announcement for the campus.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-foreground">
                      Alert Title
                    </Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter alert title"
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="urgency" className="text-foreground">
                        Urgency Level
                      </Label>
                      <Select onValueChange={(val) => handleSelectChange("urgency", val)}>
                        <SelectTrigger className="bg-secondary border-border text-foreground">
                          <SelectValue placeholder="Select urgency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Critical">Critical</SelectItem>
                          <SelectItem value="Warning">Warning</SelectItem>
                          <SelectItem value="Info">Info</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type" className="text-foreground">
                        Alert Type
                      </Label>
                      <Select onValueChange={(val) => handleSelectChange("type", val)}>
                        <SelectTrigger className="bg-secondary border-border text-foreground">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Power">Power</SelectItem>
                          <SelectItem value="Water">Water</SelectItem>
                          <SelectItem value="Network">Network</SelectItem>
                          <SelectItem value="Safety">Safety</SelectItem>
                          <SelectItem value="Facility">Facility</SelectItem>
                          <SelectItem value="Announcement">Announcement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-foreground">
                      Affected Location
                    </Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Block A, Entire Campus"
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiresAt" className="text-foreground">
                      Expires At
                    </Label>
                    <Input
                      id="expiresAt"
                      value={formData.expiresAt}
                      onChange={handleInputChange}
                      placeholder="e.g., Today, 5:00 PM"
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-foreground">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Provide detailed information about the alert"
                      className="bg-secondary border-border text-foreground min-h-[100px]"
                    />
                  </div>
                  <Button
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={handleSubmit}
                  >
                    {editingAlert ? "Update Alert" : "Post Alert"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-10">Loading alerts...</div>
          ) : alerts.map((alert: any) => {
            const config = urgencyConfig[alert.urgency as keyof typeof urgencyConfig] || urgencyConfig.Info
            const UrgencyIcon = config.icon
            return (
              <div
                key={alert.id}
                className={cn(
                  "rounded-xl border p-5 transition-all",
                  config.bgColor,
                  config.borderColor
                )}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg",
                        config.color
                      )}
                    >
                      <UrgencyIcon className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-foreground">
                          {alert.title}
                        </h3>
                        <Badge variant="outline" className={cn("font-medium", config.color)}>
                          {alert.urgency}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="font-medium bg-secondary/50 text-muted-foreground border-border"
                        >
                          {alert.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {alert.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{alert.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bell className="h-3.5 w-3.5" />
                          <span>Posted by {alert.postedBy}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{new Date(alert.postedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 lg:flex-shrink-0">
                    <span className="text-xs text-muted-foreground">
                      Expires: {alert.expiresAt}
                    </span>
                    {isAdmin && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(alert)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(alert.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}
