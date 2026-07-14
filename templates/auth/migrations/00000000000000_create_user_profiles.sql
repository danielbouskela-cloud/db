-- User Profiles Table (extends Supabase Auth)
-- Migration: Create user profiles for extended user data
--
-- INSTRUCTIONS FOR ADOPTION:
-- 1. Copy this file to supabase/migrations/
-- 2. Rename with current timestamp: YYYYMMDDHHMMSS_create_user_profiles.sql
-- 3. Run: npm run db:reset (applies migrations + seed to local Supabase)
-- 4. Run: npm run types (to regenerate TypeScript types)

-- ============================================
-- USER PROFILES TABLE
-- ============================================

-- This table extends the built-in auth.users table with custom fields.
-- The id column references auth.users(id) to maintain the relationship.

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comment explaining the table purpose
COMMENT ON TABLE public.user_profiles IS 'Extended user profile data linked to auth.users';

-- ============================================
-- INDEXES
-- ============================================

-- No additional indexes needed - id is already the primary key
-- Add custom indexes here if you add searchable fields

-- ============================================
-- TRIGGER FOR updated_at
-- ============================================

-- Function to update updated_at timestamp (if not already exists)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for user_profiles
DROP TRIGGER IF EXISTS user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================

-- This function automatically creates a profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = 'public'
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email)
  );
  RETURN NEW;
END;
$$;

-- Trigger on auth.users to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.user_profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.user_profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Policy: Users can insert their own profile (backup for trigger failure)
CREATE POLICY "Users can insert own profile"
  ON public.user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- OPTIONAL: Admin access (uncomment if needed)
-- ============================================

-- -- Create a user_roles enum for role-based access
-- DO $$ BEGIN
--   CREATE TYPE user_role AS ENUM ('user', 'admin');
-- EXCEPTION
--   WHEN duplicate_object THEN null;
-- END $$;
--
-- -- Add role column to user_profiles
-- ALTER TABLE public.user_profiles 
--   ADD COLUMN IF NOT EXISTS role user_role NOT NULL DEFAULT 'user';
--
-- -- Policy: Admins can view all profiles
-- CREATE POLICY "Admins can view all profiles"
--   ON public.user_profiles
--   FOR SELECT
--   USING (
--     EXISTS (
--       SELECT 1 FROM public.user_profiles
--       WHERE id = auth.uid() AND role = 'admin'
--     )
--   );

