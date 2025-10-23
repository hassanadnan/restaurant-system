"use client"

import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { CartSheet } from "@/components/customer/cart-sheet"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useCart } from "@/hooks/use-cart"
import { useLanguage } from "@/contexts/language-context"
import { mockRestaurant } from "@/lib/mock-data"
import { ShoppingCart, Menu, Phone, Mail, MapPin } from "lucide-react"

interface CustomerLayoutProps {
  children: React.ReactNode
  showCart?: boolean
}

export function CustomerLayout({ children, showCart = true }: CustomerLayoutProps) {
  const { itemCount } = useCart()
  const { t, language } = useLanguage()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="text-xl font-bold hover:text-primary transition-colors">
                {mockRestaurant.name}
              </Link>
              <Badge variant={mockRestaurant.isOpen ? "default" : "secondary"}>
                {mockRestaurant.isOpen ? t("active") : t("inactive")}
              </Badge>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/meny" className="text-sm font-medium hover:text-primary transition-colors">
                {t("menu")}
              </Link>
              <Link href="/om-oss" className="text-sm font-medium hover:text-primary transition-colors">
                {language === "sv" ? "Om oss" : "About us"}
              </Link>
              <Link href="/kontakt" className="text-sm font-medium hover:text-primary transition-colors">
                {language === "sv" ? "Kontakt" : "Contact"}
              </Link>
            </nav>

            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <LanguageSwitcher />

              {showCart && (
                <CartSheet>
                  <Button variant="outline" size="sm" className="relative bg-transparent">
                    <ShoppingCart className="w-4 h-4" />
                    {itemCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                        {itemCount}
                      </Badge>
                    )}
                    <span className="hidden sm:inline ml-2">{t("cart")}</span>
                  </Button>
                </CartSheet>
              )}

              {/* Mobile Menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="md:hidden">
                    <Menu className="w-4 h-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <div className="flex flex-col gap-4 mt-8">
                    {/* Language Switcher */}
                    <div className="pb-4 border-b">
                      <LanguageSwitcher />
                    </div>
                    <Link href="/meny" className="text-lg font-medium">
                      {t("menu")}
                    </Link>
                    <Link href="/om-oss" className="text-lg font-medium">
                      {language === "sv" ? "Om oss" : "About us"}
                    </Link>
                    <Link href="/kontakt" className="text-lg font-medium">
                      {language === "sv" ? "Kontakt" : "Contact"}
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t py-12 px-4 mt-16">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-semibold mb-4">{language === "sv" ? "Kontakt" : "Contact"}</h4>
              <div className="space-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{mockRestaurant.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>{mockRestaurant.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{mockRestaurant.email}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t("openingHours")}</h4>
              <div className="space-y-1 text-muted-foreground">
                {language === "sv" ? (
                  <>
                    <p>Mån-Ons: 11:00-22:00</p>
                    <p>Tor-Fre: 11:00-23:00</p>
                    <p>Lör: 12:00-23:00</p>
                    <p>Sön: 12:00-21:00</p>
                  </>
                ) : (
                  <>
                    <p>Mon-Wed: 11:00-22:00</p>
                    <p>Thu-Fri: 11:00-23:00</p>
                    <p>Sat: 12:00-23:00</p>
                    <p>Sun: 12:00-21:00</p>
                  </>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{language === "sv" ? "Information" : "Information"}</h4>
              <div className="space-y-2">
                <Link
                  href="/integritet"
                  className="block text-muted-foreground hover:text-foreground transition-colors"
                >
                  {language === "sv" ? "Integritetspolicy" : "Privacy Policy"}
                </Link>
                <Link href="/villkor" className="block text-muted-foreground hover:text-foreground transition-colors">
                  {language === "sv" ? "Användarvillkor" : "Terms of Service"}
                </Link>
                <Link href="/kontakt" className="block text-muted-foreground hover:text-foreground transition-colors">
                  {language === "sv" ? "Kontakta oss" : "Contact us"}
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>
              &copy; 2024 {mockRestaurant.name}.{" "}
              {language === "sv" ? "Alla rättigheter förbehållna." : "All rights reserved."}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
