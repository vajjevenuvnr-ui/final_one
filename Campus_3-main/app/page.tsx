"use client"

import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { HeroSection } from "@/components/home/hero-section"
import { QuickStatsSection } from "@/components/home/quick-stats"
import { NavigationCardsSection } from "@/components/home/navigation-cards"
import { NotificationsPanel } from "@/components/home/notifications-panel"
import { UpcomingEventsSection } from "@/components/home/upcoming-events"
import { PlacementsCarouselSection } from "@/components/home/placements-carousel"
import { LostAndFoundSection } from "@/components/home/lost-and-found-section"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="h-14 border-b bg-background/80 backdrop-blur" />
        <main className="flex-1 flex items-center justify-center py-20">
          <div className="animate-spin size-8 border-2 border-primary border-t-transparent rounded-full" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-semibold text-lg">
            Campus Portal
          </Link>
          <nav className="flex items-center gap-4">
            <NotificationsPanel inline />
            {user ? (
              <Button asChild size="sm">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link href="/login" className="text-sm hover:text-primary transition-colors">
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="pt-14">
        <HeroSection />
        <LostAndFoundSection />
        <QuickStatsSection />
        <NavigationCardsSection />
        <UpcomingEventsSection />
        <PlacementsCarouselSection />
      </main>
      <footer className="py-8 px-4 border-t text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Campus Portal. All rights reserved.
      </footer>
    </div>
  )
}
