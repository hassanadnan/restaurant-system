/**
 * Menu Management Container Tests
 * Unit tests for container logic and permission validation
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { jest } from '@jest/globals'
import { MenuManagementContainer, getDefaultPermissions, PermissionGate } from '../MenuManagementContainer'

// Mock the context and hooks
jest.mock('@/contexts/menu-context', () => ({
  MenuProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="menu-provider">{children}</div>,
  useMenuContext: () => ({
    currentBranchId: 'PB-001',
    isLoading: false,
    hasError: false,
    refreshMenuData: jest.fn(),
  }),
  useMenuData: () => ({
    dishes: [
      { id: '1', name: 'Pizza', isActive: true, stockStatus: 'available' },
      { id: '2', name: 'Pasta', isActive: false, stockStatus: 'unavailable' },
    ],
    ingredients: [
      { id: '1', name: 'Cheese', stockStatus: 'available' },
      { id: '2', name: 'Tomato', stockStatus: 'unavailable' },
    ],
    categories: [
      { id: '1', name: 'Main', isActive: true },
      { id: '2', name: 'Sides', isActive: false },
    ],
  }),
}))

jest.mock('@/contexts/language-context', () => ({
  useLanguage: () => ({
    t: (key: string) => key,
  }),
}))

// Mock UI components
jest.mock('@/components/ui/card', () => ({
  Card: ({ children, className }: any) => <div className={className} data-testid="card">{children}</div>,
  CardContent: ({ children }: any) => <div data-testid="card-content">{children}</div>,
  CardDescription: ({ children }: any) => <div data-testid="card-description">{children}</div>,
  CardHeader: ({ children }: any) => <div data-testid="card-header">{children}</div>,
  CardTitle: ({ children }: any) => <h3 data-testid="card-title">{children}</h3>,
}))

jest.mock('@/components/ui/tabs', () => ({
  Tabs: ({ children, value, onValueChange }: any) => (
    <div data-testid="tabs" data-value={value} onClick={() => onValueChange?.('dishes')}>
      {children}
    </div>
  ),
  TabsContent: ({ children, value }: any) => <div data-testid={`tab-content-${value}`}>{children}</div>,
  TabsList: ({ children }: any) => <div data-testid="tabs-list">{children}</div>,
  TabsTrigger: ({ children, value }: any) => (
    <button data-testid={`tab-trigger-${value}`}>{children}</button>
  ),
}))

jest.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, disabled }: any) => (
    <button onClick={onClick} disabled={disabled} data-testid="button">
      {children}
    </button>
  ),
}))

jest.mock('@/components/ui/badge', () => ({
  Badge: ({ children, variant }: any) => (
    <span data-testid="badge" data-variant={variant}>{children}</span>
  ),
}))

jest.mock('@/components/ui/alert', () => ({
  Alert: ({ children, variant }: any) => (
    <div data-testid="alert" data-variant={variant}>{children}</div>
  ),
  AlertDescription: ({ children }: any) => <div data-testid="alert-description">{children}</div>,
}))

jest.mock('@/components/ui/separator', () => ({
  Separator: () => <hr data-testid="separator" />,
}))

describe('MenuManagementContainer', () => {
  const defaultProps = {
    branchId: 'PB-001',
    userRole: 'admin' as const,
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render the main container with correct title', () => {
      render(<MenuManagementContainer {...defaultProps} />)
      
      expect(screen.getByText('Menyhantering')).toBeInTheDocument()
      expect(screen.getByText(/Filial: PB-001/)).toBeInTheDocument()
      expect(screen.getByText(/Roll: admin/)).toBeInTheDocument()
    })

    it('should render statistics cards', () => {
      render(<MenuManagementContainer {...defaultProps} />)
      
      expect(screen.getByText('2')).toBeInTheDocument() // Total dishes
      expect(screen.getByText('1')).toBeInTheDocument() // Active dishes
      expect(screen.getByText('Rätter totalt')).toBeInTheDocument()
      expect(screen.getByText('Aktiva rätter')).toBeInTheDocument()
    })

    it('should render tabs for different modules', () => {
      render(<MenuManagementContainer {...defaultProps} />)
      
      expect(screen.getByTestId('tab-trigger-dishes')).toBeInTheDocument()
      expect(screen.getByTestId('tab-trigger-ingredients')).toBeInTheDocument()
      expect(screen.getByTestId('tab-trigger-settings')).toBeInTheDocument()
    })

    it('should render sync status component', () => {
      render(<MenuManagementContainer {...defaultProps} />)
      
      expect(screen.getByText('Synkroniserad')).toBeInTheDocument()
    })
  })

  describe('Permission System', () => {
    it('should show dishes module for admin role', () => {
      render(<MenuManagementContainer {...defaultProps} userRole="admin" />)
      
      expect(screen.getByTestId('tab-content-dishes')).toBeInTheDocument()
      expect(screen.getByText('Hantera menyns rätter, priser och tillgänglighet')).toBeInTheDocument()
    })

    it('should show ingredients module for admin role', () => {
      render(<MenuManagementContainer {...defaultProps} userRole="admin" />)
      
      expect(screen.getByTestId('tab-content-ingredients')).toBeInTheDocument()
      expect(screen.getByText('Hantera ingredienser, priser och lagerstatus')).toBeInTheDocument()
    })

    it('should restrict access for staff role', () => {
      render(<MenuManagementContainer {...defaultProps} userRole="staff" />)
      
      // Staff should see dishes but with limited permissions
      expect(screen.getByTestId('tab-content-dishes')).toBeInTheDocument()
      expect(screen.getByText(/Lagerhantering/)).toBeInTheDocument()
    })

    it('should apply custom permissions', () => {
      const customPermissions = {
        canViewDishes: false,
      }
      
      render(
        <MenuManagementContainer 
          {...defaultProps} 
          userPermissions={customPermissions}
        />
      )
      
      expect(screen.getByText('Du har inte behörighet att komma åt denna funktion.')).toBeInTheDocument()
    })
  })

  describe('Navigation', () => {
    it('should call onNavigate when tab changes', () => {
      const onNavigate = jest.fn()
      
      render(
        <MenuManagementContainer 
          {...defaultProps} 
          onNavigate={onNavigate}
        />
      )
      
      fireEvent.click(screen.getByTestId('tabs'))
      
      expect(onNavigate).toHaveBeenCalledWith('dishes')
    })
  })

  describe('Error Handling', () => {
    it('should show error state when hasError is true', () => {
      // Mock error state
      jest.mocked(require('@/contexts/menu-context').useMenuContext).mockReturnValue({
        currentBranchId: 'PB-001',
        isLoading: false,
        hasError: true,
        refreshMenuData: jest.fn(),
      })

      render(<MenuManagementContainer {...defaultProps} />)
      
      expect(screen.getByText(/Ett kritiskt fel uppstod/)).toBeInTheDocument()
    })
  })
})

describe('getDefaultPermissions', () => {
  it('should return full permissions for admin role', () => {
    const permissions = getDefaultPermissions('admin')
    
    expect(permissions.canViewDishes).toBe(true)
    expect(permissions.canEditDishes).toBe(true)
    expect(permissions.canDeleteDishes).toBe(true)
    expect(permissions.canBulkOperations).toBe(true)
    expect(permissions.canImportExport).toBe(true)
  })

  it('should return limited permissions for manager role', () => {
    const permissions = getDefaultPermissions('manager')
    
    expect(permissions.canViewDishes).toBe(true)
    expect(permissions.canEditDishes).toBe(true)
    expect(permissions.canDeleteDishes).toBe(false)
    expect(permissions.canBulkOperations).toBe(true)
    expect(permissions.canImportExport).toBe(false)
  })

  it('should return minimal permissions for staff role', () => {
    const permissions = getDefaultPermissions('staff')
    
    expect(permissions.canViewDishes).toBe(true)
    expect(permissions.canEditDishes).toBe(false)
    expect(permissions.canDeleteDishes).toBe(false)
    expect(permissions.canBulkOperations).toBe(false)
    expect(permissions.canImportExport).toBe(false)
    expect(permissions.canManageStock).toBe(true)
  })
})

describe('PermissionGate', () => {
  const mockPermissions = {
    canViewDishes: true,
    canEditDishes: false,
    canDeleteDishes: false,
    canViewIngredients: true,
    canEditIngredients: true,
    canDeleteIngredients: false,
    canManageDiscounts: false,
    canBulkOperations: false,
    canImportExport: false,
    canManageStock: true,
  }

  it('should render children when permission is granted', () => {
    render(
      <PermissionGate 
        permission="canViewDishes" 
        permissions={mockPermissions}
      >
        <div>Protected content</div>
      </PermissionGate>
    )
    
    expect(screen.getByText('Protected content')).toBeInTheDocument()
  })

  it('should render fallback when permission is denied', () => {
    render(
      <PermissionGate 
        permission="canEditDishes" 
        permissions={mockPermissions}
      >
        <div>Protected content</div>
      </PermissionGate>
    )
    
    expect(screen.getByText('Du har inte behörighet att komma åt denna funktion.')).toBeInTheDocument()
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
  })

  it('should render custom fallback when provided', () => {
    render(
      <PermissionGate 
        permission="canEditDishes" 
        permissions={mockPermissions}
        fallback={<div>Custom fallback</div>}
      >
        <div>Protected content</div>
      </PermissionGate>
    )
    
    expect(screen.getByText('Custom fallback')).toBeInTheDocument()
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument()
  })
})