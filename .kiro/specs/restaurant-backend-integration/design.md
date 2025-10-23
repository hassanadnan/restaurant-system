# Design Document - Restaurant Backend Integration

## Overview

This document outlines the technical design for integrating backend functionality into the existing restaurant management system. The design focuses on replacing mock implementations with real Supabase integration while preserving the existing frontend architecture and user experience.

## Architecture

### Current Architecture Analysis

The existing system has a well-structured frontend with:
- **Next.js 15** with App Router and TypeScript
- **Redux Toolkit** for state management with context providers
- **Comprehensive UI components** using Radix UI and Tailwind CSS
- **Mock data system** with complete type definitions
- **Swedish localization** and VAT compliance features

### Target Architecture

```mermaid
graph TB
    subgraph "Frontend Layer (Existing)"
        A[Customer Web App<br/>Next.js]
        B[Admin Portal<br/>Next.js]
        C[Shared Components<br/>Radix UI + Tailwind]
    end
    
    subgraph "State Management (Enhanced)"
        D[Redux Toolkit Store]
        E[Context Providers]
        F[Supabase Client]
    end
    
    subgraph "Supabase Backend (New)"
        G[PostgreSQL Database]
        H[Supabase Auth]
        I[Supabase Storage]
        J[Supabase Realtime]
    end
    
    subgraph "External Services (New)"
        K[Swedish Payment Providers<br/>Swish, Klarna]
        L[Mailtrap Email Service]
        M[SMS Provider for OTP]
    end
    
    A --> D
    B --> D
    D --> F
    E --> F
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
    F --> L
    F --> M
```

## Components and Interfaces

### Database Schema Design

#### Core Tables

```sql
-- Restaurants table for multi-tenancy
CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    settings JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dishes table
CREATE TABLE dishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    number TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    vat_code TEXT NOT NULL CHECK (vat_code IN ('0%', '12%', '25%')),
    vat_rate DECIMAL(5,4) NOT NULL,
    stock_status TEXT NOT NULL CHECK (stock_status IN ('available', 'unavailable')),
    show_choose_drink BOOLEAN DEFAULT false,
    image_ids TEXT[] DEFAULT '{}',
    sort_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    customer_address TEXT,
    order_type TEXT NOT NULL CHECK (order_type IN ('pickup', 'delivery')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    discount_code TEXT,
    payment_method TEXT,
    payment_status TEXT DEFAULT 'pending',
    scheduled_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    dish_id UUID REFERENCES dishes(id) ON DELETE RESTRICT,
    dish_name TEXT NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    quantity INTEGER NOT NULL,
    adjustments DECIMAL(10,2) DEFAULT 0,
    line_total DECIMAL(10,2) NOT NULL,
    selected_ingredients TEXT[] DEFAULT '{}',
    selected_drink TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Opening hours table
CREATE TABLE opening_hours (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    service_type TEXT NOT NULL CHECK (service_type IN ('pickup', 'delivery')),
    open_time TIME,
    close_time TIME,
    is_closed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Row Level Security Policies

```sql
-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE opening_hours ENABLE ROW LEVEL SECURITY;

-- Example RLS policies for multi-tenant access
CREATE POLICY "Users can access their restaurant data" ON restaurants
    FOR ALL USING (auth.uid() IN (
        SELECT user_id FROM restaurant_users WHERE restaurant_id = id
    ));

CREATE POLICY "Users can access categories for their restaurant" ON categories
    FOR ALL USING (restaurant_id IN (
        SELECT restaurant_id FROM restaurant_users WHERE user_id = auth.uid()
    ));
```

### Supabase Client Configuration

```typescript
// lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Server-side client for API routes
export const createServerSupabaseClient = () => {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}
```

### Data Access Layer

```typescript
// lib/services/dishService.ts
import { supabase } from '@/lib/supabase/client'
import type { Dish } from '@/lib/types/menu'

export class DishService {
  static async getDishes(restaurantId: string): Promise<Dish[]> {
    const { data, error } = await supabase
      .from('dishes')
      .select(`
        *,
        category:categories(id, name),
        ingredients:dish_ingredients(
          ingredient:ingredients(*)
        )
      `)
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true)
      .order('sort_index')

    if (error) throw error
    return data || []
  }

  static async createDish(dish: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>): Promise<Dish> {
    const { data, error } = await supabase
      .from('dishes')
      .insert(dish)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateDish(id: string, updates: Partial<Dish>): Promise<Dish> {
    const { data, error } = await supabase
      .from('dishes')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteDish(id: string): Promise<void> {
    const { error } = await supabase
      .from('dishes')
      .delete()
      .eq('id', id)

    if (error) throw error
  }
}
```

### Authentication Integration

```typescript
// lib/auth/authService.ts
import { supabase } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export class AuthService {
  static async signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    
    if (error) throw error
    return data
  }

  static async signInWithOTP(phone: string) {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: 'sms'
      }
    })
    
    if (error) throw error
    return data
  }

  static async verifyOTP(phone: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms'
    })
    
    if (error) throw error
    return data
  }

  static async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  static async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  }

  static onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(session?.user || null)
    })
  }
}
```

### Real-time Integration

```typescript
// hooks/useRealtimeOrders.ts
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Order } from '@/lib/types'

export function useRealtimeOrders(restaurantId: string) {
  const [orders, setOrders] = useState<Order[]>([])
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Initial fetch
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (!error && data) {
        setOrders(data)
      }
    }

    fetchOrders()

    // Set up real-time subscription
    const channel = supabase
      .channel(`orders:restaurant_id=eq.${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `restaurant_id=eq.${restaurantId}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setOrders(prev => [payload.new as Order, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(order => 
              order.id === payload.new.id ? payload.new as Order : order
            ))
          } else if (payload.eventType === 'DELETE') {
            setOrders(prev => prev.filter(order => order.id !== payload.old.id))
          }
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [restaurantId])

  return { orders, isConnected }
}
```

### File Upload Integration

```typescript
// lib/services/imageService.ts
import { supabase } from '@/lib/supabase/client'

export class ImageService {
  static async uploadImage(file: File, bucket: string = 'menu-images'): Promise<string> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${bucket}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) throw uploadError

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath)

    return data.publicUrl
  }

  static async deleteImage(url: string, bucket: string = 'menu-images'): Promise<void> {
    const path = url.split('/').pop()
    if (!path) return

    const { error } = await supabase.storage
      .from(bucket)
      .remove([`${bucket}/${path}`])

    if (error) throw error
  }

  static async getImageUrl(path: string, bucket: string = 'menu-images'): string {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)

    return data.publicUrl
  }
}
```

## Error Handling

### Error Boundary Implementation

```typescript
// components/ErrorBoundary.tsx
'use client'

import React from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    // Log to error reporting service
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <Alert className="max-w-md">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="mt-2">
              <div className="space-y-4">
                <p>Ett oväntat fel uppstod. Vänligen försök igen.</p>
                <Button 
                  onClick={() => window.location.reload()}
                  className="w-full"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Ladda om sidan
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      )
    }

    return this.props.children
  }
}
```

### API Error Handling

```typescript
// lib/utils/errorHandling.ts
import { PostgrestError } from '@supabase/supabase-js'

export class APIError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export function handleSupabaseError(error: PostgrestError): never {
  const userFriendlyMessages: Record<string, string> = {
    '23505': 'Detta objekt finns redan i systemet',
    '23503': 'Kan inte ta bort - objektet används av andra poster',
    '42501': 'Du har inte behörighet för denna åtgärd',
    'PGRST116': 'Ingen data hittades'
  }

  const message = userFriendlyMessages[error.code] || 
    'Ett databasfel uppstod. Vänligen försök igen.'

  throw new APIError(message, error.code, error.details)
}

export function withErrorHandling<T extends any[], R>(
  fn: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args)
    } catch (error) {
      if (error instanceof PostgrestError) {
        handleSupabaseError(error)
      }
      throw error
    }
  }
}
```

## Testing Strategy

### Database Testing

```typescript
// lib/test/supabaseTestClient.ts
import { createClient } from '@supabase/supabase-js'

export const createTestSupabaseClient = () => {
  return createClient(
    process.env.SUPABASE_TEST_URL!,
    process.env.SUPABASE_TEST_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

// Test utilities
export async function cleanupTestData(supabase: any, restaurantId: string) {
  await supabase.from('order_items').delete().eq('order_id', 'test-order')
  await supabase.from('orders').delete().eq('restaurant_id', restaurantId)
  await supabase.from('dishes').delete().eq('restaurant_id', restaurantId)
  await supabase.from('categories').delete().eq('restaurant_id', restaurantId)
}

export async function seedTestData(supabase: any, restaurantId: string) {
  // Insert test categories, dishes, etc.
  const { data: category } = await supabase
    .from('categories')
    .insert({ restaurant_id: restaurantId, name: 'Test Category' })
    .select()
    .single()

  return { category }
}
```

### Integration Tests

```typescript
// __tests__/integration/dishService.test.ts
import { DishService } from '@/lib/services/dishService'
import { createTestSupabaseClient, cleanupTestData, seedTestData } from '@/lib/test/supabaseTestClient'

describe('DishService Integration Tests', () => {
  const supabase = createTestSupabaseClient()
  const restaurantId = 'test-restaurant-id'

  beforeEach(async () => {
    await cleanupTestData(supabase, restaurantId)
    await seedTestData(supabase, restaurantId)
  })

  afterEach(async () => {
    await cleanupTestData(supabase, restaurantId)
  })

  it('should create and retrieve dishes', async () => {
    const dishData = {
      restaurant_id: restaurantId,
      category_id: 'test-category-id',
      name: 'Test Dish',
      base_price: 150.00,
      vat_code: '25%' as const,
      vat_rate: 0.25,
      stock_status: 'available' as const
    }

    const createdDish = await DishService.createDish(dishData)
    expect(createdDish.name).toBe('Test Dish')

    const dishes = await DishService.getDishes(restaurantId)
    expect(dishes).toHaveLength(1)
    expect(dishes[0].name).toBe('Test Dish')
  })
})
```

## Performance Considerations

### Database Optimization

```sql
-- Indexes for performance
CREATE INDEX idx_dishes_restaurant_category ON dishes(restaurant_id, category_id);
CREATE INDEX idx_dishes_active ON dishes(restaurant_id, is_active) WHERE is_active = true;
CREATE INDEX idx_orders_restaurant_status ON orders(restaurant_id, status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Partial indexes for common queries
CREATE INDEX idx_dishes_available ON dishes(restaurant_id) WHERE stock_status = 'available';
CREATE INDEX idx_orders_active ON orders(restaurant_id) WHERE status IN ('pending', 'preparing', 'ready');
```

### Caching Strategy

```typescript
// lib/cache/queryCache.ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error) => {
        if (error instanceof APIError && error.code === '42501') {
          return false // Don't retry permission errors
        }
        return failureCount < 3
      }
    }
  }
})

// Cache keys
export const cacheKeys = {
  dishes: (restaurantId: string) => ['dishes', restaurantId],
  categories: (restaurantId: string) => ['categories', restaurantId],
  orders: (restaurantId: string) => ['orders', restaurantId],
  openingHours: (restaurantId: string) => ['opening-hours', restaurantId]
}
```

## Security Considerations

### Input Validation

```typescript
// lib/validation/supabaseValidation.ts
import { z } from 'zod'

export const dishSchema = z.object({
  restaurant_id: z.string().uuid(),
  category_id: z.string().uuid().optional(),
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  base_price: z.number().positive().max(9999.99),
  vat_code: z.enum(['0%', '12%', '25%']),
  vat_rate: z.number().min(0).max(1),
  stock_status: z.enum(['available', 'unavailable']),
  show_choose_drink: z.boolean().default(false)
})

export const orderSchema = z.object({
  restaurant_id: z.string().uuid(),
  customer_name: z.string().min(1).max(255),
  customer_phone: z.string().regex(/^\+46\d{8,9}$/),
  customer_email: z.string().email().optional(),
  order_type: z.enum(['pickup', 'delivery']),
  items: z.array(z.object({
    dish_id: z.string().uuid(),
    quantity: z.number().int().positive().max(99),
    adjustments: z.number().default(0)
  })).min(1)
})
```

This design provides a comprehensive approach to integrating backend functionality while preserving the existing frontend architecture and ensuring a smooth transition from mock to real data operations.