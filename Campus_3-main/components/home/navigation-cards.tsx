"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
  Calendar,
  Users,
  BookOpen,
  Map,
  FileText,
  Bell,
  DollarSign,
  LogIn,
  UserPlus,
  Clock,
  ClipboardCheck,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const navCards = [
  { href: "/events", label: "Upcoming Events", icon: Calendar },
  { href: "/clubs", label: "Clubs & Chapters", icon: Users },
  { href: "/dashboard/syllabus", label: "Syllabus", icon: BookOpen },
  { href: "/dashboard/timetable", label: "Time Table", icon: Clock },
  { href: "/dashboard/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/campus-map", label: "Campus Map", icon: Map },
  { href: "/papers", label: "Previous Papers", icon: FileText },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/fees", label: "Fee Structure", icon: DollarSign },
]

export function NavigationCardsSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16 px-4"
    >
      <h2 className="text-2xl font-semibold text-center mb-10">Explore Campus</h2>
      <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {navCards.map((card, i) => (
          <motion.div
            key={card.href}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
          >
            <Link href={card.href}>
              <Card className="h-full hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group">
                <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                  <card.icon className="size-10 text-primary mb-3 group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">{card.label}</span>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: navCards.length * 0.05, duration: 0.3 }}
          className="col-span-2 sm:col-span-1"
        >
          <Card className="h-full border-primary/50 bg-primary/5 hover:bg-primary/10 transition-all">
            <CardContent className="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <LogIn className="size-10 text-primary" />
              <Button asChild className="w-full">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/signup">
                  <UserPlus className="size-4 mr-2" />
                  Sign Up
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.section>
  )
}
