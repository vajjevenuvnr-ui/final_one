"use client"

import { useState, useEffect } from "react"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const fallbackData = [
  { name: "Mon", complaints: 0, resolved: 0 },
  { name: "Tue", complaints: 0, resolved: 0 },
  { name: "Wed", complaints: 0, resolved: 0 },
  { name: "Thu", complaints: 0, resolved: 0 },
  { name: "Fri", complaints: 0, resolved: 0 },
  { name: "Sat", complaints: 0, resolved: 0 },
  { name: "Sun", complaints: 0, resolved: 0 },
]

export function AnalyticsChart() {
  const [data, setData] = useState(fallbackData)

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.ok ? res.json() : fallbackData)
      .then(setData)
      .catch(() => setData(fallbackData))
  }, [])
  return (
    <div className="rounded-xl bg-card border border-border p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-card-foreground">Operations Analytics</h3>
          <p className="text-xs text-muted-foreground mt-1">Complaints vs Resolved this week</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-chart-1" />
            <span className="text-xs text-muted-foreground">Complaints</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-chart-2" />
            <span className="text-xs text-muted-foreground">Resolved</span>
          </div>
        </div>
      </div>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.7 0.15 160)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="oklch(0.7 0.15 160)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="oklch(0.6 0.18 250)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="oklch(0.6 0.18 250)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "oklch(0.16 0.01 250)",
                border: "1px solid oklch(0.28 0.01 250)",
                borderRadius: "8px",
                color: "oklch(0.95 0 0)",
              }}
            />
            <Area
              type="monotone"
              dataKey="complaints"
              stroke="oklch(0.7 0.15 160)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorComplaints)"
            />
            <Area
              type="monotone"
              dataKey="resolved"
              stroke="oklch(0.6 0.18 250)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorResolved)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
