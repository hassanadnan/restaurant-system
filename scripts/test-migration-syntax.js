#!/usr/bin/env node

/**
 * Migration Syntax Test Script
 * 
 * This script validates the SQL syntax in migration files without executing them.
 */

const fs = require('fs');
const path = require('path');

/**
 * Basic SQL syntax validation
 */
function validateSQLSyntax(sql, filename) {
  const errors = [];
  const lines = sql.split('\n');
  
  // Check for common syntax issues
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lineNum = i + 1;
    
    // Skip comments and empty lines
    if (!line || line.startsWith('--') || line.startsWith('/*')) {
      continue;
    }
    
    // Check for unmatched parentheses in CREATE statements
    if (line.toUpperCase().includes('CREATE')) {
      const openParens = (line.match(/\(/g) || []).length;
      const closeParens = (line.match(/\)/g) || []).length;
      
      // For multi-line CREATE statements, we'd need more complex parsing
      // This is a basic check for single-line issues
      if (line.includes('(') && line.includes(')') && openParens !== closeParens) {
        errors.push(`Line ${lineNum}: Unmatched parentheses in CREATE statement`);
      }
    }
    
    // Check for missing semicolons on statement-ending keywords
    const statementEnders = ['END', 'COMMIT', 'ROLLBACK'];
    if (statementEnders.some(keyword => line.toUpperCase().endsWith(keyword)) && !line.endsWith(';')) {
      errors.push(`Line ${lineNum}: Missing semicolon after ${line}`);
    }
    
    // Check for SQL injection patterns (basic check)
    if (line.includes("'") && line.includes("||") && line.includes("'")) {
      errors.push(`Line ${lineNum}: Potential SQL injection pattern detected`);
    }
  }
  
  // Check for balanced BEGIN/END blocks in PL/pgSQL functions
  // Only count BEGIN/END that are part of function bodies, not transaction blocks
  const functionBeginCount = (sql.match(/\$\$\s*BEGIN/gi) || []).length;
  const functionEndCount = (sql.match(/END;\s*\$\$/gi) || []).length;
  
  if (functionBeginCount > 0 && functionBeginCount !== functionEndCount) {
    errors.push(`Unbalanced function BEGIN/END blocks: ${functionBeginCount} BEGIN, ${functionEndCount} END`);
  }
  
  // Check for balanced CREATE/DROP pairs for functions
  const createFunctionCount = (sql.match(/CREATE\s+(OR\s+REPLACE\s+)?FUNCTION/gi) || []).length;
  const dropFunctionCount = (sql.match(/DROP\s+FUNCTION/gi) || []).length;
  
  // This is informational, not necessarily an error
  if (createFunctionCount > 0) {
    console.log(`ℹ️  ${filename}: ${createFunctionCount} functions created, ${dropFunctionCount} functions dropped`);
  }
  
  return errors;
}

/**
 * Check migration file structure
 */
function validateMigrationStructure(sql, filename) {
  const errors = [];
  
  // Check for proper IF NOT EXISTS usage in CREATE INDEX statements
  const createIndexLines = sql.split('\n').filter(line => 
    line.trim().toUpperCase().startsWith('CREATE INDEX')
  );
  
  const missingIfNotExists = createIndexLines.filter(line => 
    !line.toUpperCase().includes('IF NOT EXISTS')
  );
  
  if (missingIfNotExists.length > 0) {
    errors.push(`${missingIfNotExists.length} CREATE INDEX statements missing IF NOT EXISTS`);
  }
  
  // Check for basic optimization content
  if (filename.includes('optimization')) {
    const hasIndexes = sql.toUpperCase().includes('CREATE INDEX');
    const hasConstraints = sql.toUpperCase().includes('ADD CONSTRAINT');
    const hasTriggers = sql.toUpperCase().includes('CREATE TRIGGER');
    
    if (!hasIndexes) {
      errors.push('No CREATE INDEX statements found in optimization migration');
    }
    if (!hasConstraints) {
      errors.push('No ADD CONSTRAINT statements found in optimization migration');
    }
    if (!hasTriggers) {
      errors.push('No CREATE TRIGGER statements found in optimization migration');
    }
  }
  
  return errors;
}

/**
 * Test a single migration file
 */
function testMigrationFile(filePath) {
  const filename = path.basename(filePath);
  console.log(`🔍 Testing migration: ${filename}`);
  
  try {
    const sql = fs.readFileSync(filePath, 'utf8');
    
    // Basic syntax validation
    const syntaxErrors = validateSQLSyntax(sql, filename);
    
    // Structure validation
    const structureErrors = validateMigrationStructure(sql, filename);
    
    const allErrors = [...syntaxErrors, ...structureErrors];
    
    if (allErrors.length === 0) {
      console.log(`✅ ${filename}: Syntax validation passed`);
      
      // Count statements
      const statements = sql.split(';').filter(stmt => 
        stmt.trim() && !stmt.trim().startsWith('--')
      ).length;
      
      const indexes = (sql.match(/CREATE INDEX/gi) || []).length;
      const constraints = (sql.match(/ADD CONSTRAINT/gi) || []).length;
      const triggers = (sql.match(/CREATE TRIGGER/gi) || []).length;
      const functions = (sql.match(/CREATE\s+(OR\s+REPLACE\s+)?FUNCTION/gi) || []).length;
      
      console.log(`   📊 Statistics: ${statements} statements, ${indexes} indexes, ${constraints} constraints, ${triggers} triggers, ${functions} functions`);
      
      return true;
    } else {
      console.log(`❌ ${filename}: Found ${allErrors.length} issues:`);
      allErrors.forEach(error => console.log(`   - ${error}`));
      return false;
    }
    
  } catch (error) {
    console.log(`❌ ${filename}: Failed to read file - ${error.message}`);
    return false;
  }
}

/**
 * Test all migration files
 */
function testAllMigrations() {
  console.log('🚀 Testing migration file syntax...\n');
  
  const migrationsDir = path.join(__dirname, '..', 'lib', 'supabase', 'migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error('❌ Migrations directory not found:', migrationsDir);
    return false;
  }
  
  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .map(file => path.join(migrationsDir, file))
    .sort();
  
  if (migrationFiles.length === 0) {
    console.log('ℹ️  No migration files found');
    return true;
  }
  
  console.log(`📋 Found ${migrationFiles.length} migration files\n`);
  
  let allPassed = true;
  
  for (const filePath of migrationFiles) {
    const passed = testMigrationFile(filePath);
    allPassed = allPassed && passed;
    console.log('');
  }
  
  console.log('📋 Migration Syntax Test Summary:');
  console.log('=================================');
  
  if (allPassed) {
    console.log('🎉 All migration files passed syntax validation!');
  } else {
    console.log('❌ Some migration files have syntax issues.');
    console.log('💡 Fix the issues above before applying migrations.');
  }
  
  return allPassed;
}

// Run tests
const success = testAllMigrations();
process.exit(success ? 0 : 1);