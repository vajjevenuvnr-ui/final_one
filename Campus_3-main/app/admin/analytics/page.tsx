"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({
    complaints: 0,
    resolved: 0,
    events: 0,
    placements: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch("/api/complaints").then((r) => r.json()),
      fetch("/api/events").then((r) => r.json()),
      fetch("/api/placements").then((r) => r.json()),
    ]).then(([complaints, events, placements]) => {
      const compList = Array.isArray(complaints) ? complaints : []
      const resolved = compList.filter((c: { status: string }) => c.status === "Resolved").length
      setStats({
        complaints: compList.length,
        resolved,
        events: Array.isArray(events) ? events.length : 0,
        placements: Array.isArray(placements) ? placements.length : 0,
      })
      setLoading(false)
    })
  }, [])

  const chartData = [
    { name: "Complaints", total: stats.complaints },
    { name: "Resolved", total: stats.resolved },
    { name: "Events", total: stats.events },
    { name: "Placements", total: stats.placements },
  ]

  return (
    <DashboardLayout>
      <Header title="Analytics" description="Campus engagement and metrics" />
      <div className="p-4 lg:p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Total Complaints</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.complaints}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Resolved</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.resolved}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Events</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.events}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Placements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stats.placements}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 bg-muted animate-pulse rounded" />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
