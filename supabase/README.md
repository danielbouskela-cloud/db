# Supabase Project Configuration

This directory contains your Supabase project configuration and database migrations.

## Files

- **config.toml** - Project configuration including preview branching settings
- **migrations/** - Database migration files (SQL schemas and changes)
- **seed.sql** - Sample data to populate preview branches for testing

## Preview Branching

This project uses Supabase's automatic preview branching via GitHub integration.

### How it Works

1. When you create a pull request, Supabase automatically creates a preview branch
2. Migrations in `migrations/` are applied to the preview branch
3. Sample data from `seed.sql` is loaded into the preview branch
4. Each preview branch has its own API credentials and database
5. When the PR is closed/merged, the preview branch is automatically deleted

### Setup (One-Time)

To enable automatic preview branches:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to: **Settings** > **Integrations** > **GitHub**
3. Click **Authorize** and connect your repository
4. Preview branches will now be created automatically for each PR

### Local Development

To work with Supabase locally:

```bash
# Generate TypeScript types from your database
npm run types

# Initialize Supabase (if not already done)
./scripts/supabase-branch.sh init

# Link to your Supabase project
./scripts/supabase-branch.sh link <project-ref>
```

### Adding Migrations

When you make database schema changes:

1. Create a new migration file in `migrations/`
2. Name it with a timestamp: `YYYYMMDDHHMMSS_description.sql`
3. Commit and push - migrations will run automatically on preview branches
4. After merge to main, migrations run on production

### Documentation

- [Supabase Branching Guide](https://supabase.com/docs/guides/deployment/branching)
- [Supabase CLI Reference](https://supabase.com/docs/reference/cli)

