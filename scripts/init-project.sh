#!/bin/bash
# Initialize a new project: Vercel + Supabase + GitHub secrets
set -e

PROJECT="$1"
[[ ! "$PROJECT" =~ ^[a-z0-9-]+$ ]] && echo "Usage: $0 <project-name>" && exit 1

# Get Supabase org
ORG=$(supabase orgs list | grep -v '─\|ID' | head -1 | awk -F'│' '{print $1}' | xargs)
[ -z "$ORG" ] && echo "No Supabase org found" && exit 1

echo -e "\n🚀 Creating $PROJECT...\n"

# 1. Vercel project
vercel project add "$PROJECT" --yes
vercel link --project="$PROJECT" --yes
VERCEL_ID=$(cat .vercel/project.json | grep projectId | cut -d'"' -f4)
echo "✓ Vercel: $VERCEL_ID"

# 2. Supabase project
DB_PASS=$(openssl rand -base64 18)
supabase projects create "$PROJECT" --org-id "$ORG" --db-password "$DB_PASS" --region us-east-1 || true
sleep 5
SUPA_ID=$(supabase projects list | grep "$PROJECT" | awk -F'│' '{print $1}' | xargs)
SUPA_URL="https://${SUPA_ID}.supabase.co"
SUPA_KEY=$(supabase projects api-keys --project-ref "$SUPA_ID" | grep anon | awk -F'│' '{print $2}' | xargs)
echo "✓ Supabase: $SUPA_ID"

# 3. GitHub secrets
gh secret set NEXT_PUBLIC_SUPABASE_ANON_KEY --body "$SUPA_KEY" --repo "$PROJECT"
gh secret set NEXT_PUBLIC_SUPABASE_URL --body "$SUPA_URL" --repo "$PROJECT"
gh secret set SUPABASE_PROJECT_ID --body "$SUPA_ID" --repo "$PROJECT"
gh secret set VERCEL_PROJECT_ID --body "$VERCEL_ID" --repo "$PROJECT"
echo "✓ GitHub secrets set"

echo -e "\n✅ Done! Project $PROJECT initialized."

