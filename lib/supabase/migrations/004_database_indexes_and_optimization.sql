-- Migration: Database Indexes and Performance Optimization
-- This migration creates comprehensive indexes, constraints, and performance optimizations
-- for the restaurant management system

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================

-- Primary indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_dishes_restaurant_category ON dishes(restaurant_id, category_id);
CREATE INDEX IF NOT EXISTS idx_dishes_restaurant_active ON dishes(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_dishes_sort_index ON dishes(restaurant_id, sort_index);
CREATE INDEX IF NOT EXISTS idx_dishes_number ON dishes(restaurant_id, number);

-- Partial indexes for filtered queries (better performance for common WHERE clauses)
CREATE INDEX IF NOT EXISTS idx_dishes_available ON dishes(restaurant_id) WHERE stock_status = 'available';
CREATE INDEX IF NOT EXISTS idx_dishes_active_available ON dishes(restaurant_id, category_id) WHERE is_active = true AND stock_status = 'available';

-- Orders table indexes for common queries
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status ON orders(restaurant_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_created ON orders(restaurant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(restaurant_id, order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(restaurant_id, customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_scheduled_at ON orders(restaurant_id, scheduled_at) WHERE scheduled_at IS NOT NULL;

-- Partial indexes for active orders (most common admin queries)
CREATE INDEX IF NOT EXISTS idx_orders_active ON orders(restaurant_id, created_at DESC) WHERE status IN ('pending', 'preparing', 'ready');
CREATE INDEX IF NOT EXISTS idx_orders_pending ON orders(restaurant_id, created_at DESC) WHERE status = 'pending';

-- Order items indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_dish_id ON order_items(dish_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_dish ON order_items(order_id, dish_id);

-- Categories indexes
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_sort ON categories(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_active ON categories(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_categories_active_sort ON categories(restaurant_id, sort_order) WHERE is_active = true;

-- Opening hours indexes
CREATE INDEX IF NOT EXISTS idx_opening_hours_restaurant_day ON opening_hours(restaurant_id, day_of_week, service_type);
CREATE INDEX IF NOT EXISTS idx_opening_hours_service_type ON opening_hours(restaurant_id, service_type);

-- Restaurants indexes
CREATE INDEX IF NOT EXISTS idx_restaurants_active ON restaurants(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_restaurants_email ON restaurants(email);

-- ============================================================================
-- DATABASE CONSTRAINTS AND VALIDATION
-- ============================================================================

-- Add check constraints for data validation
ALTER TABLE dishes 
ADD CONSTRAINT IF NOT EXISTS chk_dishes_base_price_positive 
CHECK (base_price > 0);

ALTER TABLE dishes 
ADD CONSTRAINT IF NOT EXISTS chk_dishes_vat_rate_valid 
CHECK (vat_rate >= 0 AND vat_rate <= 1);

ALTER TABLE dishes 
ADD CONSTRAINT IF NOT EXISTS chk_dishes_sort_index_non_negative 
CHECK (sort_index >= 0);

ALTER TABLE orders 
ADD CONSTRAINT IF NOT EXISTS chk_orders_amounts_positive 
CHECK (subtotal >= 0 AND tax_amount >= 0 AND total_amount >= 0 AND discount_amount >= 0);

ALTER TABLE orders 
ADD CONSTRAINT IF NOT EXISTS chk_orders_total_calculation 
CHECK (total_amount = subtotal + tax_amount - discount_amount);

ALTER TABLE order_items 
ADD CONSTRAINT IF NOT EXISTS chk_order_items_quantity_positive 
CHECK (quantity > 0);

ALTER TABLE order_items 
ADD CONSTRAINT IF NOT EXISTS chk_order_items_base_price_positive 
CHECK (base_price >= 0);

ALTER TABLE order_items 
ADD CONSTRAINT IF NOT EXISTS chk_order_items_line_total_calculation 
CHECK (line_total = (base_price + adjustments) * quantity);

ALTER TABLE categories 
ADD CONSTRAINT IF NOT EXISTS chk_categories_sort_order_non_negative 
CHECK (sort_order >= 0);

ALTER TABLE opening_hours 
ADD CONSTRAINT IF NOT EXISTS chk_opening_hours_day_valid 
CHECK (day_of_week >= 0 AND day_of_week <= 6);

ALTER TABLE opening_hours 
ADD CONSTRAINT IF NOT EXISTS chk_opening_hours_times_valid 
CHECK (
    (is_closed = true) OR 
    (is_closed = false AND open_time IS NOT NULL AND close_time IS NOT NULL)
);

-- ============================================================================
-- UNIQUE CONSTRAINTS
-- ============================================================================

-- Ensure unique dish numbers per restaurant
ALTER TABLE dishes 
ADD CONSTRAINT IF NOT EXISTS uq_dishes_restaurant_number 
UNIQUE (restaurant_id, number);

-- Ensure unique order numbers per restaurant
ALTER TABLE orders 
ADD CONSTRAINT IF NOT EXISTS uq_orders_restaurant_number 
UNIQUE (restaurant_id, order_number);

-- Ensure unique opening hours per restaurant, day, and service type
ALTER TABLE opening_hours 
ADD CONSTRAINT IF NOT EXISTS uq_opening_hours_restaurant_day_service 
UNIQUE (restaurant_id, day_of_week, service_type);

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================

-- Create or replace the updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to all tables that have updated_at column
DROP TRIGGER IF EXISTS update_restaurants_updated_at ON restaurants;
CREATE TRIGGER update_restaurants_updated_at
    BEFORE UPDATE ON restaurants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_dishes_updated_at ON dishes;
CREATE TRIGGER update_dishes_updated_at
    BEFORE UPDATE ON dishes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_opening_hours_updated_at ON opening_hours;
CREATE TRIGGER update_opening_hours_updated_at
    BEFORE UPDATE ON opening_hours
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- MIGRATION SYSTEM SETUP
-- ============================================================================

-- Create migrations tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT
);

-- Insert this migration record
INSERT INTO schema_migrations (version, description) 
VALUES ('004', 'Database indexes and performance optimization')
ON CONFLICT (version) DO UPDATE SET 
    applied_at = NOW(),
    description = EXCLUDED.description;

-- ============================================================================
-- ANALYZE TABLES FOR QUERY PLANNER
-- ============================================================================

-- Update table statistics for better query planning
ANALYZE restaurants;
ANALYZE categories;
ANALYZE dishes;
ANALYZE orders;
ANALYZE order_items;
ANALYZE opening_hours;

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON INDEX idx_dishes_restaurant_category IS 'Optimizes queries filtering dishes by restaurant and category';
COMMENT ON INDEX idx_dishes_available IS 'Partial index for available dishes only - improves customer-facing queries';
COMMENT ON INDEX idx_orders_active IS 'Partial index for active orders - optimizes admin dashboard queries';
COMMENT ON INDEX idx_orders_restaurant_created IS 'Optimizes order listing with newest first';

COMMENT ON CONSTRAINT chk_orders_total_calculation ON orders IS 'Ensures order total is calculated correctly: total = subtotal + tax - discount';
COMMENT ON CONSTRAINT chk_order_items_line_total_calculation ON order_items IS 'Ensures line total is calculated correctly: (base_price + adjustments) * quantity';
