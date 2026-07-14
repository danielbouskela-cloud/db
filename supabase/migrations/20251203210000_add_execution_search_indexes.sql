-- Migration: Add indexes for execution history search and pagination
-- Description: Adds GIN index for CNPJ search and composite index for efficient pagination

-- Enable pg_trgm extension for trigram-based text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create index for efficient CNPJ search on JSONB field
-- Uses GIN for text pattern matching on input_context->>'cnpj'
CREATE INDEX IF NOT EXISTS idx_workflow_executions_cnpj 
ON public.workflow_executions 
USING gin ((input_context->>'cnpj') gin_trgm_ops);

-- Create composite index for efficient pagination by workflow
-- Covers WHERE workflow_id = ? ORDER BY created_at DESC queries
CREATE INDEX IF NOT EXISTS idx_workflow_executions_workflow_created 
ON public.workflow_executions (workflow_id, created_at DESC);

-- Create index for decision filtering on output_decision->>'decision'
CREATE INDEX IF NOT EXISTS idx_workflow_executions_decision
ON public.workflow_executions 
USING btree ((output_decision->>'decision'));

-- Add comment for documentation
COMMENT ON INDEX idx_workflow_executions_cnpj IS 'GIN index for fast ILIKE search on CNPJ field in input_context';
COMMENT ON INDEX idx_workflow_executions_workflow_created IS 'Composite index for pagination queries ordered by created_at';
COMMENT ON INDEX idx_workflow_executions_decision IS 'B-tree index for filtering by decision type';

