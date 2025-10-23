-- Migration: Create ingredient management tables
-- Description: Creates tables for ingredients, ingredient categories, and dish-ingredient relationships

-- Create ingredient categories table
CREATE TABLE ingredient_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ingredients table
CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id UUID REFERENCES ingredient_categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    vat_code TEXT NOT NULL CHECK (vat_code IN ('0%', '12%', '25%')) DEFAULT '25%',
    vat_rate DECIMAL(5,4) NOT NULL DEFAULT 0.25,
    price_adjustments JSONB DEFAULT '{"dineIn": 0, "takeAway": 0}',
    flags JSONB DEFAULT '{"deliveryAvailable": true, "pickupAvailable": true, "upsellItem": false, "isStandardIngredient": false}',
    stock_status TEXT NOT NULL CHECK (stock_status IN ('available', 'unavailable')) DEFAULT 'available',
    image_id TEXT,
    usage_count INTEGER DEFAULT 0,
    sort_index INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create dish-ingredient relationships table
CREATE TABLE dish_ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dish_id UUID REFERENCES dishes(id) ON DELETE CASCADE,
    ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
    quantity DECIMAL(10,3) DEFAULT 1,
    is_required BOOLEAN DEFAULT false,
    is_default BOOLEAN DEFAULT false,
    additional_price DECIMAL(10,2) DEFAULT 0,
    restrictions JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(dish_id, ingredient_id)
);

-- Create indexes for performance
CREATE INDEX idx_ingredient_categories_restaurant ON ingredient_categories(restaurant_id);
CREATE INDEX idx_ingredient_categories_active ON ingredient_categories(restaurant_id, is_active) WHERE is_active = true;
CREATE INDEX idx_ingredient_categories_sort ON ingredient_categories(restaurant_id, sort_order);

CREATE INDEX idx_ingredients_restaurant ON ingredients(restaurant_id);
CREATE INDEX idx_ingredients_category ON ingredients(restaurant_id, category_id);
CREATE INDEX idx_ingredients_active ON ingredients(restaurant_id, is_active) WHERE is_active = true;
CREATE INDEX idx_ingredients_available ON ingredients(restaurant_id, stock_status) WHERE stock_status = 'available';
CREATE INDEX idx_ingredients_usage ON ingredients(restaurant_id, usage_count DESC);
CREATE INDEX idx_ingredients_sort ON ingredients(restaurant_id, sort_index);

CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients(dish_id);
CREATE INDEX idx_dish_ingredients_ingredient ON dish_ingredients(ingredient_id);
CREATE INDEX idx_dish_ingredients_required ON dish_ingredients(dish_id, is_required) WHERE is_required = true;
CREATE INDEX idx_dish_ingredients_default ON dish_ingredients(dish_id, is_default) WHERE is_default = true;

-- Enable Row Level Security
ALTER TABLE ingredient_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE dish_ingredients ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for ingredient categories
CREATE POLICY "Users can access ingredient categories for their restaurant" ON ingredient_categories
    FOR ALL USING (restaurant_id IN (
        SELECT restaurant_id FROM restaurant_users WHERE user_id = auth.uid()
    ));

-- Create RLS policies for ingredients
CREATE POLICY "Users can access ingredients for their restaurant" ON ingredients
    FOR ALL USING (restaurant_id IN (
        SELECT restaurant_id FROM restaurant_users WHERE user_id = auth.uid()
    ));

-- Create RLS policies for dish ingredients
CREATE POLICY "Users can access dish ingredients for their restaurant" ON dish_ingredients
    FOR ALL USING (dish_id IN (
        SELECT id FROM dishes WHERE restaurant_id IN (
            SELECT restaurant_id FROM restaurant_users WHERE user_id = auth.uid()
        )
    ));

-- Create function to update ingredient usage count
CREATE OR REPLACE FUNCTION update_ingredient_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    -- Update usage count for ingredients in dish_ingredients table
    UPDATE ingredients 
    SET usage_count = (
        SELECT COUNT(DISTINCT di.dish_id)
        FROM dish_ingredients di
        WHERE di.ingredient_id = ingredients.id
    ),
    updated_at = NOW()
    WHERE id IN (
        SELECT DISTINCT ingredient_id 
        FROM dish_ingredients 
        WHERE dish_id = COALESCE(NEW.dish_id, OLD.dish_id)
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update usage counts
CREATE TRIGGER trigger_update_ingredient_usage_on_insert
    AFTER INSERT ON dish_ingredients
    FOR EACH ROW
    EXECUTE FUNCTION update_ingredient_usage_count();

CREATE TRIGGER trigger_update_ingredient_usage_on_delete
    AFTER DELETE ON dish_ingredients
    FOR EACH ROW
    EXECUTE FUNCTION update_ingredient_usage_count();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at timestamps
CREATE TRIGGER trigger_ingredient_categories_updated_at
    BEFORE UPDATE ON ingredient_categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_ingredients_updated_at
    BEFORE UPDATE ON ingredients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_dish_ingredients_updated_at
    BEFORE UPDATE ON dish_ingredients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default ingredient categories for Swedish restaurants
INSERT INTO ingredient_categories (restaurant_id, name, description, sort_order) 
SELECT 
    r.id,
    category_data.name,
    category_data.description,
    category_data.sort_order
FROM restaurants r
CROSS JOIN (
    VALUES 
        ('Proteiner & Ost', 'Kött, fisk, ägg och ostprodukter', 1),
        ('Grönsaker', 'Färska grönsaker och rotfrukter', 2),
        ('Såser & Dressingar', 'Såser, dressingar och kryddor', 3),
        ('Tillbehör', 'Bröd, ris, pasta och andra tillbehör', 4),
        ('Drycker', 'Läsk, juice och andra drycker', 5)
) AS category_data(name, description, sort_order)
WHERE r.is_active = true;

COMMENT ON TABLE ingredient_categories IS 'Categories for organizing ingredients in the menu system';
COMMENT ON TABLE ingredients IS 'Individual ingredients that can be added to dishes';
COMMENT ON TABLE dish_ingredients IS 'Many-to-many relationship between dishes and ingredients';