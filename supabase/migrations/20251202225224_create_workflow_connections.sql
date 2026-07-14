-- Create workflow_connections table for connections between nodes
-- Stores source/target node references and optional source handle for logic branches

-- Create workflow_connections table
CREATE TABLE IF NOT EXISTS public.workflow_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
  source_node_id UUID NOT NULL REFERENCES public.workflow_nodes(id) ON DELETE CASCADE,
  target_node_id UUID NOT NULL REFERENCES public.workflow_nodes(id) ON DELETE CASCADE,
  source_handle TEXT, -- 'true' or 'false' for logic node branches, null for others
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.workflow_connections IS 'Connections between workflow nodes';
COMMENT ON COLUMN public.workflow_connections.source_handle IS 'For logic nodes: "true" or "false" branch. Null for other node types.';

-- Add unique constraint to prevent duplicate connections
ALTER TABLE public.workflow_connections
  ADD CONSTRAINT unique_connection UNIQUE (source_node_id, target_node_id, source_handle);

-- Enable Row Level Security
ALTER TABLE public.workflow_connections ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Same as workflows
-- Select policy: any authenticated user can view all connections
CREATE POLICY "Authenticated users can view workflow connections"
  ON public.workflow_connections
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert policy: authenticated users can create connections
CREATE POLICY "Authenticated users can create workflow connections"
  ON public.workflow_connections
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Delete policy: authenticated users can delete connections
CREATE POLICY "Authenticated users can delete workflow connections"
  ON public.workflow_connections
  FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_workflow_connections_workflow_id ON public.workflow_connections(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_connections_source_node_id ON public.workflow_connections(source_node_id);
CREATE INDEX IF NOT EXISTS idx_workflow_connections_target_node_id ON public.workflow_connections(target_node_id);


