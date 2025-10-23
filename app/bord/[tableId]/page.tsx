"use client"

import { useParams } from "next/navigation"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { QrCode, Users } from "lucide-react"

export default function TableOrderPage() {
  const params = useParams()
  const tableId = params.tableId as string

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Table Banner */}
        <Alert className="mb-8 border-primary bg-primary/5">
          <QrCode className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="font-medium">Du beställer för bord {tableId}</span>
            </div>
            <Badge variant="outline">QR-beställning</Badge>
          </AlertDescription>
        </Alert>

        {/* Welcome Message */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Välkommen till bord {tableId}!</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Beställ enkelt från din plats. Din beställning kommer att levereras direkt till ditt bord.
          </p>
          <Button asChild size="lg" className="text-lg px-8">
            <Link href="/meny">Visa meny och beställ</Link>
          </Button>
        </div>

        {/* Instructions */}
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-xl font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold">Välj dina rätter</h3>
              <p className="text-sm text-muted-foreground">Bläddra i vår meny och välj vad du vill beställa</p>
            </div>

            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-xl font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold">Slutför beställning</h3>
              <p className="text-sm text-muted-foreground">Granska din varukorg och genomför betalningen</p>
            </div>

            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <span className="text-xl font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold">Vänta på maten</h3>
              <p className="text-sm text-muted-foreground">Din mat tillagas och serveras direkt till ditt bord</p>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-12 p-6 bg-muted/50 rounded-lg max-w-2xl mx-auto">
          <h3 className="font-semibold mb-3">Behöver du hjälp?</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Om du har frågor eller behöver hjälp med din beställning, tveka inte att vinka till vår personal.
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Bordsnummer:</strong> {tableId} • <strong>QR-kod skannad:</strong>{" "}
            {new Date().toLocaleTimeString("sv-SE")}
          </p>
        </div>
      </div>
    </CustomerLayout>
  )
}
