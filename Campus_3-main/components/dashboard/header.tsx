"use client"

import { GlobalSearch } from "@/components/search/global-search"
import { NotificationPanel } from "@/components/notifications/notification-panel"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"

interface HeaderProps {
  title: string
  description?: string
}

export function Header({ title, description }: HeaderProps) {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 py-4 bg-background/80 backdrop-blur-md border-b border-border lg:px-6">
      <div className="pl-12 lg:pl-0">
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <GlobalSearch />
        <NotificationPanel />
        <ThemeToggle />
        <Avatar className="h-9 w-9 border-2 border-primary/30 min-w-[36px]">
          <AvatarFallback className="bg-primary/20 text-primary text-sm font-medium">
            {user?.name?.slice(0, 2).toUpperCase() ?? "AD"}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
