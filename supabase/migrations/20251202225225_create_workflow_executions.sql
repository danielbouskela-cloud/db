-- Migration: Create workflow_executions table
-- Description: Logs API calls and execution traces for workflows

-- Create execution status enum
CREATE TYPE public.execution_status AS ENUM ('running', 'completed', 'failed');

-- Create workflow_executions table
CREATE TABLE public.workflow_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID REFERENCES public.workflows(id) ON DELETE SET NULL,
  status public.execution_status DEFAULT 'running'::public.execution_status NOT NULL,
  input_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  output_decision JSONB,
  trace JSONB DEFAULT '[]'::jsonb NOT NULL,
  duration_ms INTEGER,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE public.workflow_executions ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can SELECT all executions
CREATE POLICY "Authenticated users can select workflow executions"
ON public.workflow_executions
FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: Authenticated users can INSERT executions
CREATE POLICY "Authenticated users can insert workflow executions"
ON public.workflow_executions
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Policy: System can update executions (for completing execution)
CREATE POLICY "Authenticated users can update workflow executions"
ON public.workflow_executions
FOR UPDATE
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- Create indexes for common queries
CREATE INDEX idx_workflow_executions_workflow_id ON public.workflow_executions (workflow_id);
CREATE INDEX idx_workflow_executions_created_at ON public.workflow_executions (created_at DESC);
CREATE INDEX idx_workflow_executions_status ON public.workflow_executions (status);

-- Add comment for documentation
COMMENT ON TABLE public.workflow_executions IS 'Logs all workflow API executions with traces for debugging';
COMMENT ON COLUMN public.workflow_executions.trace IS 'Array of node execution steps: [{nodeId, type, input, output, durationMs}]';

