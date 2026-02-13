import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { formatDistanceToNow } from "date-fns"

export async function GET() {
  try {
    const [complaints, alerts] = await Promise.all([
      prisma.complaint.findMany({ take: 10, orderBy: { createdAt: "desc" } }),
      prisma.alert.findMany({ take: 10, orderBy: { postedAt: "desc" } }),
    ])

    const complaintItems = complaints.map((c) => ({
      id: c.id,
      type: "complaint" as const,
      title: "Complaint submitted",
      description: `${c.issueType} - ${c.studentName}`,
      time: formatDistanceToNow(new Date(c.createdAt), { addSuffix: true }),
      status: c.status === "Resolved" ? "resolved" : c.status === "In Progress" ? "in-progress" : "pending",
    }))

    const alertItems = alerts.map((a) => ({
      id: `alert-${a.id}`,
      type: "alert" as const,
      title: a.title,
      description: a.description.slice(0, 60) + (a.description.length > 60 ? "..." : ""),
      time: formatDistanceToNow(new Date(a.postedAt), { addSuffix: true }),
      status: a.urgency === "Critical" ? "active" : "in-progress",
    }))

    const combined = [...complaintItems, ...alertItems]
      .sort((a, b) => {
        const timeA = a.type === "complaint"
          ? complaints.find((x) => x.id === a.id)?.createdAt ?? ""
          : alerts.find((x) => `alert-${x.id}` === a.id)?.postedAt ?? ""
        const timeB = b.type === "complaint"
          ? complaints.find((x) => x.id === b.id)?.createdAt ?? ""
          : alerts.find((x) => `alert-${x.id}` === b.id)?.postedAt ?? ""
        return new Date(timeB).getTime() - new Date(timeA).getTime()
      })
      .slice(0, 8)

    return NextResponse.json(combined)
  } catch (error) {
    console.error("Activity API Error:", error)
    return NextResponse.json(
      { error: "Failed to fetch activity" },
      { status: 500 }
    )
  }
}
