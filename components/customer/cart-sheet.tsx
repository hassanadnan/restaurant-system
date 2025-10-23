"use client"

import type React from "react"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/hooks/use-cart"
import { formatSEK } from "@/lib/utils/swedish"
import { ShoppingCart, Plus, Minus, Trash2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface CartSheetProps {
  children: React.ReactNode
}

export function CartSheet({ children }: CartSheetProps) {
  const { cart, itemCount, updateItemQuantity, removeItem } = useCart()

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Varukorg ({itemCount})
          </SheetTitle>
          <SheetDescription>Granska dina valda rätter innan du går till kassan</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {cart.items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">Din varukorg är tom</p>
                <Button asChild>
                  <Link href="/meny">Börja handla</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3 p-3 border rounded-lg">
                    {/* Image */}
                    <div className="w-16 h-16 relative rounded-md overflow-hidden bg-muted shrink-0">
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
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-1">{item.dishName}</h4>

                      {/* Ingredients */}
                      {item.selectedIngredientNames.length > 0 && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          +{item.selectedIngredientNames.join(", ")}
                        </p>
                      )}

                      {/* Drink */}
                      {item.selectedDrink && (
                        <p className="text-xs text-muted-foreground">Dryck: {item.selectedDrink}</p>
                      )}

                      {/* Price and Quantity Controls */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 w-6 p-0 bg-transparent"
                            onClick={() => updateItemQuantity(item.id, item.qty - 1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="text-sm font-medium w-6 text-center">{item.qty}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 w-6 p-0 bg-transparent"
                            onClick={() => updateItemQuantity(item.id, item.qty + 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{formatSEK(item.lineTotal)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Delsumma:</span>
                  <span>{formatSEK(cart.totals.subtotal)}</span>
                </div>
                {cart.discounts > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Rabatt ({cart.discountCode}):</span>
                    <span>-{formatSEK(cart.discounts)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>Moms (25%):</span>
                  <span>{formatSEK(cart.totals.tax)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>Totalt:</span>
                  <span>{formatSEK(cart.totals.total)}</span>
                </div>

                <Button asChild className="w-full" size="lg">
                  <Link href="/kassa">Gå till kassan</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
