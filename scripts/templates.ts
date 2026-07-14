#!/usr/bin/env tsx
/**
 * Template Installation Script
 *
 * Commands:
 *   npm run template:auth     - Install auth template
 *   npm run template:check    - Check if auth is already installed
 *
 * This script copies template files to their target locations.
 */

import * as fs from "fs";
import * as path from "path";

// =============================================================================
// Utilities
// =============================================================================

function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath);
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFile(src: string, dest: string): void {
  const destDir = path.dirname(dest);
  ensureDir(destDir);
  fs.copyFileSync(src, dest);
  console.log(`  ✓ ${dest}`);
}

function getTimestamp(): string {
  const now = new Date();
  return now.toISOString().replace(/[-:T]/g, "").slice(0, 14);
}

// =============================================================================
// Auth Template
// =============================================================================

function checkAuth(): boolean {
  const authActionsExist = fileExists("src/actions/auth.ts");
  const userProfilesMigration = fs
    .readdirSync("supabase/migrations")
    .some((f) => f.includes("user_profiles"));

  if (authActionsExist && userProfilesMigration) {
    console.log("✅ Auth is already installed");
    return true;
  }

  if (authActionsExist) {
    console.log("⚠️  Auth actions exist but migration may be missing");
    return true;
  }

  console.log("❌ Auth is not installed");
  return false;
}

function installAuth(): void {
  console.log("\n📦 Installing Auth Template\n");

  const timestamp = getTimestamp();

  // 1. Database migration
  console.log("1. Database migrations:");
  copyFile(
    "templates/auth/migrations/00000000000000_create_user_profiles.sql",
    `supabase/migrations/${timestamp}_create_user_profiles.sql`
  );

  // 2. Seed file (if not exists)
  if (!fileExists("supabase/seed.sql") || fs.readFileSync("supabase/seed.sql", "utf-8").trim().length < 100) {
    console.log("\n2. Seed file:");
    copyFile("templates/auth/seed.sql", "supabase/seed.sql");
  } else {
    console.log("\n2. Seed file: skipped (already exists with content)");
  }

  // 3. Server Actions
  console.log("\n3. Server Actions:");
  copyFile("templates/auth/actions/auth.ts", "src/actions/auth.ts");

  // 4. Utilities
  console.log("\n4. Utilities:");
  copyFile("templates/auth/lib/auth-utils.ts", "src/lib/auth-utils.ts");
  copyFile(
    "templates/auth/lib/middleware-auth.ts",
    "src/lib/supabase/middleware-auth.ts"
  );

  // 5. Components
  console.log("\n5. Components:");
  ensureDir("src/components/features/auth");
  copyFile(
    "templates/auth/components/auth-form.tsx",
    "src/components/features/auth/auth-form.tsx"
  );
  copyFile(
    "templates/auth/components/user-menu.tsx",
    "src/components/features/auth/user-menu.tsx"
  );

  console.log("\n✅ Auth template installed!\n");
  console.log("Next steps:");
  console.log("  1. npm run db:reset    (apply migration + seed)");
  console.log("  2. npm run types       (regenerate types)");
  console.log("  3. npm run dev         (start server)\n");
}

// =============================================================================
// Main
// =============================================================================

const command = process.argv[2];

switch (command) {
  case "auth":
    installAuth();
    break;
  case "check":
    checkAuth();
    break;
  default:
    console.log("Usage:");
    console.log("  npm run template:auth   - Install auth template");
    console.log("  npm run template:check  - Check if auth is installed");
    process.exit(1);
}

