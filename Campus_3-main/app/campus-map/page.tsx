"use client"

import { useState } from "react"
import { MapPin, Search, Building2, Navigation } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import Link from "next/link"

type BuildingType = "Academic" | "Hostel" | "Admin" | "Sports" | "Library" | "Canteen"

interface Building {
  id: string
  name: string
  type: BuildingType
  departments?: string
  facilities?: string
  floors?: number
  hours?: string
}

const BUILDINGS: Building[] = [
  { id: "1", name: "Main Block", type: "Academic", departments: "CSE, IT", facilities: "Labs, Classrooms", floors: 4, hours: "8 AM - 6 PM" },
  { id: "2", name: "ECE Block", type: "Academic", departments: "ECE, EEE", facilities: "Labs, Seminar Hall", floors: 3, hours: "8 AM - 6 PM" },
  { id: "3", name: "MECH Block", type: "Academic", departments: "MECH, Civil", facilities: "Workshop, Labs", floors: 4, hours: "8 AM - 6 PM" },
  { id: "4", name: "Administration", type: "Admin", facilities: "Principal Office, Accounts", floors: 2, hours: "9 AM - 5 PM" },
  { id: "5", name: "Library", type: "Library", facilities: "Reading Hall, Digital Section", floors: 3, hours: "8 AM - 8 PM" },
  { id: "6", name: "Sports Complex", type: "Sports", facilities: "Gym, Indoor Courts", floors: 2, hours: "6 AM - 9 PM" },
  { id: "7", name: "Boys Hostel A", type: "Hostel", floors: 3, hours: "24/7" },
  { id: "8", name: "Girls Hostel", type: "Hostel", floors: 3, hours: "24/7" },
  { id: "9", name: "Canteen", type: "Canteen", facilities: "Dining Hall", floors: 1, hours: "7 AM - 9 PM" },
]

const TYPES: BuildingType[] = ["Academic", "Hostel", "Admin", "Sports", "Library", "Canteen"]

export default function CampusMapPage() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [selected, setSelected] = useState<Building | null>(null)

  const filtered = BUILDINGS.filter((b) => {
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === "all" || b.type === typeFilter
    return matchSearch && matchType
  })

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/home">← Back</Link>
          </Button>
          <h1 className="text-xl font-semibold mt-2">Campus Map</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr,340px]">
          <div>
            <div className="rounded-xl border bg-muted/30 aspect-[4/3] flex items-center justify-center relative overflow-hidden">
              <MapPin className="size-24 text-muted-foreground/50" />
              <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-muted-foreground">
                Interactive map view coming soon
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" size="sm" className="gap-2">
                <Navigation className="size-4" />
                Get Directions
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search buildings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {filtered.map((b) => (
                <Card
                  key={b.id}
                  className={`cursor-pointer transition-colors ${selected?.id === b.id ? "border-primary" : ""}`}
                  onClick={() => setSelected(b)}
                >
                  <CardContent className="p-4 flex items-center gap-3">
                    <Building2 className="size-8 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{b.name}</p>
                      <p className="text-sm text-muted-foreground">{b.type}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {selected && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>{selected.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {selected.departments && (
                <p>
                  <span className="font-medium">Departments:</span> {selected.departments}
                </p>
              )}
              {selected.facilities && (
                <p>
                  <span className="font-medium">Facilities:</span> {selected.facilities}
                </p>
              )}
              {selected.floors && (
                <p>
                  <span className="font-medium">Floors:</span> {selected.floors}
                </p>
              )}
              {selected.hours && (
                <p>
                  <span className="font-medium">Hours:</span> {selected.hours}
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
