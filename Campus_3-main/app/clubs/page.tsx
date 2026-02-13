"use client"

import { useState, useEffect } from "react"
import { Users } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface Club {
  id: string
  name: string
  description: string
  category: string
  president: string
  faculty: string
  imageUrl?: string | null
  members: number
}

const CATEGORIES = ["All", "Technical", "Cultural", "Sports", "Literary", "NSS", "NCC"]

export default function ClubsPage() {
  const [data, setData] = useState<{ clubs: Club[]; total: number }>({ clubs: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState("All")

  useEffect(() => {
    let url = "/api/clubs?limit=50"
    if (category !== "All") url += `&category=${encodeURIComponent(category)}`
    fetch(url)
      .then((res) => res.json())
      .then((d) => setData({ clubs: d.clubs ?? [], total: d.total ?? 0 }))
      .catch(() => setData({ clubs: [], total: 0 }))
      .finally(() => setLoading(false))
  }, [category])

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/home">← Back</Link>
            </Button>
            <h1 className="text-xl font-semibold">Clubs & Chapters</h1>
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-muted" />
                <CardContent className="p-4 space-y-2">
                  <div className="h-5 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : data.clubs.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="size-16 mx-auto mb-4 opacity-50" />
            <p>No clubs found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.clubs.map((club) => (
              <Link key={club.id} href={`/clubs/${club.id}`}>
                <Card className="h-full hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden">
                  <div className="aspect-video bg-muted relative">
                    {club.imageUrl ? (
                      <img
                        src={club.imageUrl}
                        alt={club.name}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Users className="size-16 text-muted-foreground/50" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold">{club.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{club.category}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      President: {club.president} • {club.members} members
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
