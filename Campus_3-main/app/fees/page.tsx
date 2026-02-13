"use client"

import { useState, useEffect } from "react"
import { DollarSign, Download } from "lucide-react"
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
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface FeeItem {
  id: string
  category: string
  amount: number
  year: string
  branch: string
  description?: string | null
}

const YEARS = ["First", "Second", "Third", "Fourth"]
const BRANCHES = ["CSE", "ECE", "MECH", "Civil", "EEE", "IT"]

export default function FeesPage() {
  const [data, setData] = useState<{
    fees: FeeItem[]
    byCategory: Record<string, number>
    total: number
  }>({ fees: [], byCategory: {}, total: 0 })
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState<string>("")
  const [branch, setBranch] = useState<string>("")

  useEffect(() => {
    if (!year || !branch) {
      setLoading(false)
      setData({ fees: [], byCategory: {}, total: 0 })
      return
    }
    setLoading(true)
    fetch(`/api/fees?year=${encodeURIComponent(year)}&branch=${encodeURIComponent(branch)}`)
      .then((res) => res.json())
      .then((d) =>
        setData({
          fees: d.fees ?? [],
          byCategory: d.byCategory ?? {},
          total: d.total ?? 0,
        })
      )
      .catch(() => setData({ fees: [], byCategory: {}, total: 0 }))
      .finally(() => setLoading(false))
  }, [year, branch])

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/home">← Back</Link>
          </Button>
          <h1 className="text-xl font-semibold mt-2">Fee Structure</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8 print:hidden">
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
          <Button variant="outline" onClick={handlePrint} className="gap-2 print:hidden">
            <Download className="size-4" />
            Download / Print PDF
          </Button>
        </div>

        {!year || !branch ? (
          <div className="text-center py-16 text-muted-foreground">
            <DollarSign className="size-16 mx-auto mb-4 opacity-50" />
            <p>Select year and branch to view fee structure</p>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            <div className="h-24 bg-muted rounded-lg animate-pulse" />
            <div className="h-64 bg-muted rounded-lg animate-pulse" />
          </div>
        ) : (
          <>
            <Card className="mb-8">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground">Total Fees</p>
                <p className="text-3xl font-bold">₹{data.total.toLocaleString("en-IN")}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {year} Year • {branch}
                </p>
              </CardContent>
            </Card>

            {Object.keys(data.byCategory).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                {Object.entries(data.byCategory).map(([cat, amt]) => (
                  <Card key={cat}>
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground">{cat}</p>
                      <p className="text-lg font-semibold">₹{amt.toLocaleString("en-IN")}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {data.fees.length > 0 ? (
              <div className="rounded-lg border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Amount (₹)</TableHead>
                      <TableHead>Description</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.fees.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell>{f.category}</TableCell>
                        <TableCell className="font-medium">₹{f.amount.toLocaleString("en-IN")}</TableCell>
                        <TableCell className="text-muted-foreground">{f.description ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center py-8 text-muted-foreground">
                No fee structure found. Payment schedule and deadlines will be updated here.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  )
}
