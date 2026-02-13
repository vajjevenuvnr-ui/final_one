"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BackToDashboardProps {
  className?: string
  variant?: "default" | "outline" | "ghost"
}

export function BackToDashboard({ className, variant = "ghost" }: BackToDashboardProps) {
  return (
    <Button variant={variant} size="sm" asChild className={className}>
      <Link href="/dashboard">
        <ArrowLeft className="size-4 mr-1" />
        Back to Dashboard
      </Link>
    </Button>
  )
}
