"use client"

import { useState, useEffect } from "react"
import { FileText, Download, Search } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface Paper {
  id: string
  year: string
  branch: string
  semester: string
  subject: string
  examType: string
  pdfUrl: string
  uploadedAt: string
}

const YEARS = ["2024", "2023", "2022", "2021"]
const BRANCHES = ["CSE", "ECE", "MECH", "Civil", "EEE", "IT"]
const SEMESTERS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"]
const EXAM_TYPES = ["Mid-1", "Mid-2", "Final"]

export default function PapersPage() {
  const [data, setData] = useState<{ papers: Paper[]; total: number }>({ papers: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState<string>("")
  const [branch, setBranch] = useState<string>("")
  const [semester, setSemester] = useState<string>("")
  const [examType, setExamType] = useState<string>("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  useEffect(() => {
    const params = new URLSearchParams()
    if (year) params.set("year", year)
    if (branch) params.set("branch", branch)
    if (semester) params.set("semester", semester)
    if (examType) params.set("examType", examType)
    if (search) params.set("subject", search)
    params.set("page", String(page))
    params.set("limit", "10")
    fetch(`/api/papers?${params}`)
      .then((res) => res.json())
      .then((d) => setData({ papers: d.papers ?? [], total: d.total ?? 0 }))
      .catch(() => setData({ papers: [], total: 0 }))
      .finally(() => setLoading(false))
  }, [year, branch, semester, examType, search, page])

  const totalPages = Math.ceil(data.total / 10)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/home">← Back</Link>
          </Button>
          <h1 className="text-xl font-semibold mt-2">Previous Papers</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex flex-wrap gap-4">
            <Select value={year} onValueChange={(v) => { setYear(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-[120px]">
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
            <Select value={branch} onValueChange={(v) => { setBranch(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-[120px]">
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
            <Select value={semester} onValueChange={(v) => { setSemester(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Semester" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={s}>
                    Sem {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={examType} onValueChange={(v) => { setExamType(v); setPage(1) }}>
              <SelectTrigger className="w-full sm:w-[120px]">
                <SelectValue placeholder="Exam Type" />
              </SelectTrigger>
              <SelectContent>
                {EXAM_TYPES.map((e) => (
                  <SelectItem key={e} value={e}>
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by subject..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Exam Type</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Download</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <TableRow key={i}>
                    <TableCell className="animate-pulse">Loading...</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : data.papers.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FileText className="size-16 mx-auto mb-4 opacity-50" />
            <p>No papers found</p>
          </div>
        ) : (
          <>
            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Download</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.papers.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.subject}</TableCell>
                      <TableCell>{p.branch}</TableCell>
                      <TableCell>Sem {p.semester}</TableCell>
                      <TableCell>{p.examType}</TableCell>
                      <TableCell>{p.year}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" asChild>
                          <a href={p.pdfUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="size-4 mr-1" />
                            Download
                          </a>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({data.total} papers)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
