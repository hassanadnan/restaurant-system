"use client"

import { useState, useMemo } from "react"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { DishCard } from "@/components/customer/dish-card"
import { CategoryFilter } from "@/components/customer/category-filter"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/contexts/language-context"
import { mockDishes, mockCategories } from "@/lib/mock-data"
import type { Dish } from "@/lib/types"
import { Search } from "lucide-react"

export default function MenuPage() {
  const { t, language } = useLanguage()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("popular")

  const filteredAndSortedDishes = useMemo(() => {
    const filtered = mockDishes.filter((dish) => {
      // Category filter
      if (selectedCategory && dish.categoryId !== selectedCategory) return false

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          dish.name.toLowerCase().includes(query) ||
          dish.description.toLowerCase().includes(query) ||
          dish.restrictions.some((r) => r.toLowerCase().includes(query))
        )
      }

      return true
    })

    // Sort dishes
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - (a.discount || 0) - (b.price - (b.discount || 0)))
        break
      case "price-high":
        filtered.sort((a, b) => b.price - (b.discount || 0) - (a.price - (a.discount || 0)))
        break
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name, language === "sv" ? "sv-SE" : "en-US"))
        break
      case "newest":
        filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
        break
      default: // popular
        // Mock popularity sort - could be based on order count
        filtered.sort((a, b) => a.name.localeCompare(b.name, language === "sv" ? "sv-SE" : "en-US"))
    }

    return filtered
  }, [selectedCategory, searchQuery, sortBy, language])

  const handleAddToCart = (dish: Dish) => {
    // This will be implemented when we add cart functionality
    console.log("Adding to cart:", dish.name)
  }

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">{language === "sv" ? "Vår meny" : "Our Menu"}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {language === "sv"
              ? "Upptäck våra läckra rätter tillagade med färska ingredienser och kärlek. Alla priser inkluderar moms."
              : "Discover our delicious dishes prepared with fresh ingredients and love. All prices include VAT."}
          </p>
        </div>

        {/* Filters and Search */}
        <div className="space-y-4 mb-8">
          {/* Category Filter */}
          <CategoryFilter
            categories={mockCategories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          {/* Search and Sort */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={
                  language === "sv"
                    ? "Sök rätter, ingredienser eller restriktioner..."
                    : "Search dishes, ingredients or restrictions..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder={t("sort")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">{language === "sv" ? "Populära" : "Popular"}</SelectItem>
                <SelectItem value="price-low">
                  {language === "sv" ? "Pris: Låg till hög" : "Price: Low to high"}
                </SelectItem>
                <SelectItem value="price-high">
                  {language === "sv" ? "Pris: Hög till låg" : "Price: High to low"}
                </SelectItem>
                <SelectItem value="name">{language === "sv" ? "Namn A-Ö" : "Name A-Z"}</SelectItem>
                <SelectItem value="newest">{language === "sv" ? "Senaste" : "Newest"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground">
            {language === "sv"
              ? `${filteredAndSortedDishes.length} rätt${filteredAndSortedDishes.length !== 1 ? "er" : ""} hittades`
              : `${filteredAndSortedDishes.length} dish${filteredAndSortedDishes.length !== 1 ? "es" : ""} found`}
          </p>
          {selectedCategory && (
            <p className="text-sm text-muted-foreground">
              {language === "sv" ? "Kategori" : "Category"}:{" "}
              {mockCategories.find((c) => c.id === selectedCategory)?.name}
            </p>
          )}
        </div>

        {/* Dishes Grid */}
        {filteredAndSortedDishes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSortedDishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} onAddToCart={handleAddToCart} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">
              {language === "sv" ? "Inga rätter hittades" : "No dishes found"}
            </p>
            <p className="text-muted-foreground">
              {language === "sv"
                ? "Prova att ändra dina sökkriterier eller filter"
                : "Try changing your search criteria or filters"}
            </p>
          </div>
        )}
      </div>
    </CustomerLayout>
  )
}
