#!/usr/bin/env tsx
/**
 * Extract Supabase Credentials Script
 *
 * Extracts Supabase credentials from `supabase status` output.
 * Used in CI/CD pipelines to set environment variables.
 *
 * Usage:
 *   tsx scripts/extract-supabase-creds.ts
 *   # Outputs: NEXT_PUBLIC_SUPABASE_URL=... NEXT_PUBLIC_SUPABASE_ANON_KEY=... etc.
 */

import { execSync } from "child_process";

function execOutput(cmd: string): string {
  try {
    return execSync(cmd, { encoding: "utf-8", stdio: "pipe" }).trim();
  } catch {
    return "";
  }
}

function main() {
  // Try JSON output first (more reliable)
  const statusJson = execOutput("npx supabase status --output json 2>/dev/null");
  
  if (!statusJson) {
    console.error("❌ Could not get Supabase status. Is Supabase running?");
    process.exit(1);
  }

  // Parse credentials from JSON
  const apiUrlMatch = statusJson.match(/"API URL":\s*"([^"]+)"/);
  const anonKeyMatch = statusJson.match(/"anon key":\s*"([^"]+)"/);
  const serviceKeyMatch = statusJson.match(/"service_role key":\s*"([^"]+)"/);

  if (!apiUrlMatch || !anonKeyMatch || !serviceKeyMatch) {
    console.error("❌ Could not parse Supabase credentials from JSON");
    process.exit(1);
  }

  const apiUrl = apiUrlMatch[1];
  const anonKey = anonKeyMatch[1];
  const serviceKey = serviceKeyMatch[1];

  // Output in format suitable for GitHub Actions
  // Format: key=value (can be used with >> $GITHUB_ENV or >> $GITHUB_OUTPUT)
  console.log(`NEXT_PUBLIC_SUPABASE_URL=${apiUrl}`);
  console.log(`NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}`);
  console.log(`SUPABASE_SERVICE_ROLE_KEY=${serviceKey}`);
  console.log(`NEXT_PUBLIC_SITE_URL=http://localhost:3000`);
}

main();

