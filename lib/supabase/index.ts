// Main Supabase client exports
export { supabase, createServerSupabaseClient } from './client'
export type { Database } from './database.types'

// Connection testing utilities
export { 
  testSupabaseConnection, 
  testSupabaseAuth, 
  testSupabaseStorage, 
  runAllConnectionTests 
} from './connection-test'