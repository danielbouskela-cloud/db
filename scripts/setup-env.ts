#!/usr/bin/env tsx
/**
 * Setup Environment Script
 *
 * Generates .env.local from local Supabase credentials.
 * Run: npm run setup:env
 */

import { execSync } from "child_process";
import * as fs from "fs";

function execOutput(cmd: string): string {
  try {
    return execSync(cmd, { encoding: "utf-8", stdio: "pipe" }).trim();
  } catch {
    return "";
  }
}

function main() {
  // Check if .env.local already exists
  if (fs.existsSync(".env.local")) {
    const content = fs.readFileSync(".env.local", "utf-8");
    if (content.includes("NEXT_PUBLIC_SUPABASE_URL")) {
      console.log("✅ .env.local already exists with Supabase credentials");
      return;
    }
  }

  console.log("📝 Generating .env.local from local Supabase...\n");

  // Get Supabase status
  const statusJson = execOutput("npx supabase status --output json 2>/dev/null");
  
  if (!statusJson) {
    console.error("❌ Could not get Supabase status. Is Supabase running?");
    console.log("   Try: npx supabase start");
    process.exit(1);
  }

  // Parse credentials
  const apiUrlMatch = statusJson.match(/"API URL":\s*"([^"]+)"/);
  const anonKeyMatch = statusJson.match(/"anon key":\s*"([^"]+)"/);
  const serviceKeyMatch = statusJson.match(/"service_role key":\s*"([^"]+)"/);

  if (!apiUrlMatch || !anonKeyMatch || !serviceKeyMatch) {
    console.error("❌ Could not parse Supabase credentials");
    process.exit(1);
  }

  const envContent = `# Supabase Local Development (auto-generated)
SUPABASE_PROJECT_ID=local
NEXT_PUBLIC_SUPABASE_URL=${apiUrlMatch[1]}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKeyMatch[1]}
SUPABASE_SERVICE_ROLE_KEY=${serviceKeyMatch[1]}

# App Config
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
`;

  fs.writeFileSync(".env.local", envContent);
  console.log("✅ .env.local created with local Supabase credentials");
}

main();


