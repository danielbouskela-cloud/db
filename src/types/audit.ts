/**
 * Audit Types
 *
 * Type definitions for the audit logging system.
 * Used by the createAuditLog helper and throughout the OMS.
 */

// Action types for audit logs
export type AuditAction = 'create' | 'update' | 'delete' | 'status_change';

// Entity types that can be audited
export type AuditEntityType = 'user' | 'seller' | 'product' | 'client' | 'order';

// Audit log entry (matches database schema)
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

// Parameters for creating an audit log
// Uses unknown for flexibility - the audit.ts helper will handle conversion
export interface CreateAuditLogParams {
  entityType: AuditEntityType;
  entityId: string;
  action: AuditAction;
  userId: string | null;
  oldData?: unknown;
  newData?: unknown;
  details?: string;
}

// Human-readable labels for UI display (Portuguese)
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

// Helper to format audit log for display
export function formatAuditAction(action: AuditAction): string {
  return AUDIT_ACTION_LABELS[action] || action;
}

export function formatAuditEntity(entityType: AuditEntityType): string {
  return AUDIT_ENTITY_LABELS[entityType] || entityType;
}
