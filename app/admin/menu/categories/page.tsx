"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { mockCategories } from "@/lib/mock-data"
import type { Category } from "@/lib/types"
import { GripVertical, Edit2, Trash2, Plus } from "lucide-react"

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>(mockCategories)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")

  const handleStartEdit = (category: Category) => {
    setEditingId(category.id)
    setEditingName(category.name)
  }

  const handleSaveEdit = (categoryId: string) => {
    setCategories((prev) => prev.map((cat) => (cat.id === categoryId ? { ...cat, name: editingName } : cat)))
    setEditingId(null)
    setEditingName("")
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingName("")
  }

  const handleDelete = (categoryId: string) => {
    if (confirm("Är du säker på att du vill ta bort denna kategori?")) {
      setCategories((prev) => prev.filter((cat) => cat.id !== categoryId))
    }
  }

  const handleAddCategory = () => {
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: "Ny kategori",
      description: "",
      sortOrder: categories.length + 1,
      isActive: true,
      dishCount: 0,
    }
    setCategories((prev) => [...prev, newCategory])
    setEditingId(newCategory.id)
    setEditingName(newCategory.name)
  }

  // Mock drag and drop functionality
  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const newCategories = [...categories]
    const temp = newCategories[index]
    newCategories[index] = newCategories[index - 1]
    newCategories[index - 1] = temp

    // Update sort orders
    newCategories.forEach((cat, idx) => {
      cat.sortOrder = idx + 1
    })

    setCategories(newCategories)
  }

  const handleMoveDown = (index: number) => {
    if (index === categories.length - 1) return
    const newCategories = [...categories]
    const temp = newCategories[index]
    newCategories[index] = newCategories[index + 1]
    newCategories[index + 1] = temp

    // Update sort orders
    newCategories.forEach((cat, idx) => {
      cat.sortOrder = idx + 1
    })

    setCategories(newCategories)
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Kategorier</h1>
            <p className="text-muted-foreground">Hantera menykategorier och deras ordning</p>
          </div>
          <Button onClick={handleAddCategory}>
            <Plus className="w-4 h-4 mr-2" />
            Lägg till kategori
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Kategorier</CardTitle>
            <CardDescription>Dra och släpp för att ändra ordning. Klicka på namnet för att redigera.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {categories.map((category, index) => (
                <div
                  key={category.id}
                  className="flex items-center gap-4 p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="h-6 w-6 p-0"
                    >
                      ↑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMoveDown(index)}
                      disabled={index === categories.length - 1}
                      className="h-6 w-6 p-0"
                    >
                      ↓
                    </Button>
                  </div>

                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-grab" />

                  <div className="flex-1">
                    {editingId === category.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="flex-1"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEdit(category.id)
                            if (e.key === "Escape") handleCancelEdit()
                          }}
                          autoFocus
                        />
                        <Button size="sm" onClick={() => handleSaveEdit(category.id)}>
                          Spara
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                          Avbryt
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{category.name}</span>
                          <Badge variant="outline">{category.dishCount} rätter</Badge>
                          {!category.isActive && <Badge variant="secondary">Inaktiv</Badge>}
                        </div>
                        {category.description && (
                          <p className="text-sm text-muted-foreground mt-1">{category.description}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleStartEdit(category)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
