-- Migration: Implement Row Level Security (RLS) policies
-- This migration sets up comprehensive RLS policies for multi-tenant restaurant data isolation

-- First, create a user roles and permissions system
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'manager', 'staff')),
    permissions JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, restaurant_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_restaurant_id ON user_roles(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_active ON user_roles(user_id, restaurant_id) WHERE is_active = true;

-- Enable RLS on all tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE opening_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user has access to restaurant
CREATE OR REPLACE FUNCTION user_has_restaurant_access(target_restaurant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = auth.uid() 
        AND restaurant_id = target_restaurant_id 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get user's restaurant IDs
CREATE OR REPLACE FUNCTION get_user_restaurant_ids()
RETURNS UUID[] AS $$
BEGIN
    RETURN ARRAY(
        SELECT restaurant_id FROM user_roles 
        WHERE user_id = auth.uid() 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check user role
CREATE OR REPLACE FUNCTION user_has_role(target_restaurant_id UUID, required_role TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_id = auth.uid() 
        AND restaurant_id = target_restaurant_id 
        AND role = required_role
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user has minimum role level
CREATE OR REPLACE FUNCTION user_has_min_role(target_restaurant_id UUID, min_role TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    role_hierarchy JSONB := '{
        "staff": 1,
        "manager": 2, 
        "admin": 3,
        "owner": 4
    }';
    user_role_level INTEGER;
    min_role_level INTEGER;
BEGIN
    SELECT (role_hierarchy ->> ur.role)::INTEGER INTO user_role_level
    FROM user_roles ur
    WHERE ur.user_id = auth.uid() 
    AND ur.restaurant_id = target_restaurant_id 
    AND ur.is_active = true;
    
    SELECT (role_hierarchy ->> min_role)::INTEGER INTO min_role_level;
    
    RETURN COALESCE(user_role_level, 0) >= COALESCE(min_role_level, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies for restaurants table
DROP POLICY IF EXISTS "Users can view restaurants they have access to" ON restaurants;
CREATE POLICY "Users can view restaurants they have access to" ON restaurants
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        user_has_restaurant_access(id)
    );

DROP POLICY IF EXISTS "Owners can update their restaurants" ON restaurants;
CREATE POLICY "Owners can update their restaurants" ON restaurants
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(id, 'owner')
    );

DROP POLICY IF EXISTS "Owners can insert restaurants" ON restaurants;
CREATE POLICY "Owners can insert restaurants" ON restaurants
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL
    );

-- RLS Policies for user_roles table
DROP POLICY IF EXISTS "Users can view their own roles" ON user_roles;
CREATE POLICY "Users can view their own roles" ON user_roles
    FOR SELECT USING (
        auth.uid() = user_id OR
        (auth.uid() IS NOT NULL AND user_has_min_role(restaurant_id, 'admin'))
    );

DROP POLICY IF EXISTS "Admins can manage user roles" ON user_roles;
CREATE POLICY "Admins can manage user roles" ON user_roles
    FOR ALL USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(restaurant_id, 'admin')
    );

DROP POLICY IF EXISTS "Users can insert their own roles" ON user_roles;
CREATE POLICY "Users can insert their own roles" ON user_roles
    FOR INSERT WITH CHECK (
        auth.uid() = user_id OR
        (auth.uid() IS NOT NULL AND user_has_min_role(restaurant_id, 'admin'))
    );

-- RLS Policies for categories table
DROP POLICY IF EXISTS "Users can view categories for their restaurants" ON categories;
CREATE POLICY "Users can view categories for their restaurants" ON categories
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        user_has_restaurant_access(restaurant_id)
    );

DROP POLICY IF EXISTS "Managers can manage categories" ON categories;
CREATE POLICY "Managers can manage categories" ON categories
    FOR ALL USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(restaurant_id, 'manager')
    );

-- RLS Policies for dishes table
DROP POLICY IF EXISTS "Users can view dishes for their restaurants" ON dishes;
CREATE POLICY "Users can view dishes for their restaurants" ON dishes
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        user_has_restaurant_access(restaurant_id)
    );

DROP POLICY IF EXISTS "Staff can manage dishes" ON dishes;
CREATE POLICY "Staff can manage dishes" ON dishes
    FOR ALL USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(restaurant_id, 'staff')
    );

-- RLS Policies for orders table
DROP POLICY IF EXISTS "Users can view orders for their restaurants" ON orders;
CREATE POLICY "Users can view orders for their restaurants" ON orders
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        user_has_restaurant_access(restaurant_id)
    );

DROP POLICY IF EXISTS "Staff can manage orders" ON orders;
CREATE POLICY "Staff can manage orders" ON orders
    FOR ALL USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(restaurant_id, 'staff')
    );

-- Special policy for customers to insert orders (public access for order creation)
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
CREATE POLICY "Anyone can create orders" ON orders
    FOR INSERT WITH CHECK (true);

-- RLS Policies for order_items table
DROP POLICY IF EXISTS "Users can view order items through orders" ON order_items;
CREATE POLICY "Users can view order items through orders" ON order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM orders o 
            WHERE o.id = order_id 
            AND (
                auth.uid() IS NULL OR -- Allow public read for order confirmation
                user_has_restaurant_access(o.restaurant_id)
            )
        )
    );

DROP POLICY IF EXISTS "Users can manage order items through orders" ON order_items;
CREATE POLICY "Users can manage order items through orders" ON order_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM orders o 
            WHERE o.id = order_id 
            AND (
                auth.uid() IS NULL OR -- Allow public insert for order creation
                user_has_restaurant_access(o.restaurant_id)
            )
        )
    );

-- RLS Policies for opening_hours table
DROP POLICY IF EXISTS "Anyone can view opening hours" ON opening_hours;
CREATE POLICY "Anyone can view opening hours" ON opening_hours
    FOR SELECT USING (true); -- Public read access for customers

DROP POLICY IF EXISTS "Managers can manage opening hours" ON opening_hours;
CREATE POLICY "Managers can manage opening hours" ON opening_hours
    FOR ALL USING (
        auth.uid() IS NOT NULL AND 
        user_has_min_role(restaurant_id, 'manager')
    );

-- Create a function to setup initial restaurant owner
CREATE OR REPLACE FUNCTION setup_restaurant_owner(restaurant_id UUID, owner_user_id UUID)
RETURNS VOID AS $$
BEGIN
    INSERT INTO user_roles (user_id, restaurant_id, role, is_active)
    VALUES (owner_user_id, restaurant_id, 'owner', true)
    ON CONFLICT (user_id, restaurant_id) 
    DO UPDATE SET role = 'owner', is_active = true, updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to add user to restaurant
CREATE OR REPLACE FUNCTION add_user_to_restaurant(
    target_user_id UUID, 
    target_restaurant_id UUID, 
    user_role TEXT DEFAULT 'staff'
)
RETURNS VOID AS $$
BEGIN
    -- Check if the current user has permission to add users
    IF NOT user_has_min_role(target_restaurant_id, 'admin') THEN
        RAISE EXCEPTION 'Insufficient permissions to add users to restaurant';
    END IF;
    
    INSERT INTO user_roles (user_id, restaurant_id, role, is_active)
    VALUES (target_user_id, target_restaurant_id, user_role, true)
    ON CONFLICT (user_id, restaurant_id) 
    DO UPDATE SET role = user_role, is_active = true, updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to remove user from restaurant
CREATE OR REPLACE FUNCTION remove_user_from_restaurant(
    target_user_id UUID, 
    target_restaurant_id UUID
)
RETURNS VOID AS $$
BEGIN
    -- Check if the current user has permission to remove users
    IF NOT user_has_min_role(target_restaurant_id, 'admin') THEN
        RAISE EXCEPTION 'Insufficient permissions to remove users from restaurant';
    END IF;
    
    -- Prevent removing the last owner
    IF (SELECT role FROM user_roles WHERE user_id = target_user_id AND restaurant_id = target_restaurant_id) = 'owner' THEN
        IF (SELECT COUNT(*) FROM user_roles WHERE restaurant_id = target_restaurant_id AND role = 'owner' AND is_active = true) <= 1 THEN
            RAISE EXCEPTION 'Cannot remove the last owner from restaurant';
        END IF;
    END IF;
    
    UPDATE user_roles 
    SET is_active = false, updated_at = NOW()
    WHERE user_id = target_user_id AND restaurant_id = target_restaurant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to user_roles
DROP TRIGGER IF EXISTS update_user_roles_updated_at ON user_roles;
CREATE TRIGGER update_user_roles_updated_at
    BEFORE UPDATE ON user_roles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON opening_hours TO anon; -- Allow public access to opening hours
GRANT INSERT ON orders, order_items TO anon; -- Allow public order creation
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Create indexes for RLS performance
CREATE INDEX IF NOT EXISTS idx_user_roles_lookup ON user_roles(user_id, restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_active ON categories(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_dishes_restaurant_active ON dishes(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant_status ON orders(restaurant_id, status);

COMMENT ON TABLE user_roles IS 'Manages user access and roles for restaurants with multi-tenant isolation';
COMMENT ON FUNCTION user_has_restaurant_access(UUID) IS 'Checks if the current user has access to a specific restaurant';
COMMENT ON FUNCTION get_user_restaurant_ids() IS 'Returns array of restaurant IDs the current user has access to';
COMMENT ON FUNCTION user_has_min_role(UUID, TEXT) IS 'Checks if user has minimum required role level for a restaurant';