-- Seed data for Supabase preview branches
-- This file is run automatically when preview branches are created (if enabled in config.toml)
-- Add sample data here to populate preview environments for testing
--
-- Note: Auth is handled by Cayena OAuth, not Supabase Auth

DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- =====================================================
  -- CREDIT ENGINE: Bureaus Seed Data
  -- =====================================================
  INSERT INTO public.bureaus (id, name, description, response_fields, is_active) VALUES
    -- REAL INTEGRATION: Cayena Agregado (aggregates Serasa, Boa Vista, Quod)
    ('cayena_agregado', 'Cayena Agregado', 'Bureau agregador da Cayena - combina dados de Serasa, Boa Vista e Quod em uma única consulta',
     '[{"name": "cnpj", "type": "string", "example": "30034027000166"}, {"name": "scoreCayena", "type": "number", "example": 900}, {"name": "ratingCayena", "type": "string", "example": "B"}, {"name": "scoreBoaVista", "type": "number", "example": 697}, {"name": "ratingBoaVista", "type": "string", "example": "B"}, {"name": "scoreQuod", "type": "number", "example": -1}, {"name": "ratingQuod", "type": "string", "example": "NA"}, {"name": "suggestedLimit", "type": "number", "example": 2000}, {"name": "suggestedTerm", "type": "string", "example": "7-14 dias"}, {"name": "hasTriggers", "type": "boolean", "example": false}, {"name": "hasNegativeTriggers", "type": "boolean", "example": false}, {"name": "serasaScore", "type": "number", "example": 200}, {"name": "serasaHasNegative", "type": "boolean", "example": true}, {"name": "serasaNegativeCount", "type": "number", "example": 1}, {"name": "serasaNegativeBalance", "type": "number", "example": 534.82}, {"name": "companyName", "type": "string", "example": "EMPRESA LTDA"}, {"name": "companyStatus", "type": "string", "example": "SITUACAO DO CNPJ: ATIVA"}]'::jsonb,
     true)
  ON CONFLICT (id) DO NOTHING;

  -- =====================================================
  -- CREDIT ENGINE: Sample Workflows
  -- =====================================================
  -- Note: created_by is NULL as we use Cayena OAuth (not Supabase Auth)
  -- UUIDs follow v4 format: xxxxxxxx-xxxx-4xxx-[89ab]xxx-xxxxxxxxxxxx
  INSERT INTO public.workflows (id, name, description, status, created_by) VALUES
    ('a0000000-0000-4000-a000-000000000001', 'Análise Padrão', 'Workflow principal para análise de crédito de novos clientes', 'active', NULL),
    ('a0000000-0000-4000-a000-000000000002', 'Análise Premium', 'Análise aprofundada para clientes premium com múltiplos bureaus', 'active', NULL),
    ('a0000000-0000-4000-a000-000000000003', 'Análise PJ', 'Análise de crédito para pessoa jurídica', 'draft', NULL)
  ON CONFLICT (id) DO NOTHING;

  -- =====================================================
  -- WORKFLOW 1: Análise Padrão (SEQUENTIAL)
  -- Flow: Start → Serasa → SPC → Score Check → Restrictions Check → Decision
  -- =====================================================
  
  -- Nodes for Workflow 1
  INSERT INTO public.workflow_nodes (id, workflow_id, type, label, position_x, position_y, config) VALUES
    -- Start node
    ('b1000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000001', 'start', 'Início', 100, 250, '{}'),
    -- Bureau nodes (sequential)
    ('b1000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000001', 'bureau', 'Consulta Serasa', 300, 150, '{"bureauId": "serasa"}'),
    ('b1000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000001', 'bureau', 'Consulta SPC', 300, 350, '{"bureauId": "spc"}'),
    -- Logic nodes
    ('b1000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000001', 'logic', 'Score >= 700?', 550, 250, '{"conditions": [{"id": "c1", "field": "{{ $serasa.score }}", "operator": "greater_or_equal", "value": "700", "dataType": "number"}]}'),
    ('b1000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000001', 'logic', 'Tem restrições?', 800, 150, '{"conditions": [{"id": "c2", "field": "{{ $serasa.hasRestrictions }}", "operator": "equals", "value": "true", "dataType": "boolean"}]}'),
    -- Decision nodes
    ('b1000000-0000-4000-a000-000000000006', 'a0000000-0000-4000-a000-000000000001', 'decision', 'Aprovado', 1050, 80, '{"decisionType": "approved", "paymentMethods": ["pix", "boleto", "credit_card"], "limit": 50000, "paymentTerm": 30}'),
    ('b1000000-0000-4000-a000-000000000007', 'a0000000-0000-4000-a000-000000000001', 'decision', 'Análise Manual', 1050, 220, '{"decisionType": "pending"}'),
    ('b1000000-0000-4000-a000-000000000008', 'a0000000-0000-4000-a000-000000000001', 'decision', 'Negado', 800, 400, '{"decisionType": "denied"}')
  ON CONFLICT (id) DO NOTHING;

  -- Connections for Workflow 1 (SEQUENTIAL: Start → Serasa → SPC → Score check)
  INSERT INTO public.workflow_connections (id, workflow_id, source_node_id, target_node_id, source_handle) VALUES
    ('c1000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000002', NULL),
    ('c1000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000002', 'b1000000-0000-4000-a000-000000000003', NULL),
    ('c1000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000003', 'b1000000-0000-4000-a000-000000000004', NULL),
    ('c1000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000004', 'b1000000-0000-4000-a000-000000000005', 'true'),
    ('c1000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000004', 'b1000000-0000-4000-a000-000000000008', 'false'),
    ('c1000000-0000-4000-a000-000000000006', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000005', 'b1000000-0000-4000-a000-000000000007', 'true'),
    ('c1000000-0000-4000-a000-000000000007', 'a0000000-0000-4000-a000-000000000001', 'b1000000-0000-4000-a000-000000000005', 'b1000000-0000-4000-a000-000000000006', 'false')
  ON CONFLICT (id) DO NOTHING;

  -- =====================================================
  -- WORKFLOW 2: Análise Premium (SEQUENTIAL)
  -- =====================================================
  
  INSERT INTO public.workflow_nodes (id, workflow_id, type, label, position_x, position_y, config) VALUES
    ('b2000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000002', 'start', 'Início', 100, 300, '{}'),
    ('b2000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000002', 'bureau', 'Consulta Serasa', 300, 150, '{"bureauId": "serasa"}'),
    ('b2000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000002', 'bureau', 'Consulta Boa Vista', 300, 300, '{"bureauId": "boavista"}'),
    ('b2000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000002', 'bureau', 'Consulta Quod', 300, 450, '{"bureauId": "quod"}'),
    ('b2000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000002', 'logic', 'Score >= 800?', 550, 200, '{"conditions": [{"id": "c1", "field": "{{ $serasa.score }}", "operator": "greater_or_equal", "value": "800", "dataType": "number"}]}'),
    ('b2000000-0000-4000-a000-000000000006', 'a0000000-0000-4000-a000-000000000002', 'logic', 'Cadastro Positivo >= 750?', 550, 400, '{"conditions": [{"id": "c2", "field": "{{ $quod.positiveScore }}", "operator": "greater_or_equal", "value": "750", "dataType": "number"}]}'),
    ('b2000000-0000-4000-a000-000000000007', 'a0000000-0000-4000-a000-000000000002', 'logic', 'Cliente Prime?', 800, 200, '{"conditions": [{"id": "c3", "field": "{{ $boavista.segment }}", "operator": "equals", "value": "prime", "dataType": "string"}]}'),
    ('b2000000-0000-4000-a000-000000000008', 'a0000000-0000-4000-a000-000000000002', 'decision', 'Premium Aprovado', 1050, 100, '{"decisionType": "approved", "paymentMethods": ["pix", "boleto", "credit_card", "bank_transfer"], "limit": 200000, "paymentTerm": 45}'),
    ('b2000000-0000-4000-a000-000000000009', 'a0000000-0000-4000-a000-000000000002', 'decision', 'Aprovado Padrão', 1050, 250, '{"decisionType": "approved", "paymentMethods": ["pix", "boleto"], "limit": 75000, "paymentTerm": 30}'),
    ('b2000000-0000-4000-a000-000000000010', 'a0000000-0000-4000-a000-000000000002', 'decision', 'Análise Manual', 800, 450, '{"decisionType": "pending"}'),
    ('b2000000-0000-4000-a000-000000000011', 'a0000000-0000-4000-a000-000000000002', 'decision', 'Negado', 550, 550, '{"decisionType": "denied"}')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.workflow_connections (id, workflow_id, source_node_id, target_node_id, source_handle) VALUES
    ('c2000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000001', 'b2000000-0000-4000-a000-000000000002', NULL),
    ('c2000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000003', NULL),
    ('c2000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000003', 'b2000000-0000-4000-a000-000000000004', NULL),
    ('c2000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000004', 'b2000000-0000-4000-a000-000000000005', NULL),
    ('c2000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000005', 'b2000000-0000-4000-a000-000000000007', 'true'),
    ('c2000000-0000-4000-a000-000000000006', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000005', 'b2000000-0000-4000-a000-000000000006', 'false'),
    ('c2000000-0000-4000-a000-000000000007', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000007', 'b2000000-0000-4000-a000-000000000008', 'true'),
    ('c2000000-0000-4000-a000-000000000008', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000007', 'b2000000-0000-4000-a000-000000000009', 'false'),
    ('c2000000-0000-4000-a000-000000000009', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000006', 'b2000000-0000-4000-a000-000000000010', 'true'),
    ('c2000000-0000-4000-a000-000000000010', 'a0000000-0000-4000-a000-000000000002', 'b2000000-0000-4000-a000-000000000006', 'b2000000-0000-4000-a000-000000000011', 'false')
  ON CONFLICT (id) DO NOTHING;

  -- =====================================================
  -- WORKFLOW 3: Análise PJ (draft)
  -- =====================================================
  
  INSERT INTO public.workflow_nodes (id, workflow_id, type, label, position_x, position_y, config) VALUES
    ('b3000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000003', 'start', 'Início', 100, 250, '{}'),
    ('b3000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000003', 'bureau', 'Consulta Receita', 300, 150, '{"bureauId": "receita"}'),
    ('b3000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000003', 'bureau', 'Consulta Serasa PJ', 300, 350, '{"bureauId": "serasa"}'),
    ('b3000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000003', 'logic', 'CNPJ Ativo?', 550, 150, '{"conditions": [{"id": "c1", "field": "{{ $receita.situacao }}", "operator": "equals", "value": "ATIVA", "dataType": "string"}]}'),
    ('b3000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000003', 'logic', 'Capital >= 50k?', 550, 350, '{"conditions": [{"id": "c2", "field": "{{ $receita.capitalSocial }}", "operator": "greater_or_equal", "value": "50000", "dataType": "number"}]}'),
    ('b3000000-0000-4000-a000-000000000006', 'a0000000-0000-4000-a000-000000000003', 'decision', 'PJ Aprovado', 800, 150, '{"decisionType": "approved", "paymentMethods": ["boleto", "bank_transfer"], "limit": 100000, "paymentTerm": 28}'),
    ('b3000000-0000-4000-a000-000000000007', 'a0000000-0000-4000-a000-000000000003', 'decision', 'PJ Negado', 800, 400, '{"decisionType": "denied"}')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.workflow_connections (id, workflow_id, source_node_id, target_node_id, source_handle) VALUES
    ('c3000000-0000-4000-a000-000000000001', 'a0000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000001', 'b3000000-0000-4000-a000-000000000002', NULL),
    ('c3000000-0000-4000-a000-000000000002', 'a0000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000002', 'b3000000-0000-4000-a000-000000000003', NULL),
    -- Serasa PJ → CNPJ check
    ('c3000000-0000-4000-a000-000000000003', 'a0000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000004', NULL),
    -- CNPJ check → Capital check (true) / Negado (false)
    ('c3000000-0000-4000-a000-000000000004', 'a0000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000004', 'b3000000-0000-4000-a000-000000000005', 'true'),
    ('c3000000-0000-4000-a000-000000000005', 'a0000000-0000-4000-a000-000000000003', 'b3000000-0000-4000-a000-000000000004', 'b3000000-0000-4000-a000-000000000007', 'false')
    -- Note: Capital check connections not added yet (draft workflow)
  ON CONFLICT (id) DO NOTHING;
  
END $$;
