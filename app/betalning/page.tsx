"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useCart } from "@/hooks/use-cart"
import { formatSEK } from "@/lib/utils/swedish"
import { CreditCard, Smartphone, Building, Lock, ArrowLeft } from "lucide-react"

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, clearCart } = useCart()
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [isProcessing, setIsProcessing] = useState(false)
  const [checkoutInfo, setCheckoutInfo] = useState<any>(null)

  useEffect(() => {
    // Load checkout info from localStorage
    const savedInfo = localStorage.getItem("checkout-info")
    if (savedInfo) {
      setCheckoutInfo(JSON.parse(savedInfo))
    } else {
      // Redirect back to cart if no checkout info
      router.push("/kassa")
    }
  }, [router])

  const handlePlaceOrder = async () => {
    setIsProcessing(true)

    // Mock payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Create mock order
    const orderId = `order-${Date.now()}`
    const orderData = {
      id: orderId,
      items: cart.items,
      totals: {
        ...cart.totals,
        total: cart.totals.total + (checkoutInfo?.orderType === "delivery" ? 49 * 1.25 : 0),
      },
      discounts: cart.discounts,
      type: checkoutInfo?.orderType || "pickup",
      customerInfo: checkoutInfo?.customerInfo,
      scheduledTime: checkoutInfo?.scheduledTime,
      paymentMethod,
      status: "pending",
      createdAt: new Date(),
    }

    // Store order for status page
    localStorage.setItem(`order-${orderId}`, JSON.stringify(orderData))

    // Clear cart and checkout info
    clearCart()
    localStorage.removeItem("checkout-info")

    // Redirect to order status
    router.push(`/order/${orderId}`)
  }

  if (!checkoutInfo) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">Laddar...</p>
          </div>
        </div>
      </CustomerLayout>
    )
  }

  const deliveryFee = checkoutInfo.orderType === "delivery" ? 49 * 1.25 : 0
  const finalTotal = cart.totals.total + deliveryFee

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Tillbaka till varukorg
        </Button>

        <h1 className="text-3xl font-bold mb-8">Betalning</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Methods */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Välj betalningsmetod
                </CardTitle>
                <CardDescription>Alla betalningar är säkra och krypterade</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                        <CreditCard className="w-5 h-5" />
                        <div>
                          <div className="font-medium">Kort</div>
                          <div className="text-sm text-muted-foreground">Visa, Mastercard, American Express</div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="swish" id="swish" />
                      <Label htmlFor="swish" className="flex items-center gap-3 cursor-pointer flex-1">
                        <Smartphone className="w-5 h-5" />
                        <div>
                          <div className="font-medium">Swish</div>
                          <div className="text-sm text-muted-foreground">Betala med din mobil</div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-4 border rounded-lg">
                      <RadioGroupItem value="klarna" id="klarna" />
                      <Label htmlFor="klarna" className="flex items-center gap-3 cursor-pointer flex-1">
                        <Building className="w-5 h-5" />
                        <div>
                          <div className="font-medium">Klarna</div>
                          <div className="text-sm text-muted-foreground">Betala senare eller dela upp</div>
                        </div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Security Notice */}
            <Alert>
              <Lock className="h-4 w-4" />
              <AlertDescription>
                Din betalning är säker. Vi använder SSL-kryptering för att skydda dina uppgifter.
              </AlertDescription>
            </Alert>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Beställningssammanfattning</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Customer Info */}
                <div className="space-y-2">
                  <h4 className="font-medium">Kontaktuppgifter</h4>
                  <div className="text-sm text-muted-foreground">
                    <p>{checkoutInfo.customerInfo.name}</p>
                    <p>{checkoutInfo.customerInfo.phone}</p>
                    {checkoutInfo.customerInfo.email && <p>{checkoutInfo.customerInfo.email}</p>}
                  </div>
                </div>

                <Separator />

                {/* Delivery Info */}
                <div className="space-y-2">
                  <h4 className="font-medium">{checkoutInfo.orderType === "delivery" ? "Leverans" : "Avhämtning"}</h4>
                  <div className="text-sm text-muted-foreground">
                    {checkoutInfo.orderType === "delivery" ? (
                      <p>{checkoutInfo.customerInfo.address}</p>
                    ) : (
                      <p>Drottninggatan 45, 111 21 Stockholm</p>
                    )}
                    {checkoutInfo.scheduledTime ? (
                      <p>
                        {new Date(checkoutInfo.scheduledTime).toLocaleString("sv-SE", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    ) : (
                      <p>Så snart som möjligt (ca 20-30 minuter)</p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Items */}
                <div className="space-y-2">
                  <h4 className="font-medium">Artiklar ({cart.items.length})</h4>
                  <div className="space-y-1">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.qty}x {item.dishName}
                        </span>
                        <span>{formatSEK(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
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

                  {checkoutInfo.orderType === "delivery" && (
                    <div className="flex justify-between">
                      <span>Leverans (inkl. moms):</span>
                      <span>{formatSEK(49 * 1.25)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Moms (25%):</span>
                    <span>{formatSEK(cart.totals.tax + (checkoutInfo.orderType === "delivery" ? 49 * 0.25 : 0))}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-bold text-lg">
                    <span>Totalt:</span>
                    <span>{formatSEK(finalTotal)}</span>
                  </div>
                </div>

                <Button onClick={handlePlaceOrder} disabled={isProcessing} className="w-full" size="lg">
                  {isProcessing ? "Behandlar beställning..." : `Beställ och betala ${formatSEK(finalTotal)}`}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
