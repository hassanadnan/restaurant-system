"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { mockCategories } from "@/lib/mock-data"
import { formatSEK } from "@/lib/utils/swedish"
import type { Dish } from "@/lib/types"
import { X, Plus, Upload } from "lucide-react"

interface DishFormProps {
  dish?: Partial<Dish>
  onSave: (dish: Partial<Dish>) => void
  onCancel: () => void
  isLoading?: boolean
}

const restrictionOptions = ["vegetarisk", "vegan", "glutenfri", "laktosfri", "nötfri", "skaldjursfri", "stark", "mild"]

export function DishForm({ dish, onSave, onCancel, isLoading = false }: DishFormProps) {
  const [formData, setFormData] = useState({
    number: dish?.number || "",
    name: dish?.name || "",
    description: dish?.description || "",
    categoryId: dish?.categoryId || "",
    price: dish?.price || 0,
    discount: dish?.discount || 0,
    restrictions: dish?.restrictions || [],
    choose_drink_flag: dish?.choose_drink_flag || false,
    stock_status: dish?.stock_status || "in_stock",
    imageIds: dish?.imageIds || [],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [newRestriction, setNewRestriction] = useState("")

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.number.trim()) newErrors.number = "Nummer krävs"
    if (!formData.name.trim()) newErrors.name = "Namn krävs"
    if (!formData.description.trim()) newErrors.description = "Beskrivning krävs"
    if (!formData.categoryId) newErrors.categoryId = "Kategori krävs"
    if (formData.price <= 0) newErrors.price = "Pris måste vara större än 0"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSave(formData)
    }
  }

  const addRestriction = (restriction: string) => {
    if (restriction && !formData.restrictions.includes(restriction)) {
      setFormData((prev) => ({
        ...prev,
        restrictions: [...prev.restrictions, restriction],
      }))
    }
    setNewRestriction("")
  }

  const removeRestriction = (restriction: string) => {
    setFormData((prev) => ({
      ...prev,
      restrictions: prev.restrictions.filter((r) => r !== restriction),
    }))
  }

  const finalPrice = formData.price - (formData.discount || 0)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Grundläggande information</CardTitle>
            <CardDescription>Grundläggande detaljer om rätten</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="number">Nummer *</Label>
              <Input
                id="number"
                value={formData.number}
                onChange={(e) => setFormData((prev) => ({ ...prev, number: e.target.value }))}
                placeholder="001"
              />
              {errors.number && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.number}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Namn *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Klassisk Caesar Sallad"
              />
              {errors.name && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.name}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Beskrivning *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Beskriv rätten..."
                rows={3}
              />
              {errors.description && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.description}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategori *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Välj kategori" />
                </SelectTrigger>
                <SelectContent>
                  {mockCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.categoryId}</AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pricing and Stock */}
        <Card>
          <CardHeader>
            <CardTitle>Prissättning och lager</CardTitle>
            <CardDescription>Pris, rabatter och lagerstatus</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="price">Pris (SEK) *</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: Number.parseFloat(e.target.value) || 0 }))}
                placeholder="145.00"
              />
              {errors.price && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.price}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount">Rabatt (SEK)</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                step="0.01"
                value={formData.discount}
                onChange={(e) => setFormData((prev) => ({ ...prev, discount: Number.parseFloat(e.target.value) || 0 }))}
                placeholder="0.00"
              />
            </div>

            {formData.discount > 0 && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span>Ordinarie pris:</span>
                    <span>{formatSEK(formData.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rabatt:</span>
                    <span>-{formatSEK(formData.discount)}</span>
                  </div>
                  <div className="flex justify-between font-medium border-t pt-1 mt-1">
                    <span>Slutpris:</span>
                    <span>{formatSEK(finalPrice)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="stock_status">Lagerstatus</Label>
              <Select
                value={formData.stock_status}
                onValueChange={(value: "in_stock" | "low" | "out") =>
                  setFormData((prev) => ({ ...prev, stock_status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_stock">I lager</SelectItem>
                  <SelectItem value="low">Lågt lager</SelectItem>
                  <SelectItem value="out">Slut i lager</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="choose_drink"
                checked={formData.choose_drink_flag}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, choose_drink_flag: checked }))}
              />
              <Label htmlFor="choose_drink">Inkludera dryckesval</Label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Restrictions */}
      <Card>
        <CardHeader>
          <CardTitle>Restriktioner och allergier</CardTitle>
          <CardDescription>Lägg till dietrestriktioner och allergiinformation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {formData.restrictions.map((restriction) => (
              <Badge key={restriction} variant="secondary" className="flex items-center gap-1">
                {restriction}
                <button
                  type="button"
                  onClick={() => removeRestriction(restriction)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>

          <div className="flex gap-2">
            <Select value={newRestriction} onValueChange={setNewRestriction}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Välj restriktion" />
              </SelectTrigger>
              <SelectContent>
                {restrictionOptions
                  .filter((option) => !formData.restrictions.includes(option))
                  .map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={() => addRestriction(newRestriction)}
              disabled={!newRestriction}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Bilder</CardTitle>
          <CardDescription>Ladda upp bilder av rätten</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">Dra och släpp bilder här eller klicka för att välja</p>
            <p className="text-sm text-muted-foreground">PNG, JPG upp till 10MB</p>
            <Button type="button" variant="outline" className="mt-4 bg-transparent">
              Välj filer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Avbryt
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Sparar..." : dish?.id ? "Uppdatera rätt" : "Skapa rätt"}
        </Button>
      </div>
    </form>
  )
}
