"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { Plus, Eye, Download } from "lucide-react"
import { exportToCSV, exportToPDF } from "@/lib/export"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"

const priorityColors = {
  High: "bg-destructive/10 text-destructive border-destructive/20",
  Medium: "bg-warning/10 text-warning border-warning/20",
  Low: "bg-muted text-muted-foreground border-border",
}

const statusColors = {
  Pending: "bg-warning/10 text-warning border-warning/20",
  "In Progress": "bg-primary/10 text-primary border-primary/20",
  Resolved: "bg-success/10 text-success border-success/20",
}

export default function ComplaintsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterType, setFilterType] = useState("all")

  // Form state
  const [formData, setFormData] = useState({
    studentName: "",
    issueType: "",
    description: "",
    priority: "",
  })

  const { user } = useAuth()
  const role = (user?.role || "Admin").toLowerCase()
  const isStudent = role === "student"

  useEffect(() => {
    fetchComplaints()
  }, [filterStatus, filterType])

  const fetchComplaints = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterStatus !== 'all') params.append('status', filterStatus)
      if (filterType !== 'all') params.append('type', filterType)

      const res = await fetch(`/api/complaints?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        // For students, show only their own complaints based on name.
        const visible = isStudent && user?.name
          ? data.filter((c: any) => c.studentName === user.name)
          : data
        setComplaints(visible)
      }
    } catch (error) {
      console.error("Failed to fetch complaints", error)
    } finally {
      setLoading(false)
    }
  }

  const [detailComplaint, setDetailComplaint] = useState<{
    id: string
    studentName: string
    issueType: string
    description: string
    priority: string
    status: string
    createdAt: string
  } | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        setIsDialogOpen(false)
        setFormData({ studentName: "", issueType: "", description: "", priority: "" }) // Reset
        fetchComplaints() // Refresh list
      }
    } catch (error) {
      console.error("Failed to create complaint", error)
    }
  }

  const handleStatusChange = async (complaintId: string, newStatus: string) => {
    try {
      const res = await fetch("/api/complaints", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: complaintId, status: newStatus }),
      })
      if (res.ok) fetchComplaints()
    } catch (error) {
      console.error("Failed to update status", error)
    }
  }

  const openDetail = (complaint: (typeof complaints)[0]) => {
    setDetailComplaint(complaint)
    setDetailOpen(true)
  }

  return (
    <DashboardLayout>
      <Header
        title="Complaint Management"
        description="Track and manage student complaints"
      />
      <div className="p-4 lg:p-6 space-y-6">
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToCSV(complaints.map((c: { id: string; studentName: string; issueType: string; description: string; priority: string; status: string }) => ({
                id: c.id, studentName: c.studentName, issueType: c.issueType, priority: c.priority, status: c.status,
              })), "complaints")}
            >
              <Download className="size-4 mr-1" />
              Export CSV
            </Button>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40 bg-secondary border-border text-foreground">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40 bg-secondary border-border text-foreground">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Electricity">Electricity</SelectItem>
                <SelectItem value="Water">Water</SelectItem>
                <SelectItem value="Network">Network</SelectItem>
                <SelectItem value="AC/Ventilation">AC/Ventilation</SelectItem>
                <SelectItem value="Furniture">Furniture</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isStudent && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Raise Complaint
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Submit New Complaint</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Fill in the details below to submit a new complaint.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="studentName" className="text-foreground">Student Name</Label>
                    <Input
                      id="studentName"
                      value={formData.studentName}
                      onChange={handleInputChange}
                      placeholder="Enter your name"
                      className="bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="issueType" className="text-foreground">Issue Type</Label>
                    <Select onValueChange={(val) => handleSelectChange('issueType', val)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue placeholder="Select issue type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Electricity">Electricity</SelectItem>
                        <SelectItem value="Water">Water</SelectItem>
                        <SelectItem value="Network">Network</SelectItem>
                        <SelectItem value="AC/Ventilation">AC/Ventilation</SelectItem>
                        <SelectItem value="Furniture">Furniture</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority" className="text-foreground">Priority</Label>
                    <Select onValueChange={(val) => handleSelectChange('priority', val)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-foreground">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe the issue in detail"
                      className="bg-secondary border-border text-foreground min-h-[100px]"
                    />
                  </div>
                  <Button
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={handleSubmit}
                  >
                    Submit Complaint
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Complaints Table */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">ID</TableHead>
                <TableHead className="text-muted-foreground">Student Name</TableHead>
                <TableHead className="text-muted-foreground">Issue Type</TableHead>
                <TableHead className="text-muted-foreground">Priority</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10">Loading...</TableCell>
                </TableRow>
              ) : complaints.map((complaint: any) => (
                <TableRow key={complaint.id} className="border-border">
                  <TableCell className="font-medium text-foreground">
                    {complaint.id}
                  </TableCell>
                  <TableCell className="text-foreground">{complaint.studentName}</TableCell>
                  <TableCell className="text-muted-foreground">{complaint.issueType}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-medium",
                        priorityColors[complaint.priority as keyof typeof priorityColors]
                      )}
                    >
                      {complaint.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {isStudent ? (
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium",
                          statusColors[complaint.status as keyof typeof statusColors]
                        )}
                      >
                        {complaint.status}
                      </Badge>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button>
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-medium cursor-pointer hover:opacity-80",
                                statusColors[complaint.status as keyof typeof statusColors]
                              )}
                            >
                              {complaint.status}
                            </Badge>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleStatusChange(complaint.id, "Pending")}>
                            Pending
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(complaint.id, "In Progress")}>
                            In Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(complaint.id, "Resolved")}>
                            Resolved
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => openDetail(complaint)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Complaint Detail Modal */}
        <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-foreground">Complaint Details</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Full complaint information
              </DialogDescription>
            </DialogHeader>
            {detailComplaint && (
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Student Name</p>
                    <p className="font-medium text-foreground">{detailComplaint.studentName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Issue Type</p>
                    <p className="font-medium text-foreground">{detailComplaint.issueType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Priority</p>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-medium",
                        priorityColors[detailComplaint.priority as keyof typeof priorityColors]
                      )}
                    >
                      {detailComplaint.priority}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-medium",
                        statusColors[detailComplaint.status as keyof typeof statusColors]
                      )}
                    >
                      {detailComplaint.status}
                    </Badge>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">Description</p>
                    <p className="text-foreground mt-1">{detailComplaint.description}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Submitted</p>
                    <p className="text-foreground">
                      {new Date(detailComplaint.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                {!isStudent && (
                  <div className="flex gap-2 pt-2">
                    <Select
                      value={detailComplaint.status}
                      onValueChange={(v) => {
                        handleStatusChange(detailComplaint.id, v)
                        setDetailComplaint((prev) => prev ? { ...prev, status: v } : null)
                      }}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Update status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  )
}
