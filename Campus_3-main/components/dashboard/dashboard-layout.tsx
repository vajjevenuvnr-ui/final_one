"use client"

import React from "react"
import { Sidebar } from "./sidebar"
import { AIChatWidget } from "@/components/chat/ai-chat-widget"
import { MobileBottomNav } from "./mobile-bottom-nav"
import { useAuth } from "@/contexts/auth-context"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <Sidebar />
      <main className="lg:pl-64">
        {children}
      </main>
      {user && <AIChatWidget />}
      {user && <MobileBottomNav />}
    </div>
  )
}
