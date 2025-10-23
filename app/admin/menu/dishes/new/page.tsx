"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/admin/admin-layout"
import { DishForm } from "@/components/admin/dish-form"
import type { Dish } from "@/lib/types"

export default function NewDish() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSave = async (dishData: Partial<Dish>) => {
    setIsLoading(true)

    // Mock API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    console.log("Creating dish:", dishData)

    // Redirect to menu
    router.push("/admin/menu")
  }

  const handleCancel = () => {
    router.push("/admin/menu")
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Lägg till ny rätt</h1>
          <p className="text-muted-foreground">Skapa en ny rätt för menyn</p>
        </div>

        <DishForm onSave={handleSave} onCancel={handleCancel} isLoading={isLoading} />
      </div>
    </AdminLayout>
  )
}
