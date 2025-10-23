'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/contexts/language-context"
import { useRouter } from "next/navigation"
import { ShieldX } from "lucide-react"

export default function UnauthorizedPage() {
  const { language } = useLanguage()
  const router = useRouter()

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldX className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold">
            {language === "sv" ? "Åtkomst nekad" : "Access Denied"}
          </CardTitle>
          <CardDescription>
            {language === "sv" 
              ? "Du har inte behörighet att komma åt admin-panelen." 
              : "You don't have permission to access the admin panel."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            {language === "sv" 
              ? "Kontakta din systemadministratör för att få tillgång till admin-funktioner." 
              : "Contact your system administrator to get access to admin features."}
          </p>
          
          <div className="flex flex-col space-y-2">
            <Button 
              onClick={() => router.push("/admin/login")}
              className="w-full"
            >
              {language === "sv" ? "Tillbaka till inloggning" : "Back to Login"}
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => router.push("/")}
              className="w-full"
            >
              {language === "sv" ? "Gå till startsidan" : "Go to Homepage"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}