"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Users, Mail, User, Building2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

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

export default function ClubDetailPage() {
  const params = useParams()
  const [club, setClub] = useState<Club | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = params.id as string
    if (!id) return
    fetch(`/api/clubs?id=${id}`)
      .then((res) => res.json())
      .then(setClub)
      .catch(() => setClub(null))
      .finally(() => setLoading(false))
  }, [params.id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin size-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Club not found</p>
        <Button asChild>
          <Link href="/clubs">Back to Clubs</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/clubs">← Back to Clubs</Link>
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-[1fr,300px]">
          <div>
            <div className="aspect-video rounded-lg bg-muted mb-6 overflow-hidden">
              {club.imageUrl ? (
                <img
                  src={club.imageUrl}
                  alt={club.name}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Users className="size-24 text-muted-foreground/50" />
                </div>
              )}
            </div>
            <h1 className="text-2xl font-bold">{club.name}</h1>
            <p className="text-muted-foreground mt-1">{club.category}</p>
            <p className="mt-4 text-foreground/90">{club.description || "No description available."}</p>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Recent Events</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Events organized by this club will appear here.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="size-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">President</p>
                    <p className="text-muted-foreground">{club.president}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Building2 className="size-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Faculty Advisor</p>
                    <p className="text-muted-foreground">{club.faculty}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{club.members} members</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gallery</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Club activity photos coming soon.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
