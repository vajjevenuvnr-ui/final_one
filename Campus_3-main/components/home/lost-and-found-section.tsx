"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Package, MapPin, Calendar, Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

interface LostAndFoundItem {
  id: string
  itemName: string
  description: string
  imageUrl: string | null
  dateFound: string
  location: string
  contact: string | null
  status: string
}

export function LostAndFoundSection() {
  const [items, setItems] = useState<LostAndFoundItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/lost-found")
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data.filter((i: LostAndFoundItem) => i.status === "Available") : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = items.filter(
    (i) =>
      !search ||
      i.itemName.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase()) ||
      i.location.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16 px-4"
    >
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-semibold text-center mb-4">Lost and Found</h2>
        <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
          Browse lost items reported on campus. Found something? Sign in to report it.
        </p>

        <div className="relative max-w-md mx-auto mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by item name, description, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-muted" />
                <CardContent className="p-4">
                  <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground rounded-lg border border-dashed">
            <Package className="size-16 mx-auto mb-4 opacity-50" />
            <p>No lost items listed at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-muted relative">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.itemName}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="size-24 text-muted-foreground/50" />
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold">{item.itemName}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{item.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                    <MapPin className="size-3 shrink-0" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="size-3 shrink-0" />
                    <span>Found: {item.dateFound}</span>
                  </div>
                  {item.contact && (
                    <p className="text-xs text-primary mt-2">Contact: {item.contact}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  )
}
