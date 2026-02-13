"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAdmin?: boolean
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) return
    if (!user) {
      const redirectTo = pathname || "/dashboard"
      router.replace(`/login?redirect=${encodeURIComponent(redirectTo)}`)
      return
    }
    if (requireAdmin && user.role?.toLowerCase() !== "admin") {
      router.replace("/dashboard")
    }
  }, [user, loading, requireAdmin, router, pathname])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin size-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!user) return null
  if (requireAdmin && user.role?.toLowerCase() !== "admin") return null

  return <>{children}</>
}
