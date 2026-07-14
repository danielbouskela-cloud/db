-- Create workflow_nodes table for storing nodes within workflows
-- Stores node type, position, and type-specific configuration

-- Create node type enum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'node_type') THEN
    CREATE TYPE node_type AS ENUM ('start', 'bureau', 'logic', 'decision');
  END IF;
END $$;

-- Create workflow_nodes table
CREATE TABLE IF NOT EXISTS public.workflow_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
  type node_type NOT NULL,
  label TEXT NOT NULL,
  position_x INTEGER NOT NULL DEFAULT 0,
  position_y INTEGER NOT NULL DEFAULT 0,
  config JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.workflow_nodes IS 'Nodes within credit engine workflows';
COMMENT ON COLUMN public.workflow_nodes.type IS 'start = entry point, bureau = data fetch, logic = condition, decision = final output';
COMMENT ON COLUMN public.workflow_nodes.config IS 'Type-specific config: bureau={bureauId}, logic={conditions}, decision={decisionType, paymentMethods, limit, paymentTerm}';

-- Create trigger for auto-updating updated_at
DROP TRIGGER IF EXISTS update_workflow_nodes_updated_at ON public.workflow_nodes;
CREATE TRIGGER update_workflow_nodes_updated_at
  BEFORE UPDATE ON public.workflow_nodes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE public.workflow_nodes ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Same as workflows (user can access nodes of accessible workflows)
-- Select policy: any authenticated user can view all nodes
CREATE POLICY "Authenticated users can view workflow nodes"
  ON public.workflow_nodes
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert policy: authenticated users can create nodes
CREATE POLICY "Authenticated users can create workflow nodes"
  ON public.workflow_nodes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Update policy: authenticated users can update nodes
CREATE POLICY "Authenticated users can update workflow nodes"
  ON public.workflow_nodes
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Delete policy: authenticated users can delete nodes
CREATE POLICY "Authenticated users can delete workflow nodes"
  ON public.workflow_nodes
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_workflow_id ON public.workflow_nodes(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_type ON public.workflow_nodes(type);


