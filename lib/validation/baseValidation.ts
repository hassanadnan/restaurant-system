/**
 * Base Validation Utilities
 * Common validation functions used across menu management
 */

import { z } from 'zod'

// UUID validation
export const validateUUID = (value: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(value)
}

// Branch ID validation (must be UUID)
export const validateBranchId = (branchId: string): { isValid: boolean; error?: string } => {
  if (!branchId) {
    return { isValid: false, error: 'Branch ID krävs' }
  }
  
  if (!validateUUID(branchId)) {
    return { isValid: false, error: 'Branch ID måste vara en giltig UUID' }
  }
  
  return { isValid: true }
}

// Price validation (Swedish currency)
export const validatePrice = (price: number): { isValid: boolean; error?: string } => {
  if (typeof price !== 'number') {
    return { isValid: false, error: 'Pris måste vara ett nummer' }
  }
  
  if (price < 0) {
    return { isValid: false, error: 'Pris måste vara positivt' }
  }
  
  if (price > 100000) {
    return { isValid: false, error: 'Pris får inte överstiga 100 000 SEK' }
  }
  
  // Check if price has more than 2 decimal places
  if (Math.round(price * 100) !== price * 100) {
    return { isValid: false, error: 'Pris måste vara i hela ören (max 2 decimaler)' }
  }
  
  return { isValid: true }
}

// Sort index validation
export const validateSortIndex = (sortIndex: number): { isValid: boolean; error?: string } => {
  if (typeof sortIndex !== 'number') {
    return { isValid: false, error: 'Sorteringsindex måste vara ett nummer' }
  }
  
  if (sortIndex < 0) {
    return { isValid: false, error: 'Sorteringsindex måste vara positivt' }
  }
  
  if (!Number.isInteger(sortIndex)) {
    return { isValid: false, error: 'Sorteringsindex måste vara ett heltal' }
  }
  
  return { isValid: true }
}

// Text validation for Swedish content
export const validateSwedishText = (
  text: string, 
  minLength: number = 1, 
  maxLength: number = 1000
): { isValid: boolean; error?: string } => {
  if (!text || text.trim().length === 0) {
    return { isValid: false, error: 'Text krävs' }
  }
  
  const trimmedText = text.trim()
  
  if (trimmedText.length < minLength) {
    return { isValid: false, error: `Text måste vara minst ${minLength} tecken` }
  }
  
  if (trimmedText.length > maxLength) {
    return { isValid: false, error: `Text får inte överstiga ${maxLength} tecken` }
  }
  
  return { isValid: true }
}

// Channel visibility validation
export const validateChannelVisibility = (
  channels: string[]
): { isValid: boolean; error?: string } => {
  const validChannels = ['web', 'mobile', 'qr']
  
  if (!Array.isArray(channels)) {
    return { isValid: false, error: 'Kanalsynlighet måste vara en array' }
  }
  
  if (channels.length === 0) {
    return { isValid: false, error: 'Minst en kanal måste väljas' }
  }
  
  const invalidChannels = channels.filter(channel => !validChannels.includes(channel))
  if (invalidChannels.length > 0) {
    return { 
      isValid: false, 
      error: `Ogiltiga kanaler: ${invalidChannels.join(', ')}. Giltiga kanaler: ${validChannels.join(', ')}` 
    }
  }
  
  return { isValid: true }
}

// Image ID validation
export const validateImageIds = (imageIds: string[]): { isValid: boolean; error?: string } => {
  if (!Array.isArray(imageIds)) {
    return { isValid: false, error: 'Bild-IDn måste vara en array' }
  }
  
  for (const imageId of imageIds) {
    if (!validateUUID(imageId)) {
      return { isValid: false, error: `Ogiltigt bild-ID: ${imageId}` }
    }
  }
  
  return { isValid: true }
}

// Dish number validation
export const validateDishNumber = (number: string): { isValid: boolean; error?: string } => {
  if (!number || number.trim().length === 0) {
    return { isValid: false, error: 'Rättnummer krävs' }
  }
  
  const trimmedNumber = number.trim()
  
  if (trimmedNumber.length > 10) {
    return { isValid: false, error: 'Rättnummer får inte överstiga 10 tecken' }
  }
  
  // Allow alphanumeric characters only
  const alphanumericRegex = /^[A-Za-z0-9]+$/
  if (!alphanumericRegex.test(trimmedNumber)) {
    return { isValid: false, error: 'Rättnummer får endast innehålla bokstäver och siffror' }
  }
  
  return { isValid: true }
}

// Validation result type
export interface ValidationResult {
  isValid: boolean
  error?: string
  warnings?: string[]
}

// Combine multiple validation results
export const combineValidationResults = (results: ValidationResult[]): ValidationResult => {
  const errors = results.filter(r => !r.isValid).map(r => r.error).filter(Boolean)
  const warnings = results.flatMap(r => r.warnings || [])
  
  return {
    isValid: errors.length === 0,
    error: errors.length > 0 ? errors.join('; ') : undefined,
    warnings: warnings.length > 0 ? warnings : undefined,
  }
}