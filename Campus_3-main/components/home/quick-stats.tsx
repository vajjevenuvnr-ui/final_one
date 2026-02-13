"use client"

import { motion } from "framer-motion"
import { Users, GraduationCap, Briefcase } from "lucide-react"

const stats = [
  { label: "Students", value: "5,000+", icon: Users },
  { label: "Faculty", value: "250+", icon: GraduationCap },
  { label: "Placements", value: "95%", icon: Briefcase },
]

export function QuickStatsSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-16 px-4"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="flex flex-col items-center p-6 rounded-xl border bg-card hover:bg-accent/5 transition-colors"
          >
            <stat.icon className="size-12 text-primary mb-4" />
            <span className="text-3xl font-bold">{stat.value}</span>
            <span className="text-muted-foreground">{stat.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}
