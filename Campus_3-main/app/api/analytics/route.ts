import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { subDays, startOfDay, endOfDay } from "date-fns"

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export async function GET() {
  try {
    const today = new Date()
    const result = await Promise.all(
      [6, 5, 4, 3, 2, 1, 0].map(async (daysAgo) => {
        const date = subDays(today, daysAgo)
        const dayStart = startOfDay(date)
        const dayEnd = endOfDay(date)
        const name = DAY_NAMES[date.getDay() === 0 ? 6 : date.getDay() - 1]

        const [complaints, resolved] = await Promise.all([
          prisma.complaint.count({
            where: { createdAt: { gte: dayStart, lte: dayEnd } },
          }),
          prisma.complaint.count({
            where: {
              status: "Resolved",
              updatedAt: { gte: dayStart, lte: dayEnd },
            },
          }),
        ])
        return { name, complaints, resolved }
      })
    )

    return NextResponse.json(result)
  } catch (error) {
    console.error("Analytics API Error:", error)
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    )
  }
}
