#!/bin/bash
# ============================================================================
# teardown.sh - Reset environment to blank state for testing setup iterations
# ============================================================================
# ⚠️  DEV MODE ONLY - This script is for repository maintainers only!
#
# This script is IDEMPOTENT - safe to run multiple times.
# It removes everything installed by the setup process.
#
# Usage:
#   ./scripts/teardown.sh          # Interactive mode (prompts before brew uninstall)
#   ./scripts/teardown.sh --all    # Full teardown including brew packages
#   ./scripts/teardown.sh --keep-brew  # Skip brew package uninstallation
# ============================================================================

set -e

# ============================================================================
# DEV MODE CHECK - Required for dangerous operations
# ============================================================================
if [ ! -f ".devmode" ]; then
  echo ""
  echo "❌ This script is for repository maintainers only."
  echo ""
  echo "   If you're developing the template, create a .devmode file:"
  echo "   touch .devmode"
  echo ""
  echo "   If you're building an app with this template and need to reset"
  echo "   your environment, please ask for help troubleshooting instead."
  echo ""
  exit 1
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Parse arguments
UNINSTALL_BREW=""
for arg in "$@"; do
  case $arg in
    --all)
      UNINSTALL_BREW="yes"
      ;;
    --keep-brew)
      UNINSTALL_BREW="no"
      ;;
  esac
done

echo -e "${BLUE}🧹 Starting environment teardown...${NC}\n"

# ============================================================================
# 1. Remove node_modules
# ============================================================================
echo -e "\n${YELLOW}📁 Removing node_modules...${NC}"
if [ -d "node_modules" ]; then
  rm -rf node_modules
  echo -e "${GREEN}  ✓ node_modules removed${NC}"
else
  echo -e "${GREEN}  ✓ node_modules already removed${NC}"
fi

# ============================================================================
# 2. Remove package-lock.json (optional - for completely fresh install)
# ============================================================================
echo -e "\n${YELLOW}📄 Removing package-lock.json...${NC}"
if [ -f "package-lock.json" ]; then
  rm -f package-lock.json
  echo -e "${GREEN}  ✓ package-lock.json removed${NC}"
else
  echo -e "${GREEN}  ✓ package-lock.json already removed${NC}"
fi

# ============================================================================
# 3. Remove environment files
# ============================================================================
echo -e "\n${YELLOW}🔐 Removing environment files...${NC}"
if [ -f ".env.local" ]; then
  rm -f .env.local
  echo -e "${GREEN}  ✓ .env.local removed${NC}"
else
  echo -e "${GREEN}  ✓ .env.local already removed${NC}"
fi

# ============================================================================
# 4. Logout from GitHub CLI
# ============================================================================
echo -e "\n${YELLOW}🔑 Logging out from GitHub CLI...${NC}"
if command -v gh &> /dev/null; then
  if gh auth status &> /dev/null; then
    gh auth logout --hostname github.com 2>/dev/null || true
    echo -e "${GREEN}  ✓ Logged out from GitHub${NC}"
  else
    echo -e "${GREEN}  ✓ Already logged out from GitHub${NC}"
  fi
else
  echo -e "${GREEN}  ✓ GitHub CLI not installed, skipping${NC}"
fi

# ============================================================================
# 5. Clear Supabase CLI cache/config (linked projects)
# ============================================================================
echo -e "\n${YELLOW}🗑️  Clearing Supabase CLI config...${NC}"
if [ -d "$HOME/.supabase" ]; then
  rm -rf "$HOME/.supabase"
  echo -e "${GREEN}  ✓ Supabase CLI config cleared${NC}"
else
  echo -e "${GREEN}  ✓ Supabase CLI config already cleared${NC}"
fi

# Also clear project-level supabase link
if [ -f "supabase/.temp/project-ref" ]; then
  rm -rf supabase/.temp
  echo -e "${GREEN}  ✓ Supabase project link cleared${NC}"
fi

# ============================================================================
# 6. Stop local Supabase
# ============================================================================
echo -e "\n${YELLOW}🗄️  Stopping local Supabase...${NC}"
if command -v npx &> /dev/null; then
  if npx supabase status &> /dev/null; then
    npx supabase stop 2>/dev/null || true
    echo -e "${GREEN}  ✓ Supabase stopped${NC}"
  else
    echo -e "${GREEN}  ✓ Supabase already stopped${NC}"
  fi
else
  echo -e "${GREEN}  ✓ npx not available, skipping${NC}"
fi

# ============================================================================
# 7. Uninstall Homebrew packages (optional)
# ============================================================================
if command -v brew &> /dev/null; then
  # Ask if not specified via flag
  if [ -z "$UNINSTALL_BREW" ]; then
    echo -e "\n${YELLOW}🍺 Uninstall Homebrew packages (gh, node, docker)?${NC}"
    echo "   This will remove these tools from your system."
    read -p "   Uninstall? (y/N): " response
    if [[ "$response" =~ ^[Yy]$ ]]; then
      UNINSTALL_BREW="yes"
    else
      UNINSTALL_BREW="no"
    fi
  fi
  
  if [ "$UNINSTALL_BREW" = "yes" ]; then
    echo -e "\n${YELLOW}🍺 Uninstalling Homebrew packages...${NC}"
    
    # Uninstall gh
    if brew list gh &> /dev/null; then
      echo "  Uninstalling gh..."
      brew uninstall gh 2>/dev/null || true
      echo -e "${GREEN}  ✓ gh uninstalled${NC}"
    else
      echo -e "${GREEN}  ✓ gh not installed via brew${NC}"
    fi
    
    # Uninstall node
    if brew list node &> /dev/null; then
      echo "  Uninstalling node..."
      brew uninstall --ignore-dependencies node 2>/dev/null || true
      echo -e "${GREEN}  ✓ node uninstalled${NC}"
    else
      echo -e "${GREEN}  ✓ node not installed via brew${NC}"
    fi
    
    # Uninstall Docker Desktop (cask)
    if brew list --cask docker &> /dev/null; then
      echo "  Uninstalling Docker Desktop..."
      brew uninstall --cask docker 2>/dev/null || true
      echo -e "${GREEN}  ✓ Docker Desktop uninstalled${NC}"
    else
      echo -e "${GREEN}  ✓ Docker Desktop not installed via brew${NC}"
    fi
    
    # Cleanup unused dependencies
    echo "  Running brew cleanup..."
    brew cleanup 2>/dev/null || true
  else
    echo -e "\n${GREEN}  ✓ Skipping Homebrew packages${NC}"
  fi
else
  echo -e "\n${GREEN}  ✓ Homebrew not installed, skipping${NC}"
fi

# ============================================================================
# Done!
# ============================================================================
echo -e "\n${GREEN}✨ Teardown complete!${NC}"
echo -e "${BLUE}You can now run the setup command to test from a blank state.${NC}"
echo ""
echo "Next steps:"
echo "  1. Run /setup command in Cursor"
echo "  2. Or run: npm run setup"
echo ""

