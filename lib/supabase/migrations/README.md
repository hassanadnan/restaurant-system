# Database Migrations and Optimization

This directory contains database migrations and optimization scripts for the restaurant management system.

## Migration Files

### 003_implement_rls_policies.sql
- Implements Row Level Security (RLS) policies for multi-tenant data isolation
- Creates user roles and permissions system
- Sets up helper functions for access control
- Adds basic performance indexes for RLS queries

### 004_database_indexes_and_optimization.sql
- Creates comprehensive performance indexes for all tables
- Implements database constraints and validation rules
- Sets up automatic updated_at triggers
- Adds performance monitoring functions
- Creates migration tracking system

## Scripts

### apply-migration.js
Node.js script to apply database migrations in the correct order.

```bash
# Apply all pending migrations
node lib/supabase/migrations/apply-migration.js

# Check migration status
node lib/supabase/migrations/apply-migration.js status
```

## Validation Scripts

### validate-database-optimization.js
Located in `scripts/validate-database-optimization.js` - validates that all optimizations are properly applied.

```bash
node scripts/validate-database-optimization.js
```

### test-database-performance.js
Located in `scripts/test-database-performance.js` - tests query performance and index usage.

```bash
node scripts/test-database-performance.js
```

## Database Indexes

### Primary Indexes
- **Dishes**: restaurant_id + category_id, restaurant_id + is_active, sort_index, number
- **Orders**: restaurant_id + status, restaurant_id + created_at, order_number, customer_phone
- **Order Items**: order_id, dish_id, order_id + dish_id
- **Categories**: restaurant_id + sort_order, restaurant_id + is_active
- **Opening Hours**: restaurant_id + day_of_week + service_type
- **Restaurants**: is_active, email

### Partial Indexes (Filtered)
- **Available Dishes**: `WHERE stock_status = 'available'`
- **Active Dishes**: `WHERE is_active = true AND stock_status = 'available'`
- **Active Orders**: `WHERE status IN ('pending', 'preparing', 'ready')`
- **Pending Orders**: `WHERE status = 'pending'`
- **Active Categories**: `WHERE is_active = true`
- **Scheduled Orders**: `WHERE scheduled_at IS NOT NULL`

## Database Constraints

### Check Constraints
- **Dishes**: Positive prices, valid VAT rates, non-negative sort index
- **Orders**: Positive amounts, correct total calculation
- **Order Items**: Positive quantities and prices, correct line total calculation
- **Categories**: Non-negative sort order
- **Opening Hours**: Valid day of week (0-6), consistent time settings

### Unique Constraints
- **Dishes**: Unique number per restaurant
- **Orders**: Unique order number per restaurant
- **Opening Hours**: Unique day/service type per restaurant

## Performance Functions

### get_restaurant_stats(restaurant_id)
Returns JSON with restaurant statistics:
- Total dishes, available dishes, categories
- Orders today, pending orders, revenue today

```sql
SELECT get_restaurant_stats('restaurant-uuid-here');
```

### get_popular_dishes(restaurant_id, days_back)
Returns popular dishes analytics for specified time period:
- Dish ID, name, total quantity sold
- Total revenue, order count

```sql
SELECT * FROM get_popular_dishes('restaurant-uuid-here', 30);
```

## Triggers

### Automatic updated_at Triggers
All tables with `updated_at` columns have triggers that automatically update the timestamp on row modifications:
- restaurants
- categories  
- dishes
- orders
- opening_hours

## Migration System

### Schema Migrations Table
Tracks applied migrations to prevent duplicate execution:

```sql
CREATE TABLE schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    description TEXT
);
```

### Migration Naming Convention
Migrations follow the pattern: `{version}_{description}.sql`
- `003_implement_rls_policies.sql`
- `004_database_indexes_and_optimization.sql`

## Performance Monitoring

### Slow Queries View
Monitor slow queries for optimization opportunities:

```sql
SELECT * FROM slow_queries LIMIT 10;
```

### Table Sizes View
Monitor table growth and statistics:

```sql
SELECT * FROM table_sizes;
```

## Usage Examples

### Apply All Migrations
```bash
# Install dependencies
npm install @supabase/supabase-js dotenv

# Apply migrations
node lib/supabase/migrations/apply-migration.js
```

### Validate Optimizations
```bash
# Check that all indexes and constraints exist
node scripts/validate-database-optimization.js

# Test query performance
node scripts/test-database-performance.js
```

### Monitor Performance
```sql
-- Check index usage
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats 
WHERE schemaname = 'public' 
ORDER BY n_distinct DESC;

-- Check slow queries (requires pg_stat_statements extension)
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

## Environment Variables Required

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Best Practices

1. **Always backup** before applying migrations in production
2. **Test migrations** in development environment first
3. **Monitor performance** after applying optimizations
4. **Use partial indexes** for frequently filtered queries
5. **Keep constraints simple** but comprehensive
6. **Regular ANALYZE** to update query planner statistics

## Troubleshooting

### Migration Fails
1. Check database connection and permissions
2. Verify environment variables are set
3. Check for conflicting constraints or indexes
4. Review migration logs for specific errors

### Poor Query Performance
1. Run `EXPLAIN ANALYZE` on slow queries
2. Check if appropriate indexes are being used
3. Update table statistics with `ANALYZE`
4. Consider adding missing indexes for new query patterns

### Constraint Violations
1. Check existing data for constraint violations
2. Clean up invalid data before applying constraints
3. Use `NOT VALID` constraints for large tables, then validate separately