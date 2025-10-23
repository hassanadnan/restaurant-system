"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useCart } from "@/hooks/use-cart"
import { formatSEK } from "@/lib/utils/swedish"
import { Plus, Minus, Trash2, MapPin, Clock, User } from "lucide-react"

export default function CartPage() {
  const router = useRouter()
  const { cart, itemCount, updateItemQuantity, removeItem, applyDiscountCode } = useCart()
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup")
  const [discountCode, setDiscountCode] = useState("")
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  })
  const [scheduledTime, setScheduledTime] = useState("")

  const handleApplyDiscount = () => {
    const success = applyDiscountCode(discountCode)
    if (!success) {
      alert("Ogiltig rabattkod")
    }
    setDiscountCode("")
  }

  const handleProceedToCheckout = () => {
    if (!customerInfo.name || !customerInfo.phone) {
      alert("Vänligen fyll i namn och telefonnummer")
      return
    }

    if (orderType === "delivery" && !customerInfo.address) {
      alert("Vänligen fyll i leveransadress")
      return
    }

    // Store customer info for checkout
    localStorage.setItem("checkout-info", JSON.stringify({ orderType, customerInfo, scheduledTime }))
    router.push("/betalning")
  }

  if (itemCount === 0) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center max-w-md mx-auto">
            <h1 className="text-3xl font-bold mb-4">Din varukorg är tom</h1>
            <p className="text-muted-foreground mb-6">Lägg till några läckra rätter från vår meny</p>
            <Button onClick={() => router.push("/meny")} size="lg">
              Visa meny
            </Button>
          </div>
        </div>
      </CustomerLayout>
    )
  }

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Varukorg ({itemCount} artiklar)</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Type */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Leveranstyp
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={orderType} onValueChange={(value: "pickup" | "delivery") => setOrderType(value)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup">Avhämtning (gratis)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery">Hemleverans (+49 kr)</Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Scheduled Time */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Tid för {orderType === "pickup" ? "avhämtning" : "leverans"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  min={new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16)} // 30 min from now
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Lämna tomt för så snart som möjligt (ca 20-30 minuter)
                </p>
              </CardContent>
            </Card>

            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Kontaktuppgifter
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Namn *</Label>
                    <Input
                      id="name"
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ditt namn"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Telefon *</Label>
                    <Input
                      id="phone"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+46 70 123 45 67"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">E-post (valfritt)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="din@email.se"
                  />
                </div>

                {orderType === "delivery" && (
                  <div>
                    <Label htmlFor="address">Leveransadress *</Label>
                    <Input
                      id="address"
                      value={customerInfo.address}
                      onChange={(e) => setCustomerInfo((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="Gatuadress, postnummer, stad"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="notes">Anteckningar (valfritt)</Label>
                  <Textarea
                    id="notes"
                    value={customerInfo.notes}
                    onChange={(e) => setCustomerInfo((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Särskilda önskemål eller instruktioner..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Cart Items */}
            <Card>
              <CardHeader>
                <CardTitle>Dina artiklar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 border rounded-lg">
                    {/* Image */}
                    <div className="w-20 h-20 relative rounded-md overflow-hidden bg-muted shrink-0">
                      {item.dishImage ? (
                        <Image
                          src={item.dishImage || "/placeholder.svg"}
                          alt={item.dishName}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">Bild</span>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <h4 className="font-medium">{item.dishName}</h4>

                      {/* Ingredients */}
                      {item.selectedIngredientNames.length > 0 && (
                        <p className="text-sm text-muted-foreground">+{item.selectedIngredientNames.join(", ")}</p>
                      )}

                      {/* Drink */}
                      {item.selectedDrink && (
                        <p className="text-sm text-muted-foreground">Dryck: {item.selectedDrink}</p>
                      )}

                      {/* Price and Controls */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3">
                          <Button variant="outline" size="sm" onClick={() => updateItemQuantity(item.id, item.qty - 1)}>
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="font-medium w-8 text-center">{item.qty}</span>
                          <Button variant="outline" size="sm" onClick={() => updateItemQuantity(item.id, item.qty + 1)}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-medium">{formatSEK(item.lineTotal)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Discount Code */}
            <Card>
              <CardHeader>
                <CardTitle>Rabattkod</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ange rabattkod"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                  />
                  <Button onClick={handleApplyDiscount} variant="outline">
                    Använd
                  </Button>
                </div>
                {cart.discountCode && (
                  <div className="mt-2">
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      {cart.discountCode} tillämpat
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Beställningssammanfattning</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Delsumma:</span>
                  <span>{formatSEK(cart.totals.subtotal)}</span>
                </div>

                {cart.discounts > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Rabatt ({cart.discountCode}):</span>
                    <span>-{formatSEK(cart.discounts)}</span>
                  </div>
                )}

                {orderType === "delivery" && (
                  <div className="flex justify-between">
                    <span>Leverans:</span>
                    <span>{formatSEK(49)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Moms (25%):</span>
                  <span>{formatSEK(cart.totals.tax + (orderType === "delivery" ? 49 * 0.25 : 0))}</span>
                </div>

                <Separator />

                <div className="flex justify-between font-bold text-lg">
                  <span>Totalt:</span>
                  <span>{formatSEK(cart.totals.total + (orderType === "delivery" ? 49 * 1.25 : 0))}</span>
                </div>

                <Button onClick={handleProceedToCheckout} className="w-full" size="lg">
                  Gå till betalning
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
