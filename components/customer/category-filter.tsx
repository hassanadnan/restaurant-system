"use client"

import { Button } from "@/components/ui/button"
import type { Category } from "@/lib/types"

interface CategoryFilterProps {
  categories: Category[]
  selectedCategory: string | null
  onCategoryChange: (categoryId: string | null) => void
}

export function CategoryFilter({ categories, selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      <Button
        variant={selectedCategory === null ? "default" : "outline"}
        onClick={() => onCategoryChange(null)}
        className="shrink-0"
      >
        Alla
      </Button>
      {categories
        .filter((cat) => cat.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            onClick={() => onCategoryChange(category.id)}
            className="shrink-0"
          >
            {category.name}
          </Button>
        ))}
    </div>
  )
}
