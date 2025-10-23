"use client"

import React from "react"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useLanguage } from "@/contexts/language-context"
import { useAuth } from "@/contexts/auth-context"
import { SessionMonitor } from "@/components/auth/SessionMonitor"
import { mockRestaurant } from "@/lib/mock-data"
import {
  LayoutDashboard,
  Menu,
  ShoppingCart,
  CreditCard,
  BarChart3,
  Settings,
  Search,
  Bell,
  LogOut,
  User,
} from "lucide-react"

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { t, language } = useLanguage()
  const { user, signOut, isAuthenticated } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState("")

  const navigation = [
    { name: t("dashboard"), href: "/admin/dashboard", icon: LayoutDashboard },
    { name: t("menu"), href: "/admin/menu", icon: Menu },
    { name: t("orders"), href: "/admin/orders", icon: ShoppingCart },
    { name: language === "sv" ? "Betalningar" : "Payments", href: "/admin/payments", icon: CreditCard },
    { name: t("analytics"), href: "/admin/analytics", icon: BarChart3 },
    { name: t("settings"), href: "/admin/settings", icon: Settings },
  ]

  // Remove this useEffect as protection is now handled by middleware and ProtectedRoute

  const handleLogout = async () => {
    try {
      await signOut()
      router.push("/admin/login")
    } catch (error) {
      console.error('Logout error:', error)
      // Force redirect even if logout fails
      router.push("/admin/login")
    }
  }

  const getBreadcrumbs = () => {
    const segments = pathname.split("/").filter(Boolean)
    const breadcrumbs = []

    for (let i = 1; i < segments.length; i++) {
      const segment = segments[i]
      const href = "/" + segments.slice(0, i + 1).join("/")
      const name = segment.charAt(0).toUpperCase() + segment.slice(1)
      breadcrumbs.push({ name, href })
    }

    return breadcrumbs
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Session Monitor */}
      <SessionMonitor 
        warningThreshold={10}
        autoRefresh={true}
        showWarnings={true}
      />
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-sidebar border-r border-sidebar-border">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <h1 className="text-xl font-bold text-sidebar-foreground">{mockRestaurant.name}</h1>
            <p className="text-sm text-sidebar-foreground/60">{language === "sv" ? "Admin Panel" : "Admin Panel"}</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname.startsWith(item.href)
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          {/* Restaurant Status */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-sidebar-foreground/60">{language === "sv" ? "Status" : "Status"}</span>
              <Badge variant={mockRestaurant.isOpen ? "default" : "secondary"}>
                {mockRestaurant.isOpen ? t("active") : t("inactive")}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64">
        {/* Top Bar */}
        <header className="bg-card border-b border-border sticky top-0 z-10">
          <div className="flex items-center justify-between px-6 py-4">
            {/* Breadcrumbs */}
            <div className="flex items-center space-x-2 text-sm">
              <Link href="/admin/dashboard" className="text-muted-foreground hover:text-foreground">
                {language === "sv" ? "Admin" : "Admin"}
              </Link>
              {getBreadcrumbs().map((crumb, index) => (
                <React.Fragment key={crumb.href}>
                  <span className="text-muted-foreground">/</span>
                  <Link href={crumb.href} className="text-muted-foreground hover:text-foreground">
                    {crumb.name}
                  </Link>
                </React.Fragment>
              ))}
            </div>

            {/* Search and User Menu */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={t("search")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>

              <LanguageSwitcher />

              <Button variant="ghost" size="icon">
                <Bell className="w-5 h-5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>
                        {user?.email?.charAt(0).toUpperCase() || user?.phone?.charAt(-1) || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:block">
                      {user?.email || user?.phone || 'Admin'}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem>
                    <User className="w-4 h-4 mr-2" />
                    {language === "sv" ? "Profil" : "Profile"}
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="w-4 h-4 mr-2" />
                    {t("settings")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    {language === "sv" ? "Logga ut" : "Log out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
