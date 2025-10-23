"use client"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { mockRestaurant } from "@/lib/mock-data"
import { useLanguage } from "@/contexts/language-context"

export default function HomePage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold">{mockRestaurant.name}</h1>
              <Badge variant={mockRestaurant.isOpen ? "default" : "secondary"}>
                {mockRestaurant.isOpen ? t("active") : t("inactive")}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline">
                <Link href="/admin/login">{t("adminPortal")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">{t("welcomeTitle")}</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">{t("restaurantDescription")}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/meny">{t("exploreMenu")}</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 bg-transparent">
              <Link href="/bord/1">{t("tableOrdering")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">{t("categories")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  🥗
                </div>
                <CardTitle>{t("appetizers")}</CardTitle>
                <CardDescription>
                  {t("language") === "sv"
                    ? "Läckra förrätter för att starta måltiden"
                    : "Delicious appetizers to start your meal"}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  🍽️
                </div>
                <CardTitle>{t("mains")}</CardTitle>
                <CardDescription>
                  {t("language") === "sv"
                    ? "Våra populära och vällagade huvudrätter"
                    : "Our popular and well-prepared main courses"}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  🍰
                </div>
                <CardTitle>{t("desserts")}</CardTitle>
                <CardDescription>
                  {t("language") === "sv" ? "Söta avslutningar på din måltid" : "Sweet endings to your meal"}
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  🍷
                </div>
                <CardTitle>{t("beverages")}</CardTitle>
                <CardDescription>
                  {t("language") === "sv"
                    ? "Drycker och cocktails för alla tillfällen"
                    : "Drinks and cocktails for all occasions"}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-semibold mb-4">{t("language") === "sv" ? "Kontakt" : "Contact"}</h4>
              <p className="text-muted-foreground">{mockRestaurant.address}</p>
              <p className="text-muted-foreground">{mockRestaurant.phone}</p>
              <p className="text-muted-foreground">{mockRestaurant.email}</p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">{t("openingHours")}</h4>
              <div className="space-y-1 text-muted-foreground">
                {t("language") === "sv" ? (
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
              <h4 className="font-semibold mb-4">{t("language") === "sv" ? "Information" : "Information"}</h4>
              <div className="space-y-2">
                <Link href="/integritet" className="block text-muted-foreground hover:text-foreground">
                  {t("language") === "sv" ? "Integritetspolicy" : "Privacy Policy"}
                </Link>
                <Link href="/villkor" className="block text-muted-foreground hover:text-foreground">
                  {t("language") === "sv" ? "Användarvillkor" : "Terms of Service"}
                </Link>
                <Link href="/kontakt" className="block text-muted-foreground hover:text-foreground">
                  {t("language") === "sv" ? "Kontakta oss" : "Contact us"}
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>
              &copy; 2024 {mockRestaurant.name}.{" "}
              {t("language") === "sv" ? "Alla rättigheter förbehållna." : "All rights reserved."}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
