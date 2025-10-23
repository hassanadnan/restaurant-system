#!/usr/bin/env node

/**
 * Database Migration Application Script
 * 
 * This script applies database migrations to Supabase in the correct order.
 * It tracks which migrations have been applied and ensures they run only once.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

/**
 * Get list of migration files in order
 */
function getMigrationFiles() {
  const migrationsDir = path.join(__dirname);
  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql') && file.match(/^\d+_/))
    .sort();
  
  return files.map(file => ({
    version: file.split('_')[0],
    filename: file,
    path: path.join(migrationsDir, file),
    description: file.split('_').slice(1).join('_').replace('.sql', '').replace(/_/g, ' ')
  }));
}

/**
 * Check which migrations have been applied
 */
async function getAppliedMigrations() {
  try {
    const { data, error } = await supabase
      .from('schema_migrations')
      .select('version, applied_at, description');
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = table not found
      throw error;
    }
    
    return data || [];
  } catch (error) {
    // If table doesn't exist, no migrations have been applied
    if (error.message?.includes('relation "schema_migrations" does not exist')) {
      return [];
    }
    throw error;
  }
}

/**
 * Apply a single migration
 */
async function applyMigration(migration) {
  console.log(`📦 Applying migration ${migration.version}: ${migration.description}`);
  
  try {
    const sql = fs.readFileSync(migration.path, 'utf8');
    
    // Execute the migration SQL
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      // If exec_sql function doesn't exist, try direct execution
      if (error.message?.includes('function exec_sql')) {
        // Split SQL into individual statements and execute them
        const statements = sql
          .split(';')
          .map(stmt => stmt.trim())
          .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
        
        for (const statement of statements) {
          if (statement.trim()) {
            const { error: stmtError } = await supabase.rpc('exec', { sql: statement });
            if (stmtError) {
              throw stmtError;
            }
          }
        }
      } else {
        throw error;
      }
    }
    
    console.log(`✅ Migration ${migration.version} applied successfully`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to apply migration ${migration.version}:`, error.message);
    return false;
  }
}

/**
 * Main migration function
 */
async function runMigrations() {
  console.log('🚀 Starting database migrations...\n');
  
  try {
    // Get all migration files
    const migrations = getMigrationFiles();
    console.log(`📋 Found ${migrations.length} migration files`);
    
    // Get applied migrations
    const appliedMigrations = await getAppliedMigrations();
    const appliedVersions = new Set(appliedMigrations.map(m => m.version));
    
    console.log(`📊 ${appliedMigrations.length} migrations already applied\n`);
    
    // Filter out already applied migrations
    const pendingMigrations = migrations.filter(m => !appliedVersions.has(m.version));
    
    if (pendingMigrations.length === 0) {
      console.log('✨ All migrations are up to date!');
      return;
    }
    
    console.log(`📦 ${pendingMigrations.length} migrations to apply:\n`);
    
    // Apply each pending migration
    let successCount = 0;
    for (const migration of pendingMigrations) {
      const success = await applyMigration(migration);
      if (success) {
        successCount++;
      } else {
        console.error(`❌ Migration ${migration.version} failed. Stopping here.`);
        break;
      }
    }
    
    console.log(`\n🎉 Applied ${successCount}/${pendingMigrations.length} migrations successfully`);
    
    if (successCount === pendingMigrations.length) {
      console.log('✨ All migrations completed successfully!');
    }
    
  } catch (error) {
    console.error('❌ Migration process failed:', error.message);
    process.exit(1);
  }
}

/**
 * Show migration status
 */
async function showStatus() {
  try {
    const migrations = getMigrationFiles();
    const appliedMigrations = await getAppliedMigrations();
    const appliedVersions = new Set(appliedMigrations.map(m => m.version));
    
    console.log('📊 Migration Status:\n');
    console.log('Version | Status    | Description');
    console.log('--------|-----------|------------');
    
    for (const migration of migrations) {
      const status = appliedVersions.has(migration.version) ? '✅ Applied' : '⏳ Pending';
      console.log(`${migration.version.padEnd(7)} | ${status.padEnd(9)} | ${migration.description}`);
    }
    
    const pendingCount = migrations.length - appliedMigrations.length;
    console.log(`\n📈 Summary: ${appliedMigrations.length} applied, ${pendingCount} pending`);
    
  } catch (error) {
    console.error('❌ Failed to get migration status:', error.message);
  }
}

// Command line interface
const command = process.argv[2];

switch (command) {
  case 'status':
    showStatus();
    break;
  case 'apply':
  case undefined:
    runMigrations();
    break;
  default:
    console.log('Usage: node apply-migration.js [status|apply]');
    console.log('  status - Show migration status');
    console.log('  apply  - Apply pending migrations (default)');
}