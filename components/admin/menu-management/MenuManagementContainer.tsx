/**
 * Menu Management Container
 * Main container component with module switching and role-based access control
 */

'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { MenuProvider, useMenuContext, useMenuData } from '@/contexts/menu-context'
import { useLanguage } from '@/contexts/language-context'
import { DishesTable } from './DishesTable'
import { 
  ChefHat, 
  Package, 
  Settings, 
  AlertCircle, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Users,
  Clock,
  TrendingUp
} from 'lucide-react'

// Role-based access control types
interface UserPermissions {
  canViewDishes: boolean
  canEditDishes: boolean
  canDeleteDishes: boolean
  canViewIngredients: boolean
  canEditIngredients: boolean
  canDeleteIngredients: boolean
  canManageDiscounts: boolean
  canBulkOperations: boolean
  canImportExport: boolean
  canManageStock: boolean
}

interface MenuManagementContainerProps {
  branchId: string
  userRole: 'admin' | 'manager' | 'staff'
  userPermissions?: Partial<UserPermissions>
  onNavigate?: (module: 'dishes' | 'ingredients' | 'settings') => void
}

// Default permissions based on role
const getDefaultPermissions = (role: 'admin' | 'manager' | 'staff'): UserPermissions => {
  switch (role) {
    case 'admin':
      return {
        canViewDishes: true,
        canEditDishes: true,
        canDeleteDishes: true,
        canViewIngredients: true,
        canEditIngredients: true,
        canDeleteIngredients: true,
        canManageDiscounts: true,
        canBulkOperations: true,
        canImportExport: true,
        canManageStock: true,
      }
    case 'manager':
      return {
        canViewDishes: true,
        canEditDishes: true,
        canDeleteDishes: false,
        canViewIngredients: true,
        canEditIngredients: true,
        canDeleteIngredients: false,
        canManageDiscounts: true,
        canBulkOperations: true,
        canImportExport: false,
        canManageStock: true,
      }
    case 'staff':
      return {
        canViewDishes: true,
        canEditDishes: false,
        canDeleteDishes: false,
        canViewIngredients: true,
        canEditIngredients: false,
        canDeleteIngredients: false,
        canManageDiscounts: false,
        canBulkOperations: false,
        canImportExport: false,
        canManageStock: true,
      }
  }
}

// Synchronization status component
function SyncStatus() {
  const { isLoading, hasError, refreshMenuData } = useMenuContext()
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    // Update sync time when loading completes successfully
    if (!isLoading && !hasError) {
      setLastSyncTime(new Date())
    }
  }, [isLoading, hasError])

  useEffect(() => {
    // Monitor online status
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const formatLastSync = (date: Date | null) => {
    if (!date) return 'Aldrig'
    
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMinutes = Math.floor(diffMs / 60000)
    
    if (diffMinutes < 1) return 'Just nu'
    if (diffMinutes < 60) return `${diffMinutes} min sedan`
    
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours} tim sedan`
    
    return date.toLocaleDateString('sv-SE')
  }

  return (
    <div className="flex items-center gap-2">
      {isOnline ? (
        <Wifi className="w-4 h-4 text-green-500" />
      ) : (
        <WifiOff className="w-4 h-4 text-red-500" />
      )}
      
      <div className="flex items-center gap-2 text-sm">
        <Badge variant={isLoading ? "secondary" : hasError ? "destructive" : "default"}>
          {isLoading ? 'Synkroniserar' : hasError ? 'Fel' : 'Synkroniserad'}
        </Badge>
        
        <span className="text-muted-foreground">
          Senast: {formatLastSync(lastSyncTime)}
        </span>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={refreshMenuData}
          disabled={isLoading || !isOnline}
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>
    </div>
  )
}

// Menu statistics component
function MenuStats() {
  const { dishes, ingredients, categories } = useMenuData()

  const stats = {
    totalDishes: dishes.length,
    activeDishes: dishes.filter(d => d.isActive).length,
    availableDishes: dishes.filter(d => d.stockStatus === 'available').length,
    totalIngredients: ingredients.length,
    availableIngredients: ingredients.filter(i => i.stockStatus === 'available').length,
    activeCategories: categories.filter(c => c.isActive).length,
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <ChefHat className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="text-2xl font-bold">{stats.totalDishes}</div>
              <div className="text-xs text-muted-foreground">Rätter totalt</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <div>
              <div className="text-2xl font-bold">{stats.activeDishes}</div>
              <div className="text-xs text-muted-foreground">Aktiva rätter</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-2xl font-bold">{stats.availableDishes}</div>
              <div className="text-xs text-muted-foreground">I lager</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-muted-foreground" />
            <div>
              <div className="text-2xl font-bold">{stats.totalIngredients}</div>
              <div className="text-xs text-muted-foreground">Ingredienser</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-green-500" />
            <div>
              <div className="text-2xl font-bold">{stats.availableIngredients}</div>
              <div className="text-xs text-muted-foreground">Tillgängliga</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-500" />
            <div>
              <div className="text-2xl font-bold">{stats.activeCategories}</div>
              <div className="text-xs text-muted-foreground">Kategorier</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Permission check component
function PermissionGate({ 
  permission, 
  permissions, 
  children, 
  fallback 
}: {
  permission: keyof UserPermissions
  permissions: UserPermissions
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  if (!permissions[permission]) {
    return fallback || (
      <Alert>
        <AlertCircle className="w-4 h-4" />
        <AlertDescription>
          Du har inte behörighet att komma åt denna funktion.
        </AlertDescription>
      </Alert>
    )
  }

  return <>{children}</>
}

// Dishes module component
function DishesModule({ permissions }: { permissions: UserPermissions }) {
  const { dishes, categories, isLoading, hasError } = useMenuData()
  const [selectedDishes, setSelectedDishes] = useState<string[]>([])

  // Handle dish selection
  const handleDishSelect = useCallback((dishId: string, selected: boolean) => {
    setSelectedDishes(prev => 
      selected 
        ? [...prev, dishId]
        : prev.filter(id => id !== dishId)
    )
  }, [])

  // Handle select all
  const handleSelectAll = useCallback((selected: boolean) => {
    if (selected) {
      setSelectedDishes(dishes.map(dish => dish.id))
    } else {
      setSelectedDishes([])
    }
  }, [dishes])

  // Handle dish actions
  const handleDishEdit = useCallback((dish: any) => {
    console.log('Edit dish:', dish)
    // TODO: Open edit modal
  }, [])

  const handleDishCopy = useCallback((dish: any) => {
    console.log('Copy dish:', dish)
    // TODO: Implement dish copying
  }, [])

  const handleDishDelete = useCallback((dish: any) => {
    console.log('Delete dish:', dish)
    // TODO: Implement dish deletion
  }, [])

  const handleStockToggle = useCallback((dishId: string, stockStatus: 'available' | 'unavailable') => {
    console.log('Toggle stock:', dishId, stockStatus)
    // TODO: Implement stock toggle
  }, [])

  const handleBulkAction = useCallback((action: string, dishIds: string[]) => {
    console.log('Bulk action:', action, dishIds)
    // TODO: Implement bulk actions
  }, [])

  if (hasError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="w-4 h-4" />
        <AlertDescription>
          Kunde inte ladda rätter. Försök igen senare.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <DishesTable
      dishes={dishes}
      categories={categories}
      loading={isLoading}
      selectedDishes={selectedDishes}
      onDishSelect={permissions.canEditDishes ? handleDishSelect : undefined}
      onSelectAll={permissions.canBulkOperations ? handleSelectAll : undefined}
      onDishEdit={permissions.canEditDishes ? handleDishEdit : undefined}
      onDishCopy={permissions.canEditDishes ? handleDishCopy : undefined}
      onDishDelete={permissions.canDeleteDishes ? handleDishDelete : undefined}
      onStockToggle={permissions.canManageStock ? handleStockToggle : undefined}
      onBulkAction={permissions.canBulkOperations ? handleBulkAction : undefined}
    />
  )
}

// Main container component
function MenuManagementContainerInner({
  branchId,
  userRole,
  userPermissions: customPermissions,
  onNavigate
}: MenuManagementContainerProps) {
  const { t } = useLanguage()
  const { currentBranchId, hasError } = useMenuContext()
  const [activeTab, setActiveTab] = useState<'dishes' | 'ingredients' | 'settings'>('dishes')

  // Merge default permissions with custom ones
  const permissions: UserPermissions = {
    ...getDefaultPermissions(userRole),
    ...customPermissions,
  }

  // Handle tab changes
  const handleTabChange = (value: string) => {
    const tab = value as 'dishes' | 'ingredients' | 'settings'
    setActiveTab(tab)
    onNavigate?.(tab)
  }

  // Error boundary for the entire menu management system
  if (hasError) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            Ett kritiskt fel uppstod vid laddning av menydata. Kontakta systemadministratören om problemet kvarstår.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Menyhantering</h1>
          <p className="text-muted-foreground">
            Filial: {currentBranchId} • Roll: {userRole}
          </p>
        </div>
        
        <SyncStatus />
      </div>

      {/* Statistics */}
      <MenuStats />

      <Separator />

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="dishes" className="flex items-center gap-2">
            <ChefHat className="w-4 h-4" />
            Rätter
          </TabsTrigger>
          <TabsTrigger value="ingredients" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            Ingredienser
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Inställningar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dishes" className="space-y-6">
          <PermissionGate permission="canViewDishes" permissions={permissions}>
            <DishesModule permissions={permissions} />
          </PermissionGate>
        </TabsContent>

        <TabsContent value="ingredients" className="space-y-6">
          <PermissionGate permission="canViewIngredients" permissions={permissions}>
            <Card>
              <CardHeader>
                <CardTitle>Ingredienser</CardTitle>
                <CardDescription>
                  Hantera ingredienser, priser och lagerstatus
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Ingredienser-modulen kommer att implementeras här</p>
                  <p className="text-sm">
                    Behörigheter: 
                    {permissions.canEditIngredients && ' Redigera'}
                    {permissions.canDeleteIngredients && ' Radera'}
                    {permissions.canManageStock && ' Lagerhantering'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </PermissionGate>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Inställningar</CardTitle>
              <CardDescription>
                Konfigurera menyhantering och behörigheter
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Användarroll</h4>
                  <Badge variant="outline">{userRole}</Badge>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Behörigheter</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(permissions).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2">
                        <Badge variant={value ? "default" : "secondary"} className="text-xs">
                          {value ? '✓' : '✗'}
                        </Badge>
                        <span className="text-sm">{key}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Filialinformation</h4>
                  <p className="text-sm text-muted-foreground">
                    Filial-ID: {currentBranchId}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Main export with provider wrapper
export function MenuManagementContainer(props: MenuManagementContainerProps) {
  return (
    <MenuProvider branchId={props.branchId}>
      <MenuManagementContainerInner {...props} />
    </MenuProvider>
  )
}

// Export permission utilities for use in other components
export { getDefaultPermissions, type UserPermissions, PermissionGate }