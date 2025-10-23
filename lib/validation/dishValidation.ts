/**
 * Dish Validation for Supabase Operations
 * Validates dish data for database operations with proper type mapping
 */

import { z } from 'zod'

// VAT validation schemas
const vatCodeSchema = z.enum(['0%', '12%', '25%'])
const vatRateSchema = z.union([z.literal(0.0), z.literal(0.12), z.literal(0.25)])

// Stock status validation
const stockStatusSchema = z.enum(['available', 'unavailable'])

// Dish validation schema for database operations
export const dishCreateSchema = z.object({
  restaurant_id: z.string().uuid('Restaurant ID måste vara en giltig UUID'),
  category_id: z.string().uuid('Kategori ID måste vara en giltig UUID').nullable(),
  number: z.string()
    .min(1, 'Rättnummer krävs')
    .max(10, 'Rättnummer får inte överstiga 10 tecken')
    .regex(/^[A-Za-z0-9]+$/, 'Rättnummer får endast innehålla bokstäver och siffror'),
  name: z.string()
    .min(1, 'Rättnamn krävs')
    .max(200, 'Rättnamn får inte överstiga 200 tecken')
    .trim(),
  description: z.string()
    .max(1000, 'Beskrivning får inte överstiga 1000 tecken')
    .nullable()
    .optional(),
  base_price: z.number()
    .min(0, 'Pris måste vara positivt')
    .max(10000, 'Pris får inte överstiga 10 000 SEK'),
  vat_code: vatCodeSchema,
  vat_rate: vatRateSchema,
  stock_status: stockStatusSchema,
  show_choose_drink: z.boolean().default(false),
  image_ids: z.array(z.string()).default([]),
  sort_index: z.number().min(0, 'Sorteringsindex måste vara positivt').default(0),
  is_active: z.boolean().default(true),
}).refine(
  (data) => {
    // Validate VAT code matches VAT rate
    const vatMapping = {
      '0%': 0.0,
      '12%': 0.12,
      '25%': 0.25,
    } as const
    return Math.abs(vatMapping[data.vat_code] - data.vat_rate) < 0.001
  },
  {
    message: 'Momskod och momssats stämmer inte överens',
    path: ['vat_rate'],
  }
)

export const dishUpdateSchema = dishCreateSchema.partial().omit({ restaurant_id: true })

// Legacy dish interface mapping to database format
export const legacyDishToDbSchema = z.object({
  id: z.string().uuid().optional(),
  number: z.string().min(1).max(10),
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  categoryId: z.string().uuid(),
  price: z.number().min(0).max(10000),
  discount: z.number().min(0).optional(),
  restrictions: z.array(z.string()).default([]),
  choose_drink_flag: z.boolean().default(false),
  stock_status: z.enum(['in_stock', 'low', 'out']),
  imageIds: z.array(z.string()).default([]),
}).transform((data) => ({
  number: data.number,
  name: data.name,
  description: data.description || null,
  category_id: data.categoryId,
  base_price: data.price,
  vat_code: '25%' as const, // Default Swedish VAT for food
  vat_rate: 0.25 as const,
  stock_status: data.stock_status === 'in_stock' ? 'available' as const : 'unavailable' as const,
  show_choose_drink: data.choose_drink_flag,
  image_ids: data.imageIds,
  sort_index: 0,
  is_active: true,
}))

// Database row to legacy format transformation
export const dbRowToLegacyDish = (row: any) => ({
  id: row.id,
  number: row.number,
  name: row.name,
  description: row.description || '',
  categoryId: row.category_id,
  price: row.base_price,
  discount: 0, // Not stored in database yet
  restrictions: [], // Not stored in database yet
  choose_drink_flag: row.show_choose_drink,
  stock_status: row.stock_status === 'available' ? 'in_stock' as const : 'out' as const,
  imageIds: row.image_ids || [],
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
})

export type DishCreateInput = z.infer<typeof dishCreateSchema>
export type DishUpdateInput = z.infer<typeof dishUpdateSchema>