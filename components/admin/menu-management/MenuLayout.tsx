/**
 * Menu Layout Component
 * Responsive layout for menu management interface
 */

'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useMenuNavigation, useMenuBreadcrumbs } from '@/hooks/useMenuNavigation'
import { MenuErrorBoundary } from './MenuErrorBoundary'
import { cn } from '@/lib/utils'
import { 
  Menu, 
  ArrowLeft, 
  ChevronRight,
  Smartphone,
  Tablet,
  Monitor
} from 'lucide-react'

interface MenuLayoutProps {
  children: React.ReactNode
  branchId: string
  sidebar?: React.ReactNode
  header?: React.ReactNode
  className?: string
}

// Responsive breakpoint hook
function useResponsiveBreakpoint() {
  const [breakpoint, setBreakpoint] = React.useState<'mobile' | 'tablet' | 'desktop'>('desktop')

  React.useEffect(() => {
    const checkBreakpoint = () => {
      const width = window.innerWidth
      if (width < 768) {
        setBreakpoint('mobile')
      } else if (width < 1024) {
        setBreakpoint('tablet')
      } else {
        setBreakpoint('desktop')
      }
    }

    checkBreakpoint()
    window.addEventListener('resize', checkBreakpoint)
    return () => window.removeEventListener('resize', checkBreakpoint)
  }, [])

  return breakpoint
}

// Breadcrumb navigation component
function MenuBreadcrumbs({ navigationState }: { navigationState: ReturnType<typeof useMenuNavigation> }) {
  const breadcrumbs = useMenuBreadcrumbs(navigationState)

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.href}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {index === breadcrumbs.length - 1 ? (
                <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={crumb.href}>
                  {crumb.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

// Mobile sidebar component
function MobileSidebar({ 
  children, 
  isOpen, 
  onClose 
}: { 
  children: React.ReactNode
  isOpen: boolean
  onClose: () => void
}) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-80 p-0">
        <div className="h-full overflow-y-auto">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// Responsive indicator component
function ResponsiveIndicator({ breakpoint }: { breakpoint: 'mobile' | 'tablet' | 'desktop' }) {
  const icons = {
    mobile: Smartphone,
    tablet: Tablet,
    desktop: Monitor,
  }

  const Icon = icons[breakpoint]

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Icon className="w-3 h-3" />
      <span className="capitalize">{breakpoint}</span>
    </div>
  )
}

// Main layout component
export function MenuLayout({ 
  children, 
  branchId, 
  sidebar, 
  header, 
  className 
}: MenuLayoutProps) {
  const breakpoint = useResponsiveBreakpoint()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  
  const navigationState = useMenuNavigation(branchId, {
    persistToUrl: true,
    onNavigate: (state) => {
      // Close mobile sidebar when navigating
      if (breakpoint === 'mobile') {
        setSidebarOpen(false)
      }
    },
  })

  const isMobile = breakpoint === 'mobile'
  const isTablet = breakpoint === 'tablet'
  const showSidebar = sidebar && (breakpoint === 'desktop' || sidebarOpen)

  return (
    <MenuErrorBoundary>
      <div className={cn('min-h-screen bg-background', className)}>
        {/* Mobile Header */}
        {isMobile && (
          <div className="sticky top-0 z-50 bg-background border-b">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                {sidebar && (
                  <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Menu className="w-4 h-4" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-80 p-0">
                      <div className="h-full overflow-y-auto">
                        {sidebar}
                      </div>
                    </SheetContent>
                  </Sheet>
                )}
                
                {(navigationState.selectedDishId || navigationState.selectedIngredientId || navigationState.isEditing) && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={navigationState.goBack}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                )}
              </div>
              
              <ResponsiveIndicator breakpoint={breakpoint} />
            </div>
            
            {/* Mobile Breadcrumbs */}
            <div className="px-4 pb-3">
              <MenuBreadcrumbs navigationState={navigationState} />
            </div>
          </div>
        )}

        <div className="flex">
          {/* Desktop Sidebar */}
          {sidebar && breakpoint === 'desktop' && (
            <div className="w-80 border-r bg-card">
              <div className="sticky top-0 h-screen overflow-y-auto">
                {sidebar}
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <div className="flex-1 min-w-0">
            {/* Desktop Header */}
            {!isMobile && (
              <div className="sticky top-0 z-40 bg-background border-b">
                <div className="p-4 space-y-3">
                  {/* Header Content */}
                  {header && (
                    <div className="flex items-center justify-between">
                      {header}
                      <ResponsiveIndicator breakpoint={breakpoint} />
                    </div>
                  )}
                  
                  {/* Desktop Breadcrumbs */}
                  <MenuBreadcrumbs navigationState={navigationState} />
                </div>
              </div>
            )}

            {/* Content */}
            <main className={cn(
              'p-4',
              isMobile && 'p-3',
              isTablet && 'p-5'
            )}>
              {children}
            </main>
          </div>
        </div>

        {/* Tablet Sidebar Overlay */}
        {sidebar && isTablet && (
          <MobileSidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)}
          >
            {sidebar}
          </MobileSidebar>
        )}
      </div>
    </MenuErrorBoundary>
  )
}

// Layout sections for consistent spacing
export function MenuLayoutSection({ 
  children, 
  className,
  spacing = 'default'
}: { 
  children: React.ReactNode
  className?: string
  spacing?: 'tight' | 'default' | 'loose'
}) {
  const spacingClasses = {
    tight: 'space-y-3',
    default: 'space-y-6',
    loose: 'space-y-8',
  }

  return (
    <div className={cn(spacingClasses[spacing], className)}>
      {children}
    </div>
  )
}

// Card wrapper for consistent styling
export function MenuLayoutCard({ 
  children, 
  className,
  padding = 'default'
}: { 
  children: React.ReactNode
  className?: string
  padding?: 'none' | 'tight' | 'default' | 'loose'
}) {
  const paddingClasses = {
    none: 'p-0',
    tight: 'p-3',
    default: 'p-6',
    loose: 'p-8',
  }

  return (
    <Card className={className}>
      <CardContent className={paddingClasses[padding]}>
        {children}
      </CardContent>
    </Card>
  )
}

// Grid layout for responsive content
export function MenuLayoutGrid({ 
  children, 
  columns = 'auto',
  gap = 'default',
  className
}: { 
  children: React.ReactNode
  columns?: 'auto' | 1 | 2 | 3 | 4
  gap?: 'tight' | 'default' | 'loose'
  className?: string
}) {
  const columnClasses = {
    auto: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  }

  const gapClasses = {
    tight: 'gap-3',
    default: 'gap-6',
    loose: 'gap-8',
  }

  return (
    <div className={cn(
      'grid',
      columnClasses[columns],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  )
}