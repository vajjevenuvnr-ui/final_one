"use client"

import { useState, useEffect } from "react"
import { Briefcase, TrendingUp, Users, DollarSign } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Link from "next/link"

interface Placement {
  id: string
  companyName: string
  studentName: string
  package: number
  branch: string
  year: string
  role: string
  imageUrl?: string | null
  date: string
}

export default function PlacementsPage() {
  const [placements, setPlacements] = useState<Placement[]>([])
  const [loading, setLoading] = useState(true)
  const [branchFilter, setBranchFilter] = useState<string>("all")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/placements")
      .then((res) => res.json())
      .then((data) => setPlacements(Array.isArray(data) ? data : []))
      .catch(() => setPlacements([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = placements.filter((p) => {
    const matchBranch = branchFilter === "all" || p.branch === branchFilter
    const matchYear = yearFilter === "all" || p.year === yearFilter
    const matchSearch =
      !search ||
      p.companyName.toLowerCase().includes(search.toLowerCase()) ||
      p.studentName.toLowerCase().includes(search.toLowerCase())
    return matchBranch && matchYear && matchSearch
  })

  const totalPlaced = placements.length
  const avgPackage =
    placements.length > 0
      ? placements.reduce((a, p) => a + p.package, 0) / placements.length
      : 0
  const highestPackage =
    placements.length > 0 ? Math.max(...placements.map((p) => p.package)) : 0
  const companies = [...new Set(placements.map((p) => p.companyName))]
  const branches = [...new Set(placements.map((p) => p.branch))]
  const years = [...new Set(placements.map((p) => p.year))].sort().reverse()

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/home">← Back</Link>
            </Button>
            <h1 className="text-xl font-semibold">Campus Placements</h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <Users className="size-10 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Total Placed</p>
                <p className="text-2xl font-bold">{totalPlaced}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <DollarSign className="size-10 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Average Package</p>
                <p className="text-2xl font-bold">₹{avgPackage.toFixed(1)} LPA</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <TrendingUp className="size-10 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Highest Package</p>
                <p className="text-2xl font-bold">₹{highestPackage} LPA</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Input
            placeholder="Search by company or student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {branches.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {years.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-8 w-24 bg-muted rounded mb-4" />
                  <div className="h-16 w-16 rounded-full bg-muted mx-auto mb-4" />
                  <div className="h-5 bg-muted rounded w-3/4 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Briefcase className="size-16 mx-auto mb-4 opacity-50" />
            <p>No placements found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <Card key={p.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="flex justify-center mb-4">
                    <div className="px-4 py-2 rounded-lg bg-primary/10 text-primary font-semibold flex items-center gap-2">
                      <Briefcase className="size-5" />
                      {p.companyName}
                    </div>
                  </div>
                  <Avatar className="size-16 mx-auto mb-3">
                    {p.imageUrl && <AvatarImage src={p.imageUrl} alt={p.studentName} />}
                    <AvatarFallback>
                      {p.studentName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <p className="font-medium">{p.studentName}</p>
                  <p className="text-primary font-bold text-lg">₹{p.package} LPA</p>
                  <p className="text-sm text-muted-foreground">
                    {p.role} • {p.branch} • {p.year}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground mt-6">
          {companies.length} companies • {placements.length} placements
        </p>
      </main>
    </div>
  )
}
