#!/usr/bin/env npx tsx
/// <reference types="node" />
/**
 * Test Supabase Connection
 * 
 * This script verifies that the Supabase credentials in .env.local are valid
 * by attempting to connect to the Supabase project.
 * 
 * Usage: npm run test:supabase
 */

import * as fs from 'node:fs';
import * as path from 'node:path';

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  info: (msg: string) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  success: (msg: string) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg: string) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warn: (msg: string) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
};

interface EnvVars {
  SUPABASE_PROJECT_ID?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

function parseEnvFile(filePath: string): EnvVars {
  const envVars: EnvVars = {};
  
  if (!fs.existsSync(filePath)) {
    return envVars;
  }
  
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      const value = valueParts.join('=').trim();
      if (key && value) {
        (envVars as Record<string, string>)[key.trim()] = value;
      }
    }
  }
  
  return envVars;
}

async function testSupabaseConnection(url: string, anonKey: string): Promise<boolean> {
  try {
    // Test the connection by hitting the health endpoint
    const response = await fetch(`${url}/rest/v1/`, {
      method: 'GET',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${anonKey}`,
      },
    });
    
    // A 200 or even a 400 (no tables) means the connection works
    return response.status < 500;
  } catch {
    return false;
  }
}

async function main() {
  console.log('\n' + colors.blue + '🔍 Testing Supabase Connection...' + colors.reset + '\n');
  
  const envPath = path.join(process.cwd(), '.env.local');
  
  // Step 1: Check if .env.local exists
  if (!fs.existsSync(envPath)) {
    log.error('.env.local file not found!');
    console.log('\n  Run /setup to configure Supabase locally.');
    console.log('  This will start Docker + Supabase and create .env.local automatically.\n');
    process.exit(1);
  }
  
  log.success('.env.local file found');
  
  // Step 2: Parse and validate required variables
  const envVars = parseEnvFile(envPath);
  const requiredVars = [
    'SUPABASE_PROJECT_ID',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ];
  
  const missingVars: string[] = [];
  const presentVars: string[] = [];
  const placeholderVars: string[] = [];
  
  // Placeholder values that indicate the user hasn't filled in real credentials
  const placeholderValues = [
    'seu-project-id',
    'cole-sua-anon-key-aqui',
    'cole-sua-service-role-key-aqui',
    'your-project-id',
    'your-anon-key',
    'your-anon-key-here',
    'your-service-role-key',
    'your-service-role-key-here',
  ];
  
  for (const varName of requiredVars) {
    const value = envVars[varName as keyof EnvVars];
    if (!value) {
      missingVars.push(varName);
    } else if (placeholderValues.some(p => value.includes(p))) {
      placeholderVars.push(varName);
    } else {
      presentVars.push(varName);
    }
  }
  
  // Show status of each variable
  console.log('\n  Environment variables:');
  for (const varName of requiredVars) {
    const value = envVars[varName as keyof EnvVars] || '';
    if (presentVars.includes(varName)) {
      const masked = value.length > 20 ? value.substring(0, 10) + '...' + value.substring(value.length - 5) : value;
      console.log(`  ${colors.green}✓${colors.reset} ${varName}: ${masked}`);
    } else if (placeholderVars.includes(varName)) {
      console.log(`  ${colors.yellow}⚠${colors.reset} ${varName}: ${colors.yellow}PLACEHOLDER (precisa substituir)${colors.reset}`);
    } else {
      console.log(`  ${colors.red}✗${colors.reset} ${varName}: ${colors.red}MISSING${colors.reset}`);
    }
  }
  console.log('');
  
  if (missingVars.length > 0) {
    log.error(`Missing ${missingVars.length} required variable(s)`);
    console.log('\n  Please add the following to your .env.local:');
    for (const varName of missingVars) {
      console.log(`  - ${varName}`);
    }
    console.log('\n  Run /setup to configure Supabase locally.\n');
    process.exit(1);
  }
  
  if (placeholderVars.length > 0) {
    log.error(`Found ${placeholderVars.length} placeholder value(s) - precisa substituir pelos valores reais!`);
    console.log('\n  Run /setup to start Supabase locally and generate real credentials.');
    console.log('  Or run: npx supabase start\n');
    process.exit(1);
  }
  
  log.success('All required variables present');
  
  // Step 3: Validate URL format
  const url = envVars.NEXT_PUBLIC_SUPABASE_URL!;
  const projectId = envVars.SUPABASE_PROJECT_ID!;
  
  // Check if it's a local Supabase URL or a cloud URL
  const isLocalUrl = url.includes('127.0.0.1') || url.includes('localhost');
  const isCloudUrl = url.startsWith('https://') && url.includes('.supabase.co');
  
  if (!isLocalUrl && !isCloudUrl) {
    log.error('Invalid NEXT_PUBLIC_SUPABASE_URL format');
    console.log(`\n  Expected one of:`);
    console.log(`  - Local: http://127.0.0.1:54321`);
    console.log(`  - Cloud: https://<project-id>.supabase.co`);
    console.log(`  Got: ${url}\n`);
    process.exit(1);
  }
  
  if (isLocalUrl) {
    log.success('URL format valid (local Supabase)');
  } else {
    // Check if URL matches project ID for cloud
    const expectedUrl = `https://${projectId}.supabase.co`;
    if (url !== expectedUrl && projectId !== 'local') {
      log.warn(`URL doesn't match Project ID`);
      console.log(`  Expected: ${expectedUrl}`);
      console.log(`  Got: ${url}`);
      console.log(`  This might be intentional, continuing...\n`);
    }
    log.success('URL format valid (Supabase cloud)');
  }
  
  // Step 4: Test actual connection
  log.info('Testing connection to Supabase...');
  
  const anonKey = envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const connectionWorks = await testSupabaseConnection(url, anonKey);
  
  if (!connectionWorks) {
    log.error('Could not connect to Supabase!');
    console.log('\n  Possible issues:');
    console.log('  - Docker is not running → open -a Docker');
    console.log('  - Supabase is not running → npx supabase start');
    console.log('  - Invalid credentials');
    console.log('  - Network issue');
    console.log('\n  Try: npx supabase status\n');
    process.exit(1);
  }
  
  log.success('Connection to Supabase successful!');
  
  // All good!
  console.log('\n' + colors.green + '✅ Supabase configuration is valid!' + colors.reset);
  console.log('   You can now run: npm run dev\n');
  
  process.exit(0);
}

main().catch((error) => {
  log.error(`Unexpected error: ${error.message}`);
  process.exit(1);
});

