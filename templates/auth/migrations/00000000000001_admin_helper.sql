-- Admin Helper Function
-- Prevents RLS infinite recursion when checking admin status
--
-- INSTRUCTIONS:
-- 1. Copy to supabase/migrations/ with current timestamp
-- 2. Run: npm run db:reset

-- ✅ SECURITY DEFINER bypasses RLS, preventing recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = 'public'
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Usage in RLS policies:
-- CREATE POLICY "Admins can view all" ON public.user_profiles
--   FOR SELECT USING (public.is_admin());


