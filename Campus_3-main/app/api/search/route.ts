import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import Fuse from "fuse.js"

const LIMIT_PER_CATEGORY = 5

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get("q")?.trim()
    if (!q || q.length < 2) {
      return NextResponse.json({
        events: [],
        clubs: [],
        announcements: [],
        papers: [],
      })
    }

    const [events, clubs, announcements, papers] = await Promise.all([
      prisma.event.findMany({ take: 20 }),
      prisma.club.findMany({ take: 20 }),
      prisma.announcement.findMany({ take: 20 }),
      prisma.previousPaper.findMany({ take: 20 }),
    ])

    const eventFuse = new Fuse(events, {
      keys: ["title", "description", "location", "category"],
      threshold: 0.4,
    })
    const clubFuse = new Fuse(clubs, {
      keys: ["name", "description", "category", "president"],
      threshold: 0.4,
    })
    const announcementFuse = new Fuse(announcements, {
      keys: ["title", "content"],
      threshold: 0.4,
    })
    const paperFuse = new Fuse(papers, {
      keys: ["subject", "year", "branch"],
      threshold: 0.4,
    })

    const searchResults = {
      events: eventFuse.search(q).slice(0, LIMIT_PER_CATEGORY).map((r) => ({ ...r.item, _score: r.score })),
      clubs: clubFuse.search(q).slice(0, LIMIT_PER_CATEGORY).map((r) => ({ ...r.item, _score: r.score })),
      announcements: announcementFuse.search(q).slice(0, LIMIT_PER_CATEGORY).map((r) => ({ ...r.item, _score: r.score })),
      papers: paperFuse.search(q).slice(0, LIMIT_PER_CATEGORY).map((r) => ({ ...r.item, _score: r.score })),
    }

    return NextResponse.json(searchResults)
  } catch (error) {
    console.error("Search error:", error)
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    )
  }
}
