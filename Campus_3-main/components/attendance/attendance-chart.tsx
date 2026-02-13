"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts"

interface AttendanceSummary {
  subject: string
  totalClasses: number
  attendedClasses: number
  percentage: number
}

interface AttendanceChartProps {
  summary: AttendanceSummary[]
}

export function AttendanceChart({ summary }: AttendanceChartProps) {
  const barData = summary.map((s) => ({
    name: s.subject.length > 12 ? s.subject.slice(0, 12) + "…" : s.subject,
    percentage: s.percentage,
    attended: s.attendedClasses,
    total: s.totalClasses,
  }))

  const lineData = summary.map((s) => ({
    name: s.subject.slice(0, 8),
    percentage: s.percentage,
    threshold: 75,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-sm font-medium mb-4">Subject-wise Attendance</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis type="number" domain={[0, 100]} className="text-xs" />
              <YAxis type="category" dataKey="name" width={80} className="text-xs" />
              <Tooltip
                content={({ active, payload }) =>
                  active && payload?.[0] && (
                    <div className="rounded-lg border bg-background p-3 shadow-md">
                      <p className="font-medium">{payload[0].payload.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {payload[0].payload.attended} / {payload[0].payload.total} classes
                      </p>
                      <p className="text-sm font-medium">{payload[0].payload.percentage}%</p>
                    </div>
                  )
                }
              />
              <Bar dataKey="percentage" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-4">Attendance vs 75% Threshold</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis domain={[0, 100]} className="text-xs" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="percentage"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Your %"
              />
              <Line
                type="monotone"
                dataKey="threshold"
                stroke="hsl(var(--destructive))"
                strokeDasharray="5 5"
                strokeWidth={1}
                name="75% Required"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
