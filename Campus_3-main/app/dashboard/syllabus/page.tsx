"use client"

import { useState, useEffect } from "react"
import { BookOpen, Download } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Header } from "@/components/dashboard/header"
import { BackToDashboard } from "@/components/dashboard/back-to-dashboard"
import { useAuth } from "@/contexts/auth-context"
import { canEditSyllabus } from "@/lib/rbac"

interface SyllabusItem {
  id: string
  year: string
  branch: string
  semester: string
  subject: string
  pdfUrl: string
}

const YEARS = ["First", "Second", "Third", "Fourth"]
const BRANCHES = ["CSE", "ECE", "MECH", "Civil", "EEE", "IT"]
const SEMESTERS = ["I", "II"]

export default function SyllabusPage() {
  const { user } = useAuth()
  const [syllabus, setSyllabus] = useState<SyllabusItem[]>([])
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState<string>("")
  const [branch, setBranch] = useState<string>("")
  const [semester, setSemester] = useState<string>("")
  const canEdit = canEditSyllabus(user?.role)

  useEffect(() => {
    if (!year || !branch || !semester) {
      setLoading(false)
      setSyllabus([])
      return
    }
    setLoading(true)
    fetch(
      `/api/syllabus?year=${encodeURIComponent(year)}&branch=${encodeURIComponent(branch)}&semester=${encodeURIComponent(semester)}`
    )
      .then((res) => res.json())
      .then((data) => setSyllabus(Array.isArray(data) ? data : []))
      .catch(() => setSyllabus([]))
      .finally(() => setLoading(false))
  }, [year, branch, semester])

  return (
    <>
      <Header
        title="Syllabus"
        description={canEdit ? "Manage syllabus (Admin)" : "View syllabus (View only)"}
      />
      <div className="p-4 lg:p-6">
        <BackToDashboard className="mb-6" />
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent>
              {BRANCHES.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={semester} onValueChange={setSemester}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent>
              {SEMESTERS.map((s) => (
                <SelectItem key={s} value={s}>
                  Semester {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!year || !branch || !semester ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="size-16 mx-auto mb-4 opacity-50" />
            <p>Select year, branch, and semester to view syllabus</p>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 flex items-center gap-4">
                  <Skeleton className="size-10 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : syllabus.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="size-16 mx-auto mb-4 opacity-50" />
            <p>No syllabus found for this combination</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {syllabus.map((item) => (
              <Card key={item.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="size-10 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{item.subject}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.year} • {item.branch} • Sem {item.semester}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="size-4 mr-1" />
                      PDF
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
