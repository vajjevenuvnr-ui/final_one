"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import useEmblaCarousel from "embla-carousel-react"
import Autoplay from "embla-carousel-autoplay"
import { Briefcase, GraduationCap } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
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

export function PlacementsCarouselSection() {
  const [placements, setPlacements] = useState<Placement[]>([])
  const [loading, setLoading] = useState(true)
  const [emblaRef] = useEmblaCarousel(
    { loop: true, align: "start", containScroll: "trimSnaps" },
    [Autoplay({ delay: 4000 })]
  )

  useEffect(() => {
    fetch("/api/placements")
      .then((res) => res.json())
      .then((data) => setPlacements(Array.isArray(data) ? data : []))
      .catch(() => setPlacements([]))
      .finally(() => setLoading(false))
  }, [])

  const displayPlacements = placements.length > 0 ? placements : [
    { id: "1", companyName: "Google", studentName: "Rahul K.", package: 45, branch: "CSE", year: "2024", role: "SDE", imageUrl: null, date: "2024-01-15" },
    { id: "2", companyName: "Microsoft", studentName: "Priya S.", package: 38, branch: "ECE", year: "2024", role: "Data Analyst", imageUrl: null, date: "2024-02-01" },
    { id: "3", companyName: "Amazon", studentName: "Amit R.", package: 42, branch: "CSE", year: "2024", role: "SDE", imageUrl: null, date: "2024-02-10" },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16 px-4 bg-muted/30"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold">Campus Placements</h2>
          <Button variant="outline" asChild>
            <Link href="/placements">View All Placements</Link>
          </Button>
        </div>
        {loading ? (
          <div className="flex gap-6 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="flex-shrink-0 w-[280px] animate-pulse">
                <CardContent className="p-6">
                  <div className="h-12 w-24 bg-muted rounded mb-4" />
                  <div className="h-24 w-24 rounded-full bg-muted mx-auto mb-4" />
                  <div className="h-5 bg-muted rounded w-3/4 mx-auto" />
                  <div className="h-4 bg-muted rounded w-1/2 mt-2 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6 -ml-4">
              {displayPlacements.map((p) => (
                <div key={p.id} className="flex-[0_0_85%] sm:flex-[0_0_40%] lg:flex-[0_0_30%] min-w-0 pl-4">
                  <Card className="h-full hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary/30">
                    <CardContent className="p-6 text-center">
                      <div className="flex justify-center mb-4">
                        <div className="h-12 px-4 py-2 rounded-lg bg-primary/10 text-primary font-semibold flex items-center gap-2">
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
                      <p className="text-sm text-muted-foreground">{p.role} • {p.branch}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.section>
  )
}
