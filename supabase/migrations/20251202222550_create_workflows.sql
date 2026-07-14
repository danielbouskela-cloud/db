-- Create workflows table for credit engine
-- Stores workflow definitions with status management and API endpoint generation

-- Create workflow status enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'workflow_status') THEN
    CREATE TYPE workflow_status AS ENUM ('draft', 'active', 'inactive');
  END IF;
END $$;

-- Create workflows table
CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status workflow_status NOT NULL DEFAULT 'draft',
  api_endpoint TEXT GENERATED ALWAYS AS ('/api/credit/' || id::text) STORED,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.workflows IS 'Credit engine workflow definitions';
COMMENT ON COLUMN public.workflows.status IS 'draft = editing, active = can execute, inactive = disabled';
COMMENT ON COLUMN public.workflows.api_endpoint IS 'Auto-generated API endpoint for workflow execution';

-- Create updated_at trigger function if not exists
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-updating updated_at
DROP TRIGGER IF EXISTS update_workflows_updated_at ON public.workflows;
CREATE TRIGGER update_workflows_updated_at
  BEFORE UPDATE ON public.workflows
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Authenticated users can CRUD all workflows (MVP - no multi-tenant)
-- Select policy: any authenticated user can view all workflows
CREATE POLICY "Authenticated users can view workflows"
  ON public.workflows
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert policy: authenticated users can create workflows
CREATE POLICY "Authenticated users can create workflows"
  ON public.workflows
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Update policy: authenticated users can update any workflow
CREATE POLICY "Authenticated users can update workflows"
  ON public.workflows
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Delete policy: authenticated users can delete any workflow
CREATE POLICY "Authenticated users can delete workflows"
  ON public.workflows
  FOR DELETE
  TO authenticated
  USING (true);

-- Create index for common queries
CREATE INDEX IF NOT EXISTS idx_workflows_status ON public.workflows(status);
CREATE INDEX IF NOT EXISTS idx_workflows_created_by ON public.workflows(created_by);
CREATE INDEX IF NOT EXISTS idx_workflows_updated_at ON public.workflows(updated_at DESC);


