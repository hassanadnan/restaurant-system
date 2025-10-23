-- Create user roles and restaurant association table
-- This migration sets up the user management system for authentication

-- Create restaurant_users table to associate users with restaurants and roles
CREATE TABLE IF NOT EXISTS restaurant_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'manager', 'staff', 'user')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure a user can only have one role per restaurant
    UNIQUE(user_id, restaurant_id)
);

-- Create indexes for performance
CREATE INDEX idx_restaurant_users_user_id ON restaurant_users(user_id);
CREATE INDEX idx_restaurant_users_restaurant_id ON restaurant_users(restaurant_id);
CREATE INDEX idx_restaurant_users_role ON restaurant_users(role);
CREATE INDEX idx_restaurant_users_active ON restaurant_users(restaurant_id, is_active) WHERE is_active = true;

-- Enable RLS on restaurant_users table
ALTER TABLE restaurant_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for restaurant_users table
CREATE POLICY "Users can view their own restaurant associations" ON restaurant_users
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Restaurant owners can manage all users in their restaurant" ON restaurant_users
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND role IN ('owner', 'admin')
            AND is_active = true
        )
    );

CREATE POLICY "Users can update their own profile" ON restaurant_users
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id AND role = OLD.role); -- Prevent role escalation

-- Create function to automatically create restaurant_user record for new users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- For now, we'll create a default restaurant association
    -- In production, this should be handled by the application logic
    INSERT INTO restaurant_users (user_id, restaurant_id, role)
    VALUES (
        NEW.id,
        (SELECT id FROM restaurants LIMIT 1), -- Get first restaurant (demo purposes)
        'admin' -- Default role for new users (change as needed)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create restaurant_user record
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Create function to get user role for a restaurant
CREATE OR REPLACE FUNCTION get_user_role(user_uuid UUID, restaurant_uuid UUID)
RETURNS TEXT AS $$
BEGIN
    RETURN (
        SELECT role 
        FROM restaurant_users 
        WHERE user_id = user_uuid 
        AND restaurant_id = restaurant_uuid 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_uuid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM restaurant_users 
        WHERE user_id = user_uuid 
        AND role IN ('owner', 'admin') 
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON restaurant_users TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_role(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin(UUID) TO authenticated;

-- Update existing RLS policies to use the new user role system
-- Update restaurants table policies
DROP POLICY IF EXISTS "Users can access their restaurant data" ON restaurants;
CREATE POLICY "Users can access their restaurant data" ON restaurants
    FOR ALL USING (
        id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Update categories table policies  
DROP POLICY IF EXISTS "Users can access categories for their restaurant" ON categories;
CREATE POLICY "Users can access categories for their restaurant" ON categories
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Update dishes table policies
DROP POLICY IF EXISTS "Users can access dishes for their restaurant" ON dishes;
CREATE POLICY "Users can access dishes for their restaurant" ON dishes
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Update orders table policies
DROP POLICY IF EXISTS "Users can access orders for their restaurant" ON orders;
CREATE POLICY "Users can access orders for their restaurant" ON orders
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Update order_items table policies
DROP POLICY IF EXISTS "Users can access order items for their restaurant" ON order_items;
CREATE POLICY "Users can access order items for their restaurant" ON order_items
    FOR ALL USING (
        order_id IN (
            SELECT o.id 
            FROM orders o
            JOIN restaurant_users ru ON o.restaurant_id = ru.restaurant_id
            WHERE ru.user_id = auth.uid() 
            AND ru.is_active = true
        )
    );

-- Update opening_hours table policies
DROP POLICY IF EXISTS "Users can access opening hours for their restaurant" ON opening_hours;
CREATE POLICY "Users can access opening hours for their restaurant" ON opening_hours
    FOR ALL USING (
        restaurant_id IN (
            SELECT restaurant_id 
            FROM restaurant_users 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
    );

-- Add updated_at trigger for restaurant_users
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_restaurant_users_updated_at
    BEFORE UPDATE ON restaurant_users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert a default admin user for testing (optional)
-- This should be removed in production and handled through proper user registration
DO $$
BEGIN
    -- Only insert if no users exist yet
    IF NOT EXISTS (SELECT 1 FROM restaurant_users LIMIT 1) THEN
        -- This is just for development - in production, users should be created through Supabase Auth
        INSERT INTO restaurant_users (user_id, restaurant_id, role)
        SELECT 
            '00000000-0000-0000-0000-000000000000'::UUID, -- Placeholder UUID
            r.id,
            'admin'
        FROM restaurants r
        LIMIT 1;
    END IF;
END $$;