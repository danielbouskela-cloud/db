# Milestone A: Audit - Task Backlog

Generated: 2025-12-01
Total Tasks: 4

---

## Summary

| ID | Task | Status | Depends On |
|----|------|--------|------------|
| 1 | Create audit_logs table migration | pending | none |
| 2 | Create Audit Helper Utility | pending | 1 |
| 3 | Create Audit Types | pending | 1 |
| 4 | Add E2E Test for Audit | pending | 1, 2 |

---

## Task 1: Create audit_logs Table Migration

**Status:** pending
**Depends On:** none

#### Definition of Done
Migration creates `audit_logs` table with proper schema, RLS policies, and indexes.

#### SQL Schema
```sql
-- Audit logs table for tracking all entity changes
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,      -- 'user', 'seller', 'product', 'client', 'order'
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,           -- 'create', 'update', 'delete', 'status_change'
  user_id UUID REFERENCES auth.users(id),  -- NULL for system actions
  old_data JSONB,                 -- Previous state (for updates/deletes)
  new_data JSONB,                 -- New state (for creates/updates)
  details TEXT,                   -- Human-readable description
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Comment
COMMENT ON TABLE public.audit_logs IS 'Audit trail for all entity changes in OMS';

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can view all audit logs
CREATE POLICY "Authenticated users can view audit_logs"
  ON public.audit_logs FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can insert audit logs
CREATE POLICY "Authenticated users can insert audit_logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Indexes for common queries
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action);
```

#### Files
- `supabase/migrations/[timestamp]_create_audit_logs.sql`

#### Notes
⚠️ After creating migration, run `npm run db:reset` and `npm run types`

---

## Task 2: Create Audit Helper Utility

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
TypeScript utility in `src/lib/audit.ts` that provides:
- `createAuditLog()` function for Server Actions
- Type-safe parameters
- Integration with Supabase client

#### Implementation Guide

```typescript
// src/lib/audit.ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

export type AuditAction = 'create' | 'update' | 'delete' | 'status_change';
export type AuditEntityType = 'user' | 'seller' | 'product' | 'client' | 'order';

interface CreateAuditLogParams {
  entityType: AuditEntityType;
  entityId: string;
  action: AuditAction;
  userId: string | null;
  oldData?: Record<string, unknown> | null;
  newData?: Record<string, unknown> | null;
  details?: string;
}

export async function createAuditLog(
  supabase: SupabaseClient<Database>,
  params: CreateAuditLogParams
) {
  const { error } = await supabase.from('audit_logs').insert({
    entity_type: params.entityType,
    entity_id: params.entityId,
    action: params.action,
    user_id: params.userId,
    old_data: params.oldData ?? null,
    new_data: params.newData ?? null,
    details: params.details ?? null,
  });

  if (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw - audit failures shouldn't break operations
  }
}

// Helper to get audit logs for an entity
export async function getAuditLogs(
  supabase: SupabaseClient<Database>,
  entityType: AuditEntityType,
  entityId: string
) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch audit logs:', error);
    return [];
  }

  return data;
}
```

#### Files
- `src/lib/audit.ts`

---

## Task 3: Create Audit Types

**Status:** pending
**Depends On:** Task 1

#### Definition of Done
TypeScript types exported from `src/types/audit.ts`.

#### Implementation Guide

```typescript
// src/types/audit.ts
export type AuditAction = 'create' | 'update' | 'delete' | 'status_change';

export type AuditEntityType = 
  | 'user' 
  | 'seller' 
  | 'product' 
  | 'client' 
  | 'order';

export interface AuditLog {
  id: string;
  entity_type: AuditEntityType;
  entity_id: string;
  action: AuditAction;
  user_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  details: string | null;
  created_at: string;
}

// For display purposes
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  create: 'Criado',
  update: 'Atualizado',
  delete: 'Excluído',
  status_change: 'Status alterado',
};

export const AUDIT_ENTITY_LABELS: Record<AuditEntityType, string> = {
  user: 'Usuário',
  seller: 'Vendedor',
  product: 'Produto',
  client: 'Cliente',
  order: 'Pedido',
};
```

#### Files
- `src/types/audit.ts`

---

## Task 4: Add E2E Test for Audit Infrastructure

**Status:** pending
**Depends On:** Tasks 1, 2

#### Definition of Done
Playwright test verifies audit logging works correctly.

#### Test Cases
- Can create an audit log entry
- Can query audit logs by entity
- Audit logs have correct timestamps

#### Files
- `tests/audit.spec.ts`

---

## Test Checklist

- [ ] Migration runs without errors
- [ ] Types generated correctly
- [ ] createAuditLog function works
- [ ] getAuditLogs function returns entries
- [ ] RLS allows authenticated users to read/write
- [ ] Indexes improve query performance

