-- Auth Template: Admin User Seed
-- ================================
-- Seeds an admin user for LOCAL and PREVIEW environments only.
-- NEVER run this in production.
--
-- Credentials: admin@cayena.com / 123456
--
-- INSTRUCTIONS:
-- 1. Copy this to your project's supabase/seed.sql (or append if exists)
-- 2. Run: npm run db:reset
--
-- ⚠️ IMPORTANT: Password Hashing
-- Use crypt('password', gen_salt('bf')) for password hashing.
-- Do NOT use other hashing methods - Supabase Auth expects bcrypt.
--
-- ⚠️ CRITICAL: Required auth.users columns
-- You MUST include ALL of these columns when seeding auth.users:
--   id, instance_id, email, encrypted_password, email_confirmed_at,
--   created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
--   aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
-- Missing columns (especially confirmation_token) will break authentication!

DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- Only seed if user doesn't exist
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'admin@cayena.com') THEN
    
    -- Generate a UUID for the admin user
    admin_id := gen_random_uuid();
    
    -- ⚠️ CRITICAL: All these columns are REQUIRED for auth to work
    INSERT INTO auth.users (
      id, instance_id, email, encrypted_password, email_confirmed_at,
      created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
      aud, role, confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      admin_id,
      '00000000-0000-0000-0000-000000000000',
      'admin@cayena.com',
      crypt('123456', gen_salt('bf')),  -- ⚠️ MUST use crypt + gen_salt for Supabase Auth
      NOW(), NOW(), NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"display_name":"Admin User"}',
      'authenticated',
      'authenticated',
      '', '', '', ''  -- ⚠️ REQUIRED: Empty strings for token columns
    );

    -- ⚠️ REQUIRED: Insert identity for email provider (needed for login to work)
    INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      admin_id,
      jsonb_build_object('sub', admin_id::text, 'email', 'admin@cayena.com', 'email_verified', true, 'phone_verified', false),
      'email',
      admin_id::text,
      NOW(), NOW(), NOW()
    );

    -- Create user profile (the trigger may not fire for direct inserts)
    INSERT INTO public.user_profiles (id, display_name)
    VALUES (admin_id, 'Admin User')
    ON CONFLICT (id) DO NOTHING;
    
    RAISE NOTICE '✅ Admin user created: admin@cayena.com / 123456';
  ELSE
    -- Get existing admin ID for app-specific seeding
    SELECT id INTO admin_id FROM auth.users WHERE email = 'admin@cayena.com';
    RAISE NOTICE 'ℹ️ Admin user already exists (id: %)', admin_id;
  END IF;
  
  -- =====================================================
  -- APP-SPECIFIC SEEDING (add your feature seeds below)
  -- =====================================================
  -- When building features with role-based access, add the admin
  -- user to those tables here.
  --
  -- Example for a sellers table:
  -- INSERT INTO public.sellers (user_id, name, role, status)
  -- VALUES (admin_id, 'Admin User', 'manager', 'active')
  -- ON CONFLICT DO NOTHING;
  --
  -- Example for sample data:
  -- INSERT INTO public.products (name, price, status) VALUES
  --   ('Product A', 29.99, 'active'),
  --   ('Product B', 49.99, 'active')
  -- ON CONFLICT DO NOTHING;
  -- =====================================================
  
END $$;

