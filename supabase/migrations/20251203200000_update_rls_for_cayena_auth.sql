-- Update RLS policies for Cayena OAuth
-- =====================================================
-- Since auth is handled at the application level (Cayena OAuth + proxy),
-- we allow anon access to the database. The proxy protects all routes.
-- =====================================================

-- =====================================================
-- USER_PROFILES TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;

-- Create new policies for anon access
CREATE POLICY "Allow all select on user_profiles"
  ON public.user_profiles
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all insert on user_profiles"
  ON public.user_profiles
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on user_profiles"
  ON public.user_profiles
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on user_profiles"
  ON public.user_profiles
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- =====================================================
-- WORKFLOWS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view workflows" ON public.workflows;
DROP POLICY IF EXISTS "Authenticated users can create workflows" ON public.workflows;
DROP POLICY IF EXISTS "Authenticated users can update workflows" ON public.workflows;
DROP POLICY IF EXISTS "Authenticated users can delete workflows" ON public.workflows;

-- Create new policies for anon access
CREATE POLICY "Allow all select on workflows"
  ON public.workflows
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all insert on workflows"
  ON public.workflows
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on workflows"
  ON public.workflows
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on workflows"
  ON public.workflows
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- =====================================================
-- BUREAUS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view bureaus" ON public.bureaus;

-- Create new policies for anon access (read-only for bureaus)
CREATE POLICY "Allow all select on bureaus"
  ON public.bureaus
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Also add insert/update/delete for admin management
CREATE POLICY "Allow all insert on bureaus"
  ON public.bureaus
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on bureaus"
  ON public.bureaus
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on bureaus"
  ON public.bureaus
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- =====================================================
-- WORKFLOW_NODES TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view workflow nodes" ON public.workflow_nodes;
DROP POLICY IF EXISTS "Authenticated users can create workflow nodes" ON public.workflow_nodes;
DROP POLICY IF EXISTS "Authenticated users can update workflow nodes" ON public.workflow_nodes;
DROP POLICY IF EXISTS "Authenticated users can delete workflow nodes" ON public.workflow_nodes;

-- Create new policies for anon access
CREATE POLICY "Allow all select on workflow_nodes"
  ON public.workflow_nodes
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all insert on workflow_nodes"
  ON public.workflow_nodes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on workflow_nodes"
  ON public.workflow_nodes
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on workflow_nodes"
  ON public.workflow_nodes
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- =====================================================
-- WORKFLOW_CONNECTIONS TABLE
-- =====================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view workflow connections" ON public.workflow_connections;
DROP POLICY IF EXISTS "Authenticated users can create workflow connections" ON public.workflow_connections;
DROP POLICY IF EXISTS "Authenticated users can delete workflow connections" ON public.workflow_connections;

-- Create new policies for anon access
CREATE POLICY "Allow all select on workflow_connections"
  ON public.workflow_connections
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all insert on workflow_connections"
  ON public.workflow_connections
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on workflow_connections"
  ON public.workflow_connections
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on workflow_connections"
  ON public.workflow_connections
  FOR DELETE
  TO anon, authenticated
  USING (true);

-- =====================================================
-- WORKFLOW_EXECUTIONS TABLE
-- =====================================================

-- Drop existing policies (note: different naming convention)
DROP POLICY IF EXISTS "Authenticated users can select workflow executions" ON public.workflow_executions;
DROP POLICY IF EXISTS "Authenticated users can insert workflow executions" ON public.workflow_executions;
DROP POLICY IF EXISTS "Authenticated users can update workflow executions" ON public.workflow_executions;

-- Create new policies for anon access
CREATE POLICY "Allow all select on workflow_executions"
  ON public.workflow_executions
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow all insert on workflow_executions"
  ON public.workflow_executions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow all update on workflow_executions"
  ON public.workflow_executions
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all delete on workflow_executions"
  ON public.workflow_executions
  FOR DELETE
  TO anon, authenticated
  USING (true);
