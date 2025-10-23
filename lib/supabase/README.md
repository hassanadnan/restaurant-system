# Supabase Configuration

This directory contains the Supabase client configuration and utilities for the restaurant management system.

## Files

- `client.ts` - Main Supabase client configuration
- `database.types.ts` - TypeScript types for database schema
- `connection-test.ts` - Connection testing utilities
- `index.ts` - Main exports for the module

## Environment Variables

The following environment variables are required:

### Required (Public)
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key

### Required for Server-Side Operations
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for admin operations

### Optional (for external services)
- `MAILTRAP_API_TOKEN` - Mailtrap API token for email notifications
- `MAILTRAP_INBOX_ID` - Mailtrap inbox ID

## Setup Instructions

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy the project URL and anon key

2. **Configure Environment Variables**
   - Update `.env.local` with your Supabase credentials
   - For production, set these in your deployment environment

3. **Test Connection**
   ```bash
   npm run test:supabase
   ```

4. **Get Service Role Key** (when needed for admin operations)
   - Go to Supabase Dashboard > Settings > API
   - Copy the `service_role` key
   - Add it to your environment variables

## Usage

### Basic Client Usage
```typescript
import { supabase } from '@/lib/supabase'

// Query data
const { data, error } = await supabase
  .from('restaurants')
  .select('*')
```

### Server-Side Usage
```typescript
import { createServerSupabaseClient } from '@/lib/supabase'

// In API routes or server components
const supabase = createServerSupabaseClient()
const { data, error } = await supabase
  .from('restaurants')
  .select('*')
```

### Connection Testing
```typescript
import { runAllConnectionTests } from '@/lib/supabase'

const results = await runAllConnectionTests()
```

## Next Steps

After setting up the Supabase client:

1. Create database schema (Task 2)
2. Set up Row Level Security policies (Task 3)
3. Configure authentication (Task 5)
4. Set up storage buckets (Task 13)

## Troubleshooting

### Common Issues

1. **"Could not find the table" error**
   - This is expected before database schema is created
   - Proceed to Task 2 to create the tables

2. **"Auth session missing" error**
   - This is normal when no user is logged in
   - Auth will be configured in Task 5

3. **Environment variable errors**
   - Check that all required variables are set in `.env.local`
   - Ensure no trailing spaces or quotes in the values

### Testing Connection

Use the built-in connection test:
```bash
npm run test:supabase
```

Or test via API endpoint:
```bash
curl http://localhost:3000/api/test-connection
```