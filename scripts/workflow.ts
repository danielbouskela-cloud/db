#!/usr/bin/env tsx
/**
 * Workflow Script for Multi-App Development
 *
 * Commands:
 *   npm run start-feature -- --project=oms --feature=auth [--version=v1] [--model=claude]
 *   npm run submit-pr [-- --title="PR title"]
 *
 * Branch Naming Convention:
 *   {project-name}-{project-version}-{feature}-{model}-{cursor-version}
 *   Example: oms-v1-auth-claude-0.47
 *
 * The agent should call this script with the appropriate arguments.
 * Values are inferred where possible:
 *   - cursor-version: Auto-detected from Cursor app
 *   - model: Defaults to "claude" (can be overridden)
 *   - version: Defaults to "v1" (can be overridden)
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

// =============================================================================
// Utilities
// =============================================================================

function exec(cmd: string, options?: { silent?: boolean }): string {
  try {
    return execSync(cmd, {
      encoding: "utf-8",
      stdio: options?.silent ? "pipe" : "inherit",
    }).trim();
  } catch {
    return "";
  }
}

function execOutput(cmd: string): string {
  try {
    return execSync(cmd, { encoding: "utf-8", stdio: "pipe" }).trim();
  } catch {
    return "";
  }
}

function parseArgs(args: string[]): Record<string, string> {
  const parsed: Record<string, string> = {};
  for (const arg of args) {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      if (key && value) {
        parsed[key] = value;
      }
    }
  }
  return parsed;
}

function getCursorVersion(): string {
  // Try to detect Cursor version from common locations
  const possiblePaths = [
    "/Applications/Cursor.app/Contents/Resources/app/package.json",
    `${process.env.HOME}/.cursor/package.json`,
    `${process.env.LOCALAPPDATA}/Programs/cursor/resources/app/package.json`,
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(p, "utf-8"));
        if (pkg.version) {
          // Return major.minor only (e.g., "0.47" from "0.47.1")
          const parts = pkg.version.split(".");
          return `${parts[0]}.${parts[1]}`;
        }
      } catch {
        // Continue to next path
      }
    }
  }

  return "0.47"; // Fallback default
}

function getCurrentBranch(): string {
  return execOutput("git branch --show-current");
}

function getProjectNameFromBranch(branch: string): string {
  // Extract project name (first segment before version)
  const parts = branch.split("-");
  return parts[0] || branch;
}

function getFeatureFromBranch(branch: string): string {
  // Extract feature name from branch: {project}-{version}-{feature}-{model}-{cursor}
  const parts = branch.split("-");
  // Feature is the 3rd segment (index 2) - after project and version
  if (parts.length >= 5) {
    return parts[2];
  }
  return "";
}

function inferProjectFromMockups(): string | null {
  // Look for mockup folders to infer project name
  const mockupsDir = path.join(process.cwd(), "src", "app", "mockups");
  if (fs.existsSync(mockupsDir)) {
    const dirs = fs.readdirSync(mockupsDir).filter((f) => {
      const stat = fs.statSync(path.join(mockupsDir, f));
      return stat.isDirectory() && !f.startsWith(".");
    });
    if (dirs.length === 1) {
      return dirs[0];
    }
  }
  return null;
}

function inferProjectFromSpecs(): string | null {
  // Look for specs folders to infer project name
  const specsDir = path.join(process.cwd(), "specs");
  if (fs.existsSync(specsDir)) {
    const dirs = fs.readdirSync(specsDir).filter((f) => {
      const fullPath = path.join(specsDir, f);
      return fs.statSync(fullPath).isDirectory() && !f.startsWith(".");
    });
    if (dirs.length === 1) {
      return dirs[0];
    }
  }
  return null;
}

// =============================================================================
// Start Feature Command
// =============================================================================

function startFeature(args: Record<string, string>): void {
  console.log("\n🚀 Starting New Project Branch\n");

  // Get values from args or infer
  const project = args.project || inferProjectFromMockups() || inferProjectFromSpecs();
  const feature = args.feature;
  const version = args.version || "v1";
  const model = args.model || "claude";
  const cursorVersion = getCursorVersion();

  // Validate required args
  if (!project) {
    console.error("❌ Project name is required");
    console.log("   Usage: npm run start-feature -- --project=oms --feature=auth");
    console.log("\n   Or ensure a single mockup folder exists in src/app/mockups/");
    process.exit(1);
  }

  if (!feature) {
    console.error("❌ Feature name is required");
    console.log("   Usage: npm run start-feature -- --project=oms --feature=auth");
    process.exit(1);
  }

  // Build branch name
  const branchName = `${project}-${version}-${feature}-${model}-${cursorVersion}`;
  const sanitizedBranch = branchName.toLowerCase().replace(/\s+/g, "-");

  console.log(`📋 Branch: ${sanitizedBranch}`);
  console.log(`   Project: ${project}`);
  console.log(`   Version: ${version}`);
  console.log(`   Feature: ${feature}`);
  console.log(`   Model: ${model}`);
  console.log(`   Cursor: ${cursorVersion}\n`);

  // Check current branch
  const currentBranch = getCurrentBranch();

  // Check if branch already exists
  const branchExistsLocal = execOutput(
    `git show-ref --verify --quiet refs/heads/${sanitizedBranch} && echo "exists"`
  );
  const branchExistsRemote = execOutput(
    `git ls-remote --heads origin ${sanitizedBranch} 2>/dev/null`
  );

  if (branchExistsLocal === "exists" || branchExistsRemote) {
    console.log(`⚠️  Branch '${sanitizedBranch}' already exists.`);
    exec(`git checkout ${sanitizedBranch}`);
    if (branchExistsRemote) {
      exec(`git pull origin ${sanitizedBranch}`);
    }
    console.log(`✅ Switched to existing branch: ${sanitizedBranch}`);
    return;
  }

  // Ensure we're on main and up to date
  if (currentBranch !== "main") {
    console.log("📥 Switching to main...");
    exec("git checkout main");
  }
  exec("git pull origin main");

  // Create and push branch
  console.log("🌿 Creating branch...");
  exec(`git checkout -b ${sanitizedBranch}`);

  console.log("📤 Pushing to remote...");
  exec(`git push -u origin ${sanitizedBranch}`);

  // Create project.json in specs folder
  const specsDir = path.join(process.cwd(), "specs", project);
  if (!fs.existsSync(specsDir)) {
    fs.mkdirSync(specsDir, { recursive: true });
  }

  const projectJson = {
    name: project,
    version: version,
    feature: feature,
    model: model,
    cursorVersion: cursorVersion,
    branch: sanitizedBranch,
    createdAt: new Date().toISOString().split("T")[0],
  };

  fs.writeFileSync(
    path.join(specsDir, "project.json"),
    JSON.stringify(projectJson, null, 2) + "\n"
  );

  console.log(`\n✅ Project branch created: ${sanitizedBranch}`);
  console.log(`📁 Project context saved to: specs/${project}/project.json`);
}

// =============================================================================
// Submit PR Command
// =============================================================================

function submitPR(args: Record<string, string>): void {
  console.log("\n📝 Creating Pull Request\n");

  const currentBranch = getCurrentBranch();

  if (currentBranch === "main") {
    console.error("❌ Cannot create PR from main branch");
    console.log("Please checkout your project branch first.");
    process.exit(1);
  }

  // Extract project name and feature from branch
  const projectName = getProjectNameFromBranch(currentBranch);
  const feature = getFeatureFromBranch(currentBranch);

  // Check for uncommitted changes
  const status = execOutput("git status --porcelain");
  if (status) {
    console.log("⚠️  Uncommitted changes detected. Committing...");
    exec("git add .");
    const commitMsg = args.message || `feat: ${projectName} - ${feature} updates`;
    exec(`git commit -m "${commitMsg}"`);
  }

  // Push latest changes
  console.log("📤 Pushing latest changes...");
  exec(`git push origin ${currentBranch}`);

  // Check if PR already exists
  const existingPR = execOutput(`gh pr view --json url --jq '.url' 2>/dev/null`);
  if (existingPR) {
    console.log(`\n✅ PR already exists: ${existingPR}`);
    return;
  }

  // Create PR
  const featureSuffix = feature ? ` - ${feature}` : "";
  const prTitle = args.title || `feat: ${projectName}${featureSuffix} implementation`;

  const prBody = `## Project

**Branch:** ${currentBranch}
**Project:** ${projectName}
**Feature:** ${feature || "full app"}

## Changes

- Implementation of ${projectName}${featureSuffix}

## Testing

- [ ] E2E tests pass
- [ ] Manual testing completed
- [ ] Responsive design verified
`;

  console.log("🔗 Creating PR...");

  try {
    exec(
      `gh pr create --title "${prTitle}" --body "${prBody.replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`
    );

    // Get and display PR URL
    const prUrl = execOutput(`gh pr view --json url --jq '.url'`);
    console.log(`\n✅ PR created: ${prUrl}`);
  } catch {
    console.error("❌ Failed to create PR. Make sure gh CLI is installed and authenticated.");
    console.log("   Run: gh auth login");
    process.exit(1);
  }
}

// =============================================================================
// Main
// =============================================================================

const command = process.argv[2];
const args = parseArgs(process.argv.slice(3));

switch (command) {
  case "start":
    startFeature(args);
    break;
  case "pr":
    submitPR(args);
    break;
  default:
    console.log("Usage:");
    console.log("  npm run start-feature -- --project=oms --feature=auth [--version=v1] [--model=claude]");
    console.log("  npm run submit-pr [-- --title=\"PR title\"] [--message=\"commit message\"]");
    console.log("\nAuto-inferred values:");
    console.log("  - cursor-version: Detected from Cursor app");
    console.log("  - model: Defaults to 'claude'");
    console.log("  - version: Defaults to 'v1'");
    console.log("  - project: Inferred from mockups/specs folder if single project exists");
    process.exit(1);
}
