/**
 * Menu Management Demo Component
 * Demonstrates the integration of the menu management system
 */

'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MenuProvider, useMenuContext, useMenuData, useMenuFilters, useSwedishMenuTerms } from '@/contexts/menu-context'
import { validateDish, validateIngredient, validateCategory } from '@/lib/validation/menuValidation'
import { formatSEK } from '@/lib/utils/swedish'
import { Search, Filter, Plus, Edit, Trash2, Package, AlertCircle } from 'lucide-react'

// Demo component that shows menu management features
function MenuManagementDemoInner() {
  const { currentBranchId, isLoading, hasError, refreshMenuData } = useMenuContext()
  const { dishes, ingredients, categories } = useMenuData()
  const { filters, setFilters, clearFilters } = useMenuFilters()
  const terms = useSwedishMenuTerms()
  
  // Demo validation
  const [validationResults, setValidationResults] = React.useState<any>(null)
  
  const handleValidateDemo = () => {
    const sampleDish = {
      id: 'demo-dish-1',
      branchId: currentBranchId || 'demo-branch',
      categoryId: 'demo-category',
      number: '001',
      name: 'Margherita Pizza',
      description: 'Klassisk pizza med tomatsås, mozzarella och basilika',
      basePrice: 145.00,
      vatCode: '12%' as const,
      vatRate: 0.12 as const,
      stockStatus: 'available' as const,
      showChooseDrink: true,
      imageIds: [],
      sortIndex: 1,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    const dishValidation = validateDish(sampleDish)
    setValidationResults({ dish: dishValidation })
  }
  
  if (!currentBranchId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Menyhantering</CardTitle>
          <CardDescription>Välj en filial för att börja hantera menyn</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Ingen filial vald</p>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Menyhantering</h1>
          <p className="text-muted-foreground">Filial: {currentBranchId}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={refreshMenuData} disabled={isLoading}>
            {isLoading ? 'Laddar...' : 'Uppdatera'}
          </Button>
          <Button onClick={handleValidateDemo} variant="outline">
            Testa validering
          </Button>
        </div>
      </div>
      
      {/* Error state */}
      {hasError && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-4 h-4" />
              <span>Ett fel uppstod vid laddning av menydata</span>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Rätter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dishes.length}</div>
            <p className="text-xs text-muted-foreground">
              {dishes.filter(d => d.isActive).length} aktiva
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Ingredienser</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ingredients.length}</div>
            <p className="text-xs text-muted-foreground">
              {ingredients.filter(i => i.stockStatus === 'available').length} i lager
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Kategorier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-xs text-muted-foreground">
              {categories.filter(c => c.isActive).length} aktiva
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={isLoading ? "secondary" : "default"}>
              {isLoading ? 'Synkroniserar' : 'Synkroniserad'}
            </Badge>
          </CardContent>
        </Card>
      </div>
      
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Sök rätter..."
                value={filters.searchQuery || ''}
                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                className="pl-10"
              />
            </div>
            
            <Select
              value={filters.categoryId || 'all'}
              onValueChange={(value) => setFilters({ 
                ...filters, 
                categoryId: value === 'all' ? undefined : value 
              })}
            >
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Alla kategorier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alla kategorier</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select
              value={filters.stockStatus || 'all'}
              onValueChange={(value) => setFilters({ 
                ...filters, 
                stockStatus: value === 'all' ? undefined : value as 'available' | 'unavailable'
              })}
            >
              <SelectTrigger className="w-48">
                <Package className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Alla lagerstatusar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alla lagerstatusar</SelectItem>
                <SelectItem value="available">{terms.status.available}</SelectItem>
                <SelectItem value="unavailable">{terms.status.unavailable}</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={clearFilters}>
              Rensa filter
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Sample Dishes List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Rätter</CardTitle>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {terms.actions.add} rätt
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {dishes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Inga rätter hittades</p>
              <p className="text-sm">Lägg till din första rätt för att komma igång</p>
            </div>
          ) : (
            <div className="space-y-2">
              {dishes.slice(0, 5).map(dish => (
                <div key={dish.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{dish.number}</Badge>
                    <div>
                      <h4 className="font-medium">{dish.name}</h4>
                      <p className="text-sm text-muted-foreground">{dish.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-medium">{formatSEK(dish.basePrice)}</div>
                      <div className="text-xs text-muted-foreground">
                        Moms: {dish.vatCode}
                      </div>
                    </div>
                    <Badge variant={dish.stockStatus === 'available' ? 'default' : 'secondary'}>
                      {dish.stockStatus === 'available' ? terms.status.available : terms.status.unavailable}
                    </Badge>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {dishes.length > 5 && (
                <p className="text-center text-sm text-muted-foreground py-2">
                  ... och {dishes.length - 5} till
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Validation Results */}
      {validationResults && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Valideringsresultat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant={validationResults.dish.isValid ? 'default' : 'destructive'}>
                  {validationResults.dish.isValid ? 'Giltig' : 'Ogiltig'}
                </Badge>
                <span>Rätt-validering</span>
              </div>
              {validationResults.dish.errors?.length > 0 && (
                <div className="ml-4 space-y-1">
                  {validationResults.dish.errors.map((error: any, index: number) => (
                    <p key={index} className="text-sm text-destructive">
                      {error.field}: {error.message}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Main demo component with provider
export function MenuManagementDemo({ branchId = 'PB-001' }: { branchId?: string }) {
  return (
    <MenuProvider branchId={branchId}>
      <MenuManagementDemoInner />
    </MenuProvider>
  )
}