"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useCart } from "@/hooks/use-cart"
import { mockDishes, mockIngredients, mockIngredientCategories } from "@/lib/mock-data"
import { formatSEK } from "@/lib/utils/swedish"
import type { Dish } from "@/lib/types"
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react"

export default function DishDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { addItem } = useCart()
  const [dish, setDish] = useState<Dish | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([])
  const [selectedDrink, setSelectedDrink] = useState<string>("")

  useEffect(() => {
    const foundDish = mockDishes.find((d) => d.id === params.dishId)
    setDish(foundDish || null)
  }, [params.dishId])

  if (!dish) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">Rätten hittades inte</p>
            <Button onClick={() => router.push("/meny")} className="mt-4">
              Tillbaka till menyn
            </Button>
          </div>
        </div>
      </CustomerLayout>
    )
  }

  const handleIngredientToggle = (ingredientId: string) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredientId) ? prev.filter((id) => id !== ingredientId) : [...prev, ingredientId],
    )
  }

  const calculateTotalPrice = () => {
    let total = dish.price - (dish.discount || 0)

    // Add ingredient costs
    selectedIngredients.forEach((ingredientId) => {
      const ingredient = mockIngredients.find((ing) => ing.id === ingredientId)
      if (ingredient) {
        total += ingredient.base_price
      }
    })

    return total * quantity
  }

  const calculateAdjustments = () => {
    return selectedIngredients.reduce((total, ingredientId) => {
      const ingredient = mockIngredients.find((ing) => ing.id === ingredientId)
      return total + (ingredient?.base_price || 0)
    }, 0)
  }

  const handleAddToCart = () => {
    const selectedIngredientNames = selectedIngredients
      .map((id) => mockIngredients.find((ing) => ing.id === id)?.name)
      .filter(Boolean) as string[]

    addItem({
      dishId: dish.id,
      dishName: dish.name,
      dishImage: dish.imageIds[0],
      basePrice: dish.price - (dish.discount || 0),
      qty: quantity,
      selectedIngredients,
      selectedIngredientNames,
      selectedDrink,
      adjustments: calculateAdjustments(),
    })

    // Show success feedback or redirect
    router.push("/meny")
  }

  const isOutOfStock = dish.stock_status === "out"
  const finalPrice = calculateTotalPrice()

  const drinkOptions = [
    { id: "water", name: "Vatten", price: 0 },
    { id: "soda", name: "Läsk", price: 25 },
    { id: "juice", name: "Juice", price: 30 },
    { id: "beer", name: "Öl", price: 45 },
    { id: "wine", name: "Vin (glas)", price: 85 },
  ]

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Tillbaka till menyn
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image */}
          <div className="space-y-4">
            <div className="aspect-square relative overflow-hidden rounded-lg">
              {dish.imageIds[0] ? (
                <Image src={dish.imageIds[0] || "/placeholder.svg"} alt={dish.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Ingen bild tillgänglig</span>
                </div>
              )}

              {/* Status Badges */}
              <div className="absolute top-4 right-4 space-y-2">
                {dish.stock_status === "low" && (
                  <Badge variant="secondary" className="block">
                    Få kvar
                  </Badge>
                )}
                {dish.stock_status === "out" && (
                  <Badge variant="destructive" className="block">
                    Slut i lager
                  </Badge>
                )}
                {dish.discount && dish.discount > 0 && (
                  <Badge className="bg-red-500 hover:bg-red-600 block">-{formatSEK(dish.discount)}</Badge>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">{dish.name}</h1>
              <p className="text-lg text-muted-foreground mb-4">{dish.description}</p>

              {/* Dietary Restrictions */}
              {dish.restrictions.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {dish.restrictions.map((restriction) => (
                    <Badge key={restriction} variant="outline">
                      {restriction}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                {dish.discount && dish.discount > 0 ? (
                  <>
                    <span className="text-2xl font-bold">{formatSEK(dish.price - dish.discount)}</span>
                    <span className="text-lg text-muted-foreground line-through">{formatSEK(dish.price)}</span>
                  </>
                ) : (
                  <span className="text-2xl font-bold">{formatSEK(dish.price)}</span>
                )}
              </div>
            </div>

            {/* Drink Selection */}
            {dish.choose_drink_flag && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Välj dryck</CardTitle>
                  <CardDescription>Inkluderat i priset eller som tillägg</CardDescription>
                </CardHeader>
                <CardContent>
                  <Select value={selectedDrink} onValueChange={setSelectedDrink}>
                    <SelectTrigger>
                      <SelectValue placeholder="Välj dryck" />
                    </SelectTrigger>
                    <SelectContent>
                      {drinkOptions.map((drink) => (
                        <SelectItem key={drink.id} value={drink.id}>
                          {drink.name} {drink.price > 0 && `(+${formatSEK(drink.price)})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            )}

            {/* Ingredients */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Anpassa din rätt</CardTitle>
                <CardDescription>Lägg till extra ingredienser</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockIngredientCategories.map((category) => {
                    const categoryIngredients = mockIngredients.filter((ing) => ing.categoryId === category.id)
                    if (categoryIngredients.length === 0) return null

                    return (
                      <div key={category.id}>
                        <h4 className="font-medium mb-3">{category.name}</h4>
                        <div className="space-y-2">
                          {categoryIngredients.map((ingredient) => (
                            <div key={ingredient.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <Checkbox
                                  id={ingredient.id}
                                  checked={selectedIngredients.includes(ingredient.id)}
                                  onCheckedChange={() => handleIngredientToggle(ingredient.id)}
                                  disabled={ingredient.stock_status === "out"}
                                />
                                <div>
                                  <label htmlFor={ingredient.id} className="text-sm font-medium cursor-pointer">
                                    {ingredient.name}
                                  </label>
                                  <p className="text-xs text-muted-foreground">{ingredient.description}</p>
                                  {ingredient.flags.length > 0 && (
                                    <div className="flex gap-1 mt-1">
                                      {ingredient.flags.map((flag) => (
                                        <Badge key={flag} variant="outline" className="text-xs">
                                          {flag}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="text-sm font-medium">
                                {ingredient.stock_status === "out" ? (
                                  <Badge variant="destructive" className="text-xs">
                                    Slut
                                  </Badge>
                                ) : (
                                  `+${formatSEK(ingredient.base_price)}`
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quantity and Add to Cart */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Antal:</span>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{quantity}</span>
                      <Button variant="outline" size="sm" onClick={() => setQuantity(quantity + 1)}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  {/* Total Price */}
                  <div className="flex items-center justify-between text-lg font-bold">
                    <span>Totalt:</span>
                    <span>{formatSEK(finalPrice)}</span>
                  </div>

                  {/* Add to Cart Button */}
                  <Button onClick={handleAddToCart} disabled={isOutOfStock} className="w-full" size="lg">
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    {isOutOfStock ? "Slut i lager" : "Lägg i varukorg"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
