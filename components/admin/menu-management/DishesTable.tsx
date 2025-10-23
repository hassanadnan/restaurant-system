/**
 * DishesTable Component
 * Main table component for displaying dishes with category filtering, sorting, and bulk operations
 * Implements Swedish compliance and multi-tenant branch support
 */

'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  ChevronUp, 
  ChevronDown, 
  Search, 
  Filter, 
  MoreHorizontal,
  Edit,
  Copy,
  Trash2,
  Package,
  PackageX,
  ArrowUpDown,
  Hash,
  DollarSign
} from 'lucide-react'
import { Dish, Category, VATCode } from '@/lib/types/menu'
import { formatSwedishCurrency, getVATDescription } from '@/lib/utils/vatCalculations'

// Swedish dish categories as defined in requirements
export const DISH_CATEGORIES = [
  { id: 'dagens-lunch', name: 'Dagens Lunch', sortIndex: 1 },
  { id: 'dagens-pizza', name: 'Dagens Pizza', sortIndex: 2 },
  { id: 'bygg-din-egna-pizza', name: 'Bygg din egna pizza', sortIndex: 3 },
  { id: 'vara-pizzor', name: 'Våra Pizzor', sortIndex: 4 },
  { id: 'pizzor-nattmeny', name: 'Pizzor (Nattmeny)', sortIndex: 5 },
] as const

// Table column definitions
export type SortableColumn = 
  | 'number' 
  | 'name' 
  | 'basePrice' 
  | 'vatCode' 
  | 'stockStatus' 
  | 'sortIndex'

export interface TableColumn {
  key: SortableColumn | 'ingredients' | 'discount' | 'restrictions' | 'showChooseDrink' | 'actions'
  label: string
  sortable: boolean
  width?: string
}

const TABLE_COLUMNS: TableColumn[] = [
  { key: 'number', label: 'Maträttsnummer', sortable: true, width: '120px' },
  { key: 'name', label: 'Maträtt', sortable: true },
  { key: 'ingredients', label: 'Ingredienser', sortable: false },
  { key: 'vatCode', label: 'VAT Code (0%/12%/25%)', sortable: true, width: '140px' },
  { key: 'discount', label: 'Discount Description', sortable: false, width: '150px' },
  { key: 'restrictions', label: 'Begränsning', sortable: false, width: '120px' },
  { key: 'showChooseDrink', label: 'Visa välj dryck', sortable: false, width: '130px' },
  { key: 'stockStatus', label: 'I lager (Yes/No)', sortable: true, width: '140px' },
  { key: 'actions', label: '', sortable: false, width: '60px' },
]

// Filters interface
export interface DishFilters {
  categoryId?: string
  searchQuery?: string
  stockStatus?: 'available' | 'unavailable'
  vatCode?: VATCode
  showInactive?: boolean
}

// Sort configuration
export interface SortConfig {
  column: SortableColumn
  direction: 'asc' | 'desc'
}

// Component props
export interface DishesTableProps {
  dishes: Dish[]
  categories: Category[]
  loading?: boolean
  selectedDishes?: string[]
  onDishSelect?: (dishId: string, selected: boolean) => void
  onSelectAll?: (selected: boolean) => void
  onDishEdit?: (dish: Dish) => void
  onDishCopy?: (dish: Dish) => void
  onDishDelete?: (dish: Dish) => void
  onStockToggle?: (dishId: string, stockStatus: 'available' | 'unavailable') => void
  onBulkAction?: (action: string, dishIds: string[]) => void
  onIngredientClick?: (ingredientId: string) => void
  className?: string
}

export function DishesTable({
  dishes,
  categories,
  loading = false,
  selectedDishes = [],
  onDishSelect,
  onSelectAll,
  onDishEdit,
  onDishCopy,
  onDishDelete,
  onStockToggle,
  onBulkAction,
  onIngredientClick,
  className
}: DishesTableProps) {
  // State for filters and sorting
  const [filters, setFilters] = useState<DishFilters>({})
  const [sortConfig, setSortConfig] = useState<SortConfig>({ 
    column: 'sortIndex', 
    direction: 'asc' 
  })

  // Create category lookup map
  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>()
    categories.forEach(cat => map.set(cat.id, cat))
    return map
  }, [categories])

  // Filter and sort dishes
  const filteredAndSortedDishes = useMemo(() => {
    let filtered = dishes.filter(dish => {
      // Category filter
      if (filters.categoryId && dish.categoryId !== filters.categoryId) {
        return false
      }

      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        const matchesName = dish.name.toLowerCase().includes(query)
        const matchesNumber = dish.number.toLowerCase().includes(query)
        const matchesDescription = dish.description?.toLowerCase().includes(query)
        
        if (!matchesName && !matchesNumber && !matchesDescription) {
          return false
        }
      }

      // Stock status filter
      if (filters.stockStatus && dish.stockStatus !== filters.stockStatus) {
        return false
      }

      // VAT code filter
      if (filters.vatCode && dish.vatCode !== filters.vatCode) {
        return false
      }

      // Active/inactive filter
      if (!filters.showInactive && !dish.isActive) {
        return false
      }

      return true
    })

    // Sort dishes
    filtered.sort((a, b) => {
      const { column, direction } = sortConfig
      let aValue: any = a[column]
      let bValue: any = b[column]

      // Handle special sorting cases
      if (column === 'number') {
        // Sort numbers naturally (A1, A2, A10 instead of A1, A10, A2)
        const aNum = a.number.match(/\d+/)
        const bNum = b.number.match(/\d+/)
        if (aNum && bNum) {
          const aPrefix = a.number.replace(/\d+/, '')
          const bPrefix = b.number.replace(/\d+/, '')
          if (aPrefix === bPrefix) {
            aValue = parseInt(aNum[0])
            bValue = parseInt(bNum[0])
          }
        }
      }

      if (aValue < bValue) return direction === 'asc' ? -1 : 1
      if (aValue > bValue) return direction === 'asc' ? 1 : -1
      return 0
    })

    return filtered
  }, [dishes, filters, sortConfig])

  // Handle sorting
  const handleSort = useCallback((column: SortableColumn) => {
    setSortConfig(prev => ({
      column,
      direction: prev.column === column && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }, [])

  // Handle filter changes
  const handleFilterChange = useCallback((key: keyof DishFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }, [])

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({})
  }, [])

  // Handle select all
  const handleSelectAll = useCallback((checked: boolean) => {
    onSelectAll?.(checked)
  }, [onSelectAll])

  // Handle individual dish selection
  const handleDishSelect = useCallback((dishId: string, checked: boolean) => {
    onDishSelect?.(dishId, checked)
  }, [onDishSelect])

  // Handle stock toggle
  const handleStockToggle = useCallback((dish: Dish) => {
    const newStatus = dish.stockStatus === 'available' ? 'unavailable' : 'available'
    onStockToggle?.(dish.id, newStatus)
  }, [onStockToggle])

  // Render sort icon
  const renderSortIcon = (column: SortableColumn) => {
    if (sortConfig.column !== column) {
      return <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-4 h-4" />
      : <ChevronDown className="w-4 h-4" />
  }

  // Highlight search terms in text
  const highlightSearchTerms = (text: string, searchQuery?: string) => {
    if (!searchQuery || !text) return text
    
    const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 px-1 rounded">
          {part}
        </mark>
      ) : part
    )
  }

  // Render ingredient list
  const renderIngredients = (dish: Dish) => {
    if (!dish.ingredients || dish.ingredients.length === 0) {
      return <span className="text-muted-foreground text-sm">Inga ingredienser</span>
    }

    return (
      <div className="flex flex-wrap gap-1">
        {dish.ingredients.slice(0, 3).map((ingredient, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs hover:bg-secondary"
            onClick={() => onIngredientClick?.(ingredient.ingredientId)}
          >
            {ingredient.ingredientId}
          </Button>
        ))}
        {dish.ingredients.length > 3 && (
          <Badge variant="outline" className="text-xs">
            +{dish.ingredients.length - 3} till
          </Badge>
        )}
      </div>
    )
  }

  // Render discount information
  const renderDiscount = (dish: Dish) => {
    if (!dish.discountRules || dish.discountRules.length === 0) {
      return <span className="text-muted-foreground text-sm">Ingen rabatt</span>
    }

    const activeDiscounts = dish.discountRules.filter(rule => rule.isActive)
    if (activeDiscounts.length === 0) {
      return <span className="text-muted-foreground text-sm">Ingen aktiv rabatt</span>
    }

    // Show discount descriptions
    return (
      <div className="space-y-1">
        {activeDiscounts.slice(0, 2).map((discount, index) => {
          const description = discount.type === 'percentage' 
            ? `${discount.value}% rabatt`
            : `${formatSwedishCurrency(discount.value)} rabatt`
          
          const channels = discount.scope.channels.join(', ')
          
          return (
            <div key={index} className="text-sm">
              <div className="font-medium">{description}</div>
              <div className="text-xs text-muted-foreground">
                Gäller: {channels}
              </div>
            </div>
          )
        })}
        {activeDiscounts.length > 2 && (
          <div className="text-xs text-muted-foreground">
            +{activeDiscounts.length - 2} fler rabatter
          </div>
        )}
      </div>
    )
  }

  const allSelected = selectedDishes.length > 0 && selectedDishes.length === filteredAndSortedDishes.length
  const someSelected = selectedDishes.length > 0 && selectedDishes.length < filteredAndSortedDishes.length

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter och sök
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Sök rätter..."
                value={filters.searchQuery || ''}
                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category filter */}
            <Select
              value={filters.categoryId || ''}
              onValueChange={(value) => handleFilterChange('categoryId', value || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Alla kategorier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Alla kategorier</SelectItem>
                {DISH_CATEGORIES.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Stock status filter */}
            <Select
              value={filters.stockStatus || ''}
              onValueChange={(value) => handleFilterChange('stockStatus', value || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Alla lagerstatus" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Alla lagerstatus</SelectItem>
                <SelectItem value="available">I lager</SelectItem>
                <SelectItem value="unavailable">Slutsåld</SelectItem>
              </SelectContent>
            </Select>

            {/* VAT code filter */}
            <Select
              value={filters.vatCode || ''}
              onValueChange={(value) => handleFilterChange('vatCode', value as VATCode || undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Alla momssatser" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Alla momssatser</SelectItem>
                <SelectItem value="0%">0% (Dricks)</SelectItem>
                <SelectItem value="12%">12% (Mat)</SelectItem>
                <SelectItem value="25%">25% (Alkohol)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.showInactive || false}
                  onCheckedChange={(checked) => handleFilterChange('showInactive', checked)}
                />
                Visa inaktiva rätter
              </label>
            </div>

            <Button variant="outline" onClick={clearFilters} size="sm">
              Rensa filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk actions */}
      {selectedDishes.length > 0 && (
        <Card>
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {selectedDishes.length} rätter valda
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction?.('copy', selectedDishes)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Kopiera
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction?.('reorder', selectedDishes)}
                >
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  Ändra sortering
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction?.('renumber', selectedDishes)}
                >
                  <Hash className="w-4 h-4 mr-2" />
                  Ändra numrering
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onBulkAction?.('price_update', selectedDishes)}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Uppdatera priser
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results summary */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Visar {filteredAndSortedDishes.length} av {dishes.length} rätter
        </span>
        {Object.keys(filters).some(key => filters[key as keyof DishFilters]) && (
          <Badge variant="secondary">
            Filter aktiva
          </Badge>
        )}
      </div>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected
                    }}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                {TABLE_COLUMNS.map(column => (
                  <TableHead 
                    key={column.key} 
                    style={{ width: column.width }}
                    className={column.sortable ? 'cursor-pointer select-none' : ''}
                    onClick={column.sortable ? () => handleSort(column.key as SortableColumn) : undefined}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {column.sortable && renderSortIcon(column.key as SortableColumn)}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                // Loading skeleton
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><div className="w-4 h-4 bg-muted animate-pulse rounded" /></TableCell>
                    {TABLE_COLUMNS.map(column => (
                      <TableCell key={column.key}>
                        <div className="h-4 bg-muted animate-pulse rounded" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : filteredAndSortedDishes.length === 0 ? (
                // Empty state
                <TableRow>
                  <TableCell colSpan={TABLE_COLUMNS.length + 1} className="text-center py-8">
                    <div className="text-muted-foreground">
                      <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium">Inga rätter hittades</p>
                      <p className="text-sm">
                        {Object.keys(filters).some(key => filters[key as keyof DishFilters])
                          ? 'Prova att ändra dina filter'
                          : 'Lägg till din första rätt för att komma igång'
                        }
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                // Dish rows
                filteredAndSortedDishes.map(dish => (
                  <TableRow key={dish.id} className={!dish.isActive ? 'opacity-60' : ''}>
                    <TableCell>
                      <Checkbox
                        checked={selectedDishes.includes(dish.id)}
                        onCheckedChange={(checked) => handleDishSelect(dish.id, checked as boolean)}
                      />
                    </TableCell>
                    
                    {/* Dish number */}
                    <TableCell className="font-mono font-medium">
                      {dish.number}
                    </TableCell>
                    
                    {/* Dish name */}
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {highlightSearchTerms(dish.name, filters.searchQuery)}
                        </div>
                        {dish.description && (
                          <div className="text-sm text-muted-foreground line-clamp-2">
                            {highlightSearchTerms(dish.description, filters.searchQuery)}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {formatSwedishCurrency(dish.basePrice)}
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    
                    {/* Ingredients */}
                    <TableCell>
                      {renderIngredients(dish)}
                    </TableCell>
                    
                    {/* VAT Code */}
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {dish.vatCode}
                      </Badge>
                    </TableCell>
                    
                    {/* Discount */}
                    <TableCell>
                      {renderDiscount(dish)}
                    </TableCell>
                    
                    {/* Restrictions */}
                    <TableCell>
                      <span className="text-muted-foreground text-sm">
                        Inga begränsningar
                      </span>
                    </TableCell>
                    
                    {/* Show choose drink */}
                    <TableCell>
                      <Badge variant={dish.showChooseDrink ? "default" : "secondary"}>
                        {dish.showChooseDrink ? 'Ja' : 'Nej'}
                      </Badge>
                    </TableCell>
                    
                    {/* Stock status */}
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStockToggle(dish)}
                        className="h-8 px-2"
                      >
                        {dish.stockStatus === 'available' ? (
                          <div className="flex items-center gap-2 text-green-600">
                            <Package className="w-4 h-4" />
                            <span className="text-sm font-medium">Yes</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-600">
                            <PackageX className="w-4 h-4" />
                            <span className="text-sm font-medium">No</span>
                          </div>
                        )}
                      </Button>
                    </TableCell>
                    
                    {/* Actions */}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Åtgärder</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => onDishEdit?.(dish)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Redigera
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onDishCopy?.(dish)}>
                            <Copy className="w-4 h-4 mr-2" />
                            Kopiera
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => onDishDelete?.(dish)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Radera
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}

export default DishesTable