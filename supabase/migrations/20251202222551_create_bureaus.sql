-- Create bureaus table for credit engine
-- Stores bureau configurations with response field definitions

-- Create bureaus table
CREATE TABLE IF NOT EXISTS public.bureaus (
  id TEXT PRIMARY KEY, -- e.g., 'serasa', 'spc'
  name TEXT NOT NULL,
  description TEXT,
  response_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add comments for documentation
COMMENT ON TABLE public.bureaus IS 'Credit bureau configurations with response field definitions';
COMMENT ON COLUMN public.bureaus.id IS 'Unique identifier slug (e.g., serasa, spc)';
COMMENT ON COLUMN public.bureaus.response_fields IS 'Array of {name, type, example} defining bureau response structure';

-- Enable Row Level Security
ALTER TABLE public.bureaus ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Bureaus are config data - authenticated users can only SELECT
-- Select policy: any authenticated user can view all bureaus
CREATE POLICY "Authenticated users can view bureaus"
  ON public.bureaus
  FOR SELECT
  TO authenticated
  USING (true);

-- Note: INSERT/UPDATE/DELETE policies intentionally not created
-- Bureau management is admin-only and will be done via direct database access or admin API in future

-- Create index for active bureaus
CREATE INDEX IF NOT EXISTS idx_bureaus_is_active ON public.bureaus(is_active) WHERE is_active = true;


