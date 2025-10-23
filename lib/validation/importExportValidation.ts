/**
 * Import/Export Validation
 * Validates data for import and export operations
 */

import { Dish, Ingredient, Category, ValidationResult, ValidationError } from '../types/menu'
import { validateDish, validateIngredient, validateCategory } from './menuValidation'

export interface ImportValidationResult {
  isValid: boolean
  totalRows: number
  validRows: number
  invalidRows: number
  errors: ImportError[]
  warnings: string[]
  canProceed: boolean
}

export interface ImportError {
  row: number
  field: string
  message: string
  value: any
  severity: 'error' | 'warning'
}

export interface ExportValidationResult {
  isValid: boolean
  totalItems: number
  validItems: number
  errors: string[]
  warnings: string[]
  estimatedFileSize: number
}

/**
 * Validates import data for dishes
 */
export const validateImportData = (
  data: any[],
  type: 'dishes' | 'ingredients' | 'categories'
): ImportValidationResult => {
  const errors: ImportError[] = []
  const warnings: string[] = []
  let validRows = 0
  
  if (!Array.isArray(data)) {
    return {
      isValid: false,
      totalRows: 0,
      validRows: 0,
      invalidRows: 0,
      errors: [{ row: 0, field: 'data', message: 'Data måste vara en array', value: data, severity: 'error' }],
      warnings: [],
      canProceed: false
    }
  }
  
  if (data.length === 0) {
    return {
      isValid: false,
      totalRows: 0,
      validRows: 0,
      invalidRows: 0,
      errors: [{ row: 0, field: 'data', message: 'Ingen data att importera', value: null, severity: 'error' }],
      warnings: [],
      canProceed: false
    }
  }
  
  // Validate each row
  data.forEach((item, index) => {
    const rowNumber = index + 1
    let rowValid = true
    
    try {
      let validationResult: ValidationResult
      
      switch (type) {
        case 'dishes':
          validationResult = validateDish(item as Partial<Dish>)
          break
        case 'ingredients':
          validationResult = validateIngredient(item as Partial<Ingredient>)
          break
        case 'categories':
          validationResult = validateCategory(item as Partial<Category>)
          break
        default:
          throw new Error(`Okänd datatyp: ${type}`)
      }
      
      if (!validationResult.isValid) {
        rowValid = false
        validationResult.errors.forEach(error => {
          errors.push({
            row: rowNumber,
            field: error.field,
            message: error.message,
            value: error.value,
            severity: 'error'
          })
        })
      }
      
      // Additional validation for import-specific requirements
      if (type === 'dishes') {
        const dish = item as Partial<Dish>
        
        // Check required fields for import
        if (!dish.name || dish.name.trim().length === 0) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'name',
            message: 'Rättnamn krävs för import',
            value: dish.name,
            severity: 'error'
          })
        }
        
        if (!dish.categoryId) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'categoryId',
            message: 'Kategori ID krävs för import',
            value: dish.categoryId,
            severity: 'error'
          })
        }
        
        if (dish.basePrice === undefined || dish.basePrice === null) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'basePrice',
            message: 'Baspris krävs för import',
            value: dish.basePrice,
            severity: 'error'
          })
        }
      }
      
      if (type === 'ingredients') {
        const ingredient = item as Partial<Ingredient>
        
        if (!ingredient.name || ingredient.name.trim().length === 0) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'name',
            message: 'Ingrediensnamn krävs för import',
            value: ingredient.name,
            severity: 'error'
          })
        }
        
        if (!ingredient.categoryId) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'categoryId',
            message: 'Kategori ID krävs för import',
            value: ingredient.categoryId,
            severity: 'error'
          })
        }
      }
      
      if (type === 'categories') {
        const category = item as Partial<Category>
        
        if (!category.name || category.name.trim().length === 0) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'name',
            message: 'Kategorinamn krävs för import',
            value: category.name,
            severity: 'error'
          })
        }
        
        if (!category.branchId) {
          rowValid = false
          errors.push({
            row: rowNumber,
            field: 'branchId',
            message: 'Branch ID krävs för import',
            value: category.branchId,
            severity: 'error'
          })
        }
      }
      
      if (rowValid) {
        validRows++
      }
      
    } catch (error) {
      rowValid = false
      errors.push({
        row: rowNumber,
        field: 'general',
        message: `Oväntat fel vid validering: ${error instanceof Error ? error.message : 'Okänt fel'}`,
        value: item,
        severity: 'error'
      })
    }
  })
  
  // Check for duplicate names within import data
  const names = data.map((item, index) => ({ name: item.name, row: index + 1 }))
    .filter(item => item.name && item.name.trim().length > 0)
  
  const nameMap = new Map<string, number[]>()
  names.forEach(({ name, row }) => {
    const normalizedName = name.trim().toLowerCase()
    if (!nameMap.has(normalizedName)) {
      nameMap.set(normalizedName, [])
    }
    nameMap.get(normalizedName)!.push(row)
  })
  
  const duplicateNames = Array.from(nameMap.entries())
    .filter(([_, rows]) => rows.length > 1)
  
  if (duplicateNames.length > 0) {
    duplicateNames.forEach(([name, rows]) => {
      warnings.push(`Duplicerat namn "${name}" på rader: ${rows.join(', ')}`)
    })
  }
  
  // Check for large imports
  if (data.length > 1000) {
    warnings.push(`Stor import: ${data.length} rader. Detta kan ta lång tid att bearbeta.`)
  }
  
  const invalidRows = data.length - validRows
  const canProceed = validRows > 0 && (invalidRows / data.length) < 0.5 // Allow if less than 50% invalid
  
  return {
    isValid: invalidRows === 0,
    totalRows: data.length,
    validRows,
    invalidRows,
    errors,
    warnings,
    canProceed
  }
}

/**
 * Validates export data before generating file
 */
export const validateExportData = (
  data: (Dish | Ingredient | Category)[],
  format: 'json' | 'csv' | 'xlsx' = 'json'
): ExportValidationResult => {
  const errors: string[] = []
  const warnings: string[] = []
  let validItems = 0
  
  if (!Array.isArray(data)) {
    return {
      isValid: false,
      totalItems: 0,
      validItems: 0,
      errors: ['Data måste vara en array'],
      warnings: [],
      estimatedFileSize: 0
    }
  }
  
  if (data.length === 0) {
    return {
      isValid: false,
      totalItems: 0,
      validItems: 0,
      errors: ['Ingen data att exportera'],
      warnings: [],
      estimatedFileSize: 0
    }
  }
  
  // Validate each item
  data.forEach((item, index) => {
    if (!item.id) {
      errors.push(`Objekt ${index + 1} saknar ID`)
    } else if (!item.name || item.name.trim().length === 0) {
      errors.push(`Objekt ${index + 1} (${item.id}) saknar namn`)
    } else {
      validItems++
    }
  })
  
  // Check for large exports
  if (data.length > 5000) {
    warnings.push(`Stor export: ${data.length} objekt. Filen kan bli stor.`)
  }
  
  // Estimate file size based on format and data
  let estimatedFileSize = 0
  const avgItemSize = JSON.stringify(data[0] || {}).length
  
  switch (format) {
    case 'json':
      estimatedFileSize = avgItemSize * data.length * 1.2 // JSON overhead
      break
    case 'csv':
      estimatedFileSize = avgItemSize * data.length * 0.6 // CSV is more compact
      break
    case 'xlsx':
      estimatedFileSize = avgItemSize * data.length * 0.8 // Excel compression
      break
  }
  
  if (estimatedFileSize > 50 * 1024 * 1024) { // 50MB
    warnings.push('Exportfilen kan bli mycket stor (>50MB). Överväg att filtrera data.')
  }
  
  return {
    isValid: errors.length === 0,
    totalItems: data.length,
    validItems,
    errors,
    warnings,
    estimatedFileSize: Math.round(estimatedFileSize)
  }
}

/**
 * Validates file format for import
 */
export const validateImportFile = (file: File): { isValid: boolean; errors: string[]; warnings: string[] } => {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    errors.push(`Filen är för stor (${Math.round(file.size / 1024 / 1024)}MB). Max storlek: 10MB`)
  }
  
  // Check file type
  const allowedTypes = [
    'application/json',
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
  
  if (!allowedTypes.includes(file.type)) {
    errors.push(`Filtyp stöds inte: ${file.type}. Tillåtna typer: JSON, CSV, Excel`)
  }
  
  // Check file name
  if (!file.name || file.name.trim().length === 0) {
    warnings.push('Filnamn saknas')
  }
  
  // Warn about large files
  if (file.size > 5 * 1024 * 1024) { // 5MB
    warnings.push('Stor fil kan ta lång tid att bearbeta')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

/**
 * Validates CSV headers for import
 */
export const validateCSVHeaders = (
  headers: string[],
  type: 'dishes' | 'ingredients' | 'categories'
): { isValid: boolean; errors: string[]; warnings: string[] } => {
  const errors: string[] = []
  const warnings: string[] = []
  
  const requiredHeaders: Record<string, string[]> = {
    dishes: ['name', 'categoryId', 'basePrice', 'vatCode'],
    ingredients: ['name', 'categoryId', 'basePrice', 'vatCode'],
    categories: ['name', 'branchId', 'sortIndex']
  }
  
  const optionalHeaders: Record<string, string[]> = {
    dishes: ['description', 'number', 'stockStatus', 'isActive', 'showChooseDrink'],
    ingredients: ['description', 'stockStatus', 'isActive', 'flags'],
    categories: ['description', 'channelVisibility', 'isActive']
  }
  
  const required = requiredHeaders[type] || []
  const optional = optionalHeaders[type] || []
  const allValidHeaders = [...required, ...optional]
  
  // Check for required headers
  const missingRequired = required.filter(header => !headers.includes(header))
  if (missingRequired.length > 0) {
    errors.push(`Saknade obligatoriska kolumner: ${missingRequired.join(', ')}`)
  }
  
  // Check for unknown headers
  const unknownHeaders = headers.filter(header => !allValidHeaders.includes(header))
  if (unknownHeaders.length > 0) {
    warnings.push(`Okända kolumner kommer att ignoreras: ${unknownHeaders.join(', ')}`)
  }
  
  // Check for duplicate headers
  const duplicateHeaders = headers.filter((header, index) => headers.indexOf(header) !== index)
  if (duplicateHeaders.length > 0) {
    errors.push(`Duplicerade kolumner: ${Array.from(new Set(duplicateHeaders)).join(', ')}`)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}