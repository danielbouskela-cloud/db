# Milestone A: Audit - Backlog

## Feature Story

**Como** administrador do sistema OMS,
**Quero** ter um registro completo de todas as alterações feitas em qualquer entidade,
**Para que** eu possa rastrear quem fez o quê, quando, e auditar problemas ou disputas.

---

## Acceptance Criteria

### AC1: Tabela audit_logs existe e funciona
- [ ] Tabela `audit_logs` criada com campos: id, entity_type, entity_id, action, user_id, changes (JSONB), created_at
- [ ] Tipo enum `audit_action` criado: 'create', 'update', 'delete', 'status_change'
- [ ] Tipo enum `audit_entity_type` criado para entidades suportadas

### AC2: Função de trigger genérica disponível
- [ ] Função `log_audit_event()` pode ser usada em qualquer tabela
- [ ] Captura automaticamente OLD e NEW values
- [ ] Registra o `auth.uid()` como user_id

### AC3: RLS protege os logs de auditoria
- [ ] Apenas usuários autenticados podem ver logs
- [ ] Admins podem ver todos os logs
- [ ] Outros usuários podem ver logs de suas próprias ações

### AC4: Page de auditoria funciona
- [ ] Rota `/auditoria` renderiza corretamente
- [ ] Timeline exibe logs ordenados por data (mais recente primeiro)
- [ ] Filtros funcionam: por entidade, por ação, busca por usuário
- [ ] Cards de contagem por entidade são clicáveis

### AC5: Alterações são registradas corretamente
- [ ] Field `changes` mostra `{ field: { from, to } }` para updates
- [ ] Status changes mostram badge visual do antes/depois
- [ ] Timestamps formatados em pt-BR

---

## Technical Tasks

### Task 1: Migration - Criar tipos e tabela audit_logs
**Arquivo:** `supabase/migrations/[timestamp]_create_audit_logs.sql`

```sql
-- Enums
CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'status_change');
CREATE TYPE audit_entity_type AS ENUM ('order', 'client', 'seller', 'product', 'user');

-- Table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type audit_entity_type NOT NULL,
  entity_id UUID NOT NULL,
  action audit_action NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  changes JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
```

### Task 2: Migration - Criar função de trigger
**Arquivo:** Mesmo arquivo da Task 1

```sql
CREATE OR REPLACE FUNCTION log_audit_event()
RETURNS TRIGGER AS $$
DECLARE
  changes_json JSONB := '{}';
  action_type audit_action;
  entity audit_entity_type;
BEGIN
  -- Determine action
  IF TG_OP = 'INSERT' THEN
    action_type := 'create';
  ELSIF TG_OP = 'UPDATE' THEN
    action_type := 'update';
  ELSIF TG_OP = 'DELETE' THEN
    action_type := 'delete';
  END IF;
  
  -- Entity type from table name (must be set via trigger)
  entity := TG_ARGV[0]::audit_entity_type;
  
  -- Build changes JSON
  IF TG_OP = 'UPDATE' THEN
    SELECT jsonb_object_agg(key, jsonb_build_object('from', old_val, 'to', new_val))
    INTO changes_json
    FROM (
      SELECT key, 
             old_data.value as old_val,
             new_data.value as new_val
      FROM jsonb_each(to_jsonb(OLD)) as old_data(key, value)
      JOIN jsonb_each(to_jsonb(NEW)) as new_data(key, value) USING (key)
      WHERE old_data.value IS DISTINCT FROM new_data.value
        AND key NOT IN ('updated_at')
    ) as diff;
  END IF;

  INSERT INTO audit_logs (entity_type, entity_id, action, user_id, changes)
  VALUES (
    entity,
    COALESCE(NEW.id, OLD.id),
    action_type,
    auth.uid(),
    changes_json
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Task 3: Migration - RLS Policies
**Arquivo:** Mesmo arquivo da Task 1

```sql
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Authenticated users can view all logs (read-only table)
CREATE POLICY "Authenticated users can view audit logs"
  ON audit_logs
  FOR SELECT
  TO authenticated
  USING (true);

-- No one can modify audit logs directly
-- (only the trigger function can insert, via SECURITY DEFINER)
```

### Task 4: Seed - Dados de exemplo
**Arquivo:** `supabase/seed.sql` (append)

```sql
-- Audit logs will be auto-created by triggers
-- No manual seeding needed for this table
```

### Task 5: Server Action - getAuditLogs
**Arquivo:** `src/actions/audit.ts`

```typescript
'use server';

export async function getAuditLogs(filters?: {
  entityType?: string;
  action?: string;
  limit?: number;
}): Promise<ActionResult<AuditLog[]>>
```

### Task 6: Server Action - getEntityAuditHistory
**Arquivo:** `src/actions/audit.ts`

```typescript
export async function getEntityAuditHistory(
  entityType: string,
  entityId: string
): Promise<ActionResult<AuditLog[]>>
```

### Task 7: Types - Audit types
**Arquivo:** `src/types/audit.ts`

```typescript
export type AuditAction = 'create' | 'update' | 'delete' | 'status_change';
export type AuditEntityType = 'order' | 'client' | 'seller' | 'product' | 'user';

export interface AuditLog {
  id: string;
  entityType: AuditEntityType;
  entityId: string;
  action: AuditAction;
  userId: string | null;
  changes: Record<string, { from: unknown; to: unknown }>;
  createdAt: string;
  // Joined data
  user?: {
    displayName: string;
    initials: string;
  };
}
```

### Task 8: Page - /auditoria
**Arquivo:** `src/app/(protected)/auditoria/page.tsx`

- Server Component que busca logs
- Componentes de filtro (EntityFilter, ActionFilter, Search)
- Cards de stats por entidade
- Timeline de logs com formatação

### Task 9: Component - AuditTimeline
**Arquivo:** `src/components/features/audit/audit-timeline.tsx`

- Lista vertical de logs
- Cada item mostra: avatar do user, ação, entidade, timestamp
- Para updates: mostra changes com from → to
- Para status_change: mostra badges coloridos

### Task 10: E2E Test - Audit Page
**Arquivo:** `tests/oms/audit.spec.ts`

```typescript
test('audit page loads and shows logs', async ({ page }) => {
  // Login as admin
  // Navigate to /oms/audit
  // Verify timeline is visible
  // Filter by entity type
  // Verify filtered results
});
```

---

## Definition of Done

- [ ] Migration aplicada com sucesso
- [ ] Tipos TypeScript gerados (`npm run types`)
- [ ] Server Actions implementadas e testadas
- [ ] Page renderiza sem erros
- [ ] Filtros funcionam corretamente
- [ ] E2E test passa
- [ ] Código commitado na branch feature

---

## Notes

- Esta é a fundação para auditoria de todo o sistema
- A função `log_audit_event()` será reutilizada em todas as outras tabelas
- O campo `changes` usa JSONB para flexibilidade
- RLS é permissivo para leitura (audit logs devem ser transparentes)
- Nenhum DELETE direto é permitido em audit_logs
