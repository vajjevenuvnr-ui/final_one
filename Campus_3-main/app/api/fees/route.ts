import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const year = searchParams.get("year")
    const branch = searchParams.get("branch")

    const where: { year?: string; branch?: string } = {}
    if (year) where.year = year
    if (branch) where.branch = branch

    const fees = await prisma.feeStructure.findMany({
      where: Object.keys(where).length ? where : undefined,
    })

    const byCategory = fees.reduce<Record<string, number>>((acc, f) => {
      acc[f.category] = (acc[f.category] ?? 0) + f.amount
      return acc
    }, {})

    const total = Object.values(byCategory).reduce((a, b) => a + b, 0)

    return NextResponse.json({ fees, byCategory, total })
  } catch (error) {
    console.error("Fees GET error:", error)
    return NextResponse.json({ error: "Failed to fetch fee structure" }, { status: 500 })
  }
}
