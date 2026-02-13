"use client"

import { useState } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

interface NotificationsPanelProps {
  inline?: boolean
}

export function NotificationsPanel({ inline = false }: NotificationsPanelProps = {}) {
  const [open, setOpen] = useState(false)

  return (
    <div className={inline ? "relative z-10" : "fixed top-4 left-4 z-50"}>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className={inline ? "size-9" : "rounded-full size-12 shadow-lg bg-background/80 backdrop-blur"}
          >
            <Bell className="size-5" />
            <span className="sr-only">Notifications</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[320px] sm:w-[400px]">
          <SheetHeader>
            <SheetTitle>Notifications</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-2">
            <p className="text-sm text-muted-foreground">
              No new notifications. Check back later.
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
