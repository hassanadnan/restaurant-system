"use client"

import type React from "react"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { AuthProvider } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  // Public admin routes that don't require authentication
  const publicRoutes = ["/admin/login", "/admin/otp", "/admin/unauthorized"]
  const isPublicRoute = publicRoutes.includes(pathname)

  useEffect(() => {
    // Redirect from /admin to /admin/dashboard for authenticated users
    if (pathname === "/admin") {
      router.push("/admin/dashboard")
    }
  }, [pathname, router])

  // For public routes, render directly
  if (isPublicRoute) {
    return <>{children}</>
  }

  // For protected routes, use ProtectedRoute component
  return (
    <ProtectedRoute 
      requireAdmin={true}
      redirectTo="/admin/login"
      showRetry={true}
    >
      {children}
    </ProtectedRoute>
  )
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AuthProvider>
  )
}
