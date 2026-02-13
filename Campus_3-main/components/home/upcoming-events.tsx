"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import useEmblaCarousel from "embla-carousel-react"
import { Calendar, MapPin } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  category: string
  imageUrl?: string | null
  organizer: string
}

export function UpcomingEventsSection() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [emblaRef] = useEmblaCarousel({
    loop: true,
    align: "start",
    containScroll: "trimSnaps",
  })

  useEffect(() => {
    fetch("/api/events?upcoming=true")
      .then((res) => res.json())
      .then((data) => setEvents(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  const displayEvents = events.length > 0 ? events : [
    { id: "1", title: "Tech Fest 2025", date: "2025-03-15", time: "9:00 AM", location: "Main Auditorium", category: "Cultural", imageUrl: null, organizer: "CSE Club", description: "" },
    { id: "2", title: "Career Workshop", date: "2025-03-20", time: "2:00 PM", location: "Seminar Hall", category: "Workshop", imageUrl: null, organizer: "Placement Cell", description: "" },
    { id: "3", title: "Sports Day", date: "2025-03-25", time: "8:00 AM", location: "Sports Complex", category: "Sports", imageUrl: null, organizer: "Sports Council", description: "" },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16 px-4"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold">Recent Events</h2>
          <Button variant="outline" asChild>
            <Link href="/events">View All</Link>
          </Button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-0">
                  <div className="h-40 bg-muted" />
                  <div className="p-4 space-y-2">
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6 -ml-4">
              {displayEvents.map((event, i) => (
                <div key={event.id} className="flex-[0_0_90%] sm:flex-[0_0_45%] lg:flex-[0_0_30%] min-w-0 pl-4">
                  <Link href={`/events?highlight=${event.id}`}>
                    <Card className="h-full hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden group">
                      <div className="aspect-video bg-muted relative overflow-hidden">
                        {event.imageUrl ? (
                          <img
                            src={event.imageUrl}
                            alt={event.title}
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Calendar className="size-16 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold line-clamp-1">{event.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <Calendar className="size-4 shrink-0" />
                          <span>{event.date} • {event.time}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="size-4 shrink-0" />
                          <span className="line-clamp-1">{event.location}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  )
}
