/**
 * Validation Utilities Index
 * Exports all validation functions for menu management
 */

export * from './menuValidation'
export * from './dishValidation'
export * from './categoryValidation'

// Additional validation utilities for menu management
export { validateBranchId, validateUUID, validatePrice, validateSortIndex } from './baseValidation'
export { validateMenuIntegrity, validateCatalogCopy } from './menuIntegrityValidation'
export { validateImportData, validateExportData } from './importExportValidation'