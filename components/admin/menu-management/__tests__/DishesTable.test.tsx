/**
 * DishesTable Component Tests
 * Tests for table rendering, filtering, sorting, and bulk operations
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DishesTable, DISH_CATEGORIES } from '../DishesTable'
import { Dish, Category } from '@/lib/types/menu'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { it } from 'date-fns/locale'
import { describe } from 'node:test'
import { beforeEach } from 'node:test'
import { describe } from 'node:test'

// Mock data
const mockCategories: Category[] = [
  {
    id: 'cat-1',
    branchId: 'branch-1',
    name: 'Dagens Lunch',
    sortIndex: 1,
    channelVisibility: ['web', 'mobile'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'cat-2',
    branchId: 'branch-1',
    name: 'Våra Pizzor',
    sortIndex: 2,
    channelVisibility: ['web', 'mobile'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const mockDishes: Dish[] = [
  {
    id: 'dish-1',
    branchId: 'branch-1',
    categoryId: 'cat-1',
    number: '001',
    name: 'Kött och potatis',
    description: 'Klassisk husmanskost',
    basePrice: 125.00,
    vatCode: '12%',
    vatRate: 0.12,
    stockStatus: 'available',
    showChooseDrink: true,
    imageIds: [],
    sortIndex: 1,
    isActive: true,
    ingredients: [
      {
        ingredientId: 'ing-1',
        quantity: 1,
        isRequired: true,
        isDefault: true,
        additionalPrice: 0,
      }
    ],
    discountRules: [
      {
        id: 'discount-1',
        type: 'percentage',
        value: 10,
        scope: {
          channels: ['pickup', 'delivery'],
        },
        precedence: 1,
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2024-12-31'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dish-2',
    branchId: 'branch-1',
    categoryId: 'cat-2',
    number: 'A1',
    name: 'Margherita Pizza',
    description: 'Klassisk pizza med tomat och mozzarella',
    basePrice: 89.00,
    vatCode: '12%',
    vatRate: 0.12,
    stockStatus: 'unavailable',
    showChooseDrink: false,
    imageIds: [],
    sortIndex: 1,
    isActive: true,
    ingredients: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'dish-3',
    branchId: 'branch-1',
    categoryId: 'cat-2',
    number: 'A10',
    name: 'Pepperoni Pizza',
    description: 'Pizza med pepperoni och ost',
    basePrice: 109.00,
    vatCode: '12%',
    vatRate: 0.12,
    stockStatus: 'available',
    showChooseDrink: false,
    imageIds: [],
    sortIndex: 2,
    isActive: false, // Inactive dish
    ingredients: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

// Mock handlers
const mockHandlers = {
  onDishSelect: jest.fn(),
  onSelectAll: jest.fn(),
  onDishEdit: jest.fn(),
  onDishCopy: jest.fn(),
  onDishDelete: jest.fn(),
  onStockToggle: jest.fn(),
  onBulkAction: jest.fn(),
  onIngredientClick: jest.fn(),
}

describe('DishesTable', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Basic Rendering', () => {
    it('renders table with correct columns', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Check table headers
      expect(screen.getByText('Maträttsnummer')).toBeInTheDocument()
      expect(screen.getByText('Maträtt')).toBeInTheDocument()
      expect(screen.getByText('Ingredienser')).toBeInTheDocument()
      expect(screen.getByText('VAT Code (0%/12%/25%)')).toBeInTheDocument()
      expect(screen.getByText('Discount Description')).toBeInTheDocument()
      expect(screen.getByText('Begränsning')).toBeInTheDocument()
      expect(screen.getByText('Visa välj dryck')).toBeInTheDocument()
      expect(screen.getByText('I lager (Yes/No)')).toBeInTheDocument()
    })

    it('renders dishes with correct data', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Check dish data
      expect(screen.getByText('001')).toBeInTheDocument()
      expect(screen.getByText('Kött och potatis')).toBeInTheDocument()
      expect(screen.getByText('Klassisk husmanskost')).toBeInTheDocument()
      expect(screen.getByText('125,00 kr')).toBeInTheDocument()

      expect(screen.getByText('A1')).toBeInTheDocument()
      expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
      expect(screen.getByText('89,00 kr')).toBeInTheDocument()
    })

    it('shows loading state correctly', () => {
      render(
        <DishesTable
          dishes={[]}
          categories={mockCategories}
          loading={true}
          {...mockHandlers}
        />
      )

      // Should show loading skeleton rows
      const skeletonRows = screen.getAllByRole('row')
      expect(skeletonRows.length).toBeGreaterThan(1) // Header + skeleton rows
    })

    it('shows empty state when no dishes', () => {
      render(
        <DishesTable
          dishes={[]}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      expect(screen.getByText('Inga rätter hittades')).toBeInTheDocument()
      expect(screen.getByText('Lägg till din första rätt för att komma igång')).toBeInTheDocument()
    })

    it('shows "Inga maträtter hittades" message when search has no results', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Search for something that doesn't exist
      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'nonexistent')

      expect(screen.getByText('Inga rätter hittades')).toBeInTheDocument()
      expect(screen.getByText('Prova att ändra dina filter')).toBeInTheDocument()
    })

    it('hides inactive dishes by default', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Should not show inactive dish
      expect(screen.queryByText('Pepperoni Pizza')).not.toBeInTheDocument()
    })
  })

  describe('Filtering', () => {
    it('filters by search query', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'pizza')

      // Should show only pizza dishes
      expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
      expect(screen.queryByText('Kött och potatis')).not.toBeInTheDocument()
    })

    it('filters by category', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Open category filter
      const categorySelect = screen.getByRole('combobox', { name: /alla kategorier/i })
      await user.click(categorySelect)
      
      // Select "Våra Pizzor" category
      await user.click(screen.getByText('Våra Pizzor'))

      // Should show only dishes from that category
      expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
      expect(screen.queryByText('Kött och potatis')).not.toBeInTheDocument()
    })

    it('filters by stock status', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Open stock status filter
      const stockSelect = screen.getByRole('combobox', { name: /alla lagerstatus/i })
      await user.click(stockSelect)
      
      // Select "Slutsåld"
      await user.click(screen.getByText('Slutsåld'))

      // Should show only unavailable dishes
      expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
      expect(screen.queryByText('Kött och potatis')).not.toBeInTheDocument()
    })

    it('shows inactive dishes when checkbox is checked', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Check "Visa inaktiva rätter"
      const showInactiveCheckbox = screen.getByLabelText('Visa inaktiva rätter')
      await user.click(showInactiveCheckbox)

      // Should now show inactive dish
      expect(screen.getByText('Pepperoni Pizza')).toBeInTheDocument()
    })

    it('clears all filters when clear button is clicked', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Apply some filters
      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'pizza')

      // Clear filters
      const clearButton = screen.getByText('Rensa filter')
      await user.click(clearButton)

      // Search input should be cleared
      expect(searchInput).toHaveValue('')
    })
  })

  describe('Sorting', () => {
    it('sorts by dish number correctly', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Click on number column header to sort
      const numberHeader = screen.getByText('Maträttsnummer')
      await user.click(numberHeader)

      // Check that dishes are sorted by number
      const dishRows = screen.getAllByRole('row')
      // First row is header, so check data rows
      expect(dishRows[1]).toHaveTextContent('001')
      expect(dishRows[2]).toHaveTextContent('A1')
    })

    it('sorts by name correctly', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Click on name column header to sort
      const nameHeader = screen.getByText('Maträtt')
      await user.click(nameHeader)

      // Should sort alphabetically
      const dishRows = screen.getAllByRole('row')
      expect(dishRows[1]).toHaveTextContent('Kött och potatis')
      expect(dishRows[2]).toHaveTextContent('Margherita Pizza')
    })

    it('toggles sort direction on second click', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      const nameHeader = screen.getByText('Maträtt')
      
      // First click - ascending
      await user.click(nameHeader)
      let dishRows = screen.getAllByRole('row')
      expect(dishRows[1]).toHaveTextContent('Kött och potatis')

      // Second click - descending
      await user.click(nameHeader)
      dishRows = screen.getAllByRole('row')
      expect(dishRows[1]).toHaveTextContent('Margherita Pizza')
    })
  })

  describe('Selection', () => {
    it('selects individual dishes', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          selectedDishes={[]}
          {...mockHandlers}
        />
      )

      // Click on first dish checkbox
      const checkboxes = screen.getAllByRole('checkbox')
      const firstDishCheckbox = checkboxes[1] // First is select all
      await user.click(firstDishCheckbox)

      expect(mockHandlers.onDishSelect).toHaveBeenCalledWith('dish-1', true)
    })

    it('selects all dishes', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          selectedDishes={[]}
          {...mockHandlers}
        />
      )

      // Click on select all checkbox
      const selectAllCheckbox = screen.getAllByRole('checkbox')[0]
      await user.click(selectAllCheckbox)

      expect(mockHandlers.onSelectAll).toHaveBeenCalledWith(true)
    })

    it('shows bulk actions when dishes are selected', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          selectedDishes={['dish-1', 'dish-2']}
          {...mockHandlers}
        />
      )

      expect(screen.getByText('2 rätter valda')).toBeInTheDocument()
      expect(screen.getByText('Kopiera')).toBeInTheDocument()
      expect(screen.getByText('Ändra sortering')).toBeInTheDocument()
      expect(screen.getByText('Ändra numrering')).toBeInTheDocument()
      expect(screen.getByText('Uppdatera priser')).toBeInTheDocument()
    })

    it('calls bulk action handlers', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          selectedDishes={['dish-1', 'dish-2']}
          {...mockHandlers}
        />
      )

      const copyButton = screen.getByText('Kopiera')
      await user.click(copyButton)

      expect(mockHandlers.onBulkAction).toHaveBeenCalledWith('copy', ['dish-1', 'dish-2'])
    })
  })

  describe('Stock Management', () => {
    it('toggles stock status', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Find and click stock status button for available dish
      const stockButtons = screen.getAllByText('Yes')
      await user.click(stockButtons[0])

      expect(mockHandlers.onStockToggle).toHaveBeenCalledWith('dish-1', 'unavailable')
    })

    it('shows correct stock status icons', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      expect(screen.getByText('Yes')).toBeInTheDocument()
      expect(screen.getByText('No')).toBeInTheDocument()
    })
  })

  describe('Actions Menu', () => {
    it('opens actions menu and calls handlers', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Click on first actions menu button
      const actionButtons = screen.getAllByRole('button', { name: '' })
      const firstActionButton = actionButtons.find(button => 
        button.querySelector('svg')?.classList.contains('lucide-more-horizontal')
      )
      
      if (firstActionButton) {
        await user.click(firstActionButton)

        // Click edit option
        const editOption = screen.getByText('Redigera')
        await user.click(editOption)

        expect(mockHandlers.onDishEdit).toHaveBeenCalledWith(mockDishes[0])
      }
    })
  })

  describe('Data Display', () => {
    it('displays ingredient information correctly', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Should show ingredient badges for dish with ingredients
      expect(screen.getByText('ing-1')).toBeInTheDocument()
      
      // Should show "Inga ingredienser" for dish without ingredients
      expect(screen.getByText('Inga ingredienser')).toBeInTheDocument()
    })

    it('displays discount information correctly', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Should show discount description for dish with discount
      expect(screen.getByText('10% rabatt')).toBeInTheDocument()
      expect(screen.getByText('Gäller: pickup, delivery')).toBeInTheDocument()
      
      // Should show "Ingen rabatt" for dish without discount
      expect(screen.getByText('Ingen rabatt')).toBeInTheDocument()
    })

    it('displays VAT information correctly', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Should show VAT codes in separate column
      expect(screen.getAllByText('12%')).toHaveLength(3) // All dishes have 12% VAT
    })

    it('displays "Visa välj dryck" status correctly', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      expect(screen.getByText('Ja')).toBeInTheDocument() // For dish with showChooseDrink: true
      expect(screen.getAllByText('Nej')).toHaveLength(1) // For dish with showChooseDrink: false
    })
  })

  describe('Natural Number Sorting', () => {
    it('sorts dish numbers naturally', async () => {
      const dishesWithNumbers: Dish[] = [
        { ...mockDishes[0], number: 'A1', name: 'First' },
        { ...mockDishes[1], number: 'A2', name: 'Second' },
        { ...mockDishes[2], number: 'A10', name: 'Third' },
      ]

      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={dishesWithNumbers}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Click on number column to sort
      const numberHeader = screen.getByText('Maträttsnummer')
      await user.click(numberHeader)

      // Should sort A1, A2, A10 (not A1, A10, A2)
      const dishRows = screen.getAllByRole('row')
      expect(dishRows[1]).toHaveTextContent('A1')
      expect(dishRows[2]).toHaveTextContent('A2')
      expect(dishRows[3]).toHaveTextContent('A10')
    })
  })

  describe('Search Highlighting', () => {
    it('highlights search terms in dish names', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'pizza')

      // Should highlight the search term
      const highlightedElements = screen.getAllByRole('mark')
      expect(highlightedElements.length).toBeGreaterThan(0)
    })

    it('highlights search terms in descriptions', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'klassisk')

      // Should highlight the search term in description
      const highlightedElements = screen.getAllByRole('mark')
      expect(highlightedElements.length).toBeGreaterThan(0)
    })
  })

  describe('Ingredient Interaction', () => {
    it('calls onIngredientClick when ingredient is clicked', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Find and click on ingredient button
      const ingredientButton = screen.getByRole('button', { name: 'ing-1' })
      await user.click(ingredientButton)

      expect(mockHandlers.onIngredientClick).toHaveBeenCalledWith('ing-1')
    })

    it('shows clickable ingredient buttons', () => {
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Should show ingredient as clickable button
      expect(screen.getByRole('button', { name: 'ing-1' })).toBeInTheDocument()
    })
  })

  describe('Filter State Management', () => {
    it('shows filter active badge when filters are applied', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Apply a filter
      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'pizza')

      // Should show filter active badge
      expect(screen.getByText('Filter aktiva')).toBeInTheDocument()
    })

    it('updates results count correctly', async () => {
      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={mockDishes}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Initially shows all active dishes (2 out of 3)
      expect(screen.getByText('Visar 2 av 3 rätter')).toBeInTheDocument()

      // Apply filter
      const searchInput = screen.getByPlaceholderText('Sök rätter...')
      await user.type(searchInput, 'pizza')

      // Should update count
      expect(screen.getByText('Visar 1 av 3 rätter')).toBeInTheDocument()
    })
  })

  describe('VAT Code Sorting', () => {
    it('sorts by VAT code correctly', async () => {
      const dishesWithDifferentVAT: Dish[] = [
        { ...mockDishes[0], vatCode: '25%', name: 'Alcohol Item' },
        { ...mockDishes[1], vatCode: '0%', name: 'Tip Item' },
        { ...mockDishes[2], vatCode: '12%', name: 'Food Item' },
      ]

      const user = userEvent.setup()
      
      render(
        <DishesTable
          dishes={dishesWithDifferentVAT}
          categories={mockCategories}
          {...mockHandlers}
        />
      )

      // Click on VAT code column to sort
      const vatHeader = screen.getByText('VAT Code (0%/12%/25%)')
      await user.click(vatHeader)

      // Should sort by VAT code
      const dishRows = screen.getAllByRole('row')
      expect(dishRows[1]).toHaveTextContent('0%')
      expect(dishRows[2]).toHaveTextContent('12%')
      expect(dishRows[3]).toHaveTextContent('25%')
    })
  })
})