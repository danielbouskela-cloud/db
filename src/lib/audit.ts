/**
 * Audit Logging Utility
 *
 * Provides helper functions for creating and querying audit logs.
 * Should be used by all Server Actions that mutate data.
 *
 * @example
 * ```typescript
 * // In a Server Action
 * await createAuditLog(supabase, {
 *   entityType: 'client',
 *   entityId: client.id,
 *   action: 'create',
 *   userId: user.id,
 *   newData: client,
 *   details: 'Cliente criado',
 * });
 * ```
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import type { AuditAction, AuditEntityType, AuditLog, CreateAuditLogParams } from '@/types/audit';
import { logger } from '@/lib/logger';

/**
 * Creates an audit log entry in the database.
 *
 * This function is designed to be non-blocking and will not throw errors.
 * Audit failures are logged but don't break the main operation.
 *
 * @param supabase - The Supabase client instance
 * @param params - The audit log parameters
 */
export async function createAuditLog(
  supabase: SupabaseClient<Database>,
  params: CreateAuditLogParams
): Promise<void> {
  try {
    type Json = Database['public']['Tables']['audit_logs']['Insert']['old_data'];

    const insertData: Database['public']['Tables']['audit_logs']['Insert'] = {
      entity_type: params.entityType,
      entity_id: params.entityId,
      action: params.action,
      user_id: params.userId,
      old_data: (params.oldData as Json) ?? null,
      new_data: (params.newData as Json) ?? null,
      details: params.details ?? null,
    };

    const { error } = await supabase.from('audit_logs').insert(insertData);

    if (error) {
      logger.error({ error, params }, 'Failed to create audit log');
    }
  } catch (err) {
    // Don't throw - audit failures shouldn't break operations
    logger.error({ err, params }, 'Exception creating audit log');
  }
}

/**
 * Retrieves audit logs for a specific entity.
 *
 * @param supabase - The Supabase client instance
 * @param entityType - The type of entity
 * @param entityId - The ID of the entity
 * @returns Array of audit log entries, newest first
 */
export async function getAuditLogs(
  supabase: SupabaseClient<Database>,
  entityType: AuditEntityType,
  entityId: string
): Promise<AuditLog[]> {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error({ error, entityType, entityId }, 'Failed to fetch audit logs');
      return [];
    }

    return (data as AuditLog[]) ?? [];
  } catch (err) {
    logger.error({ err, entityType, entityId }, 'Exception fetching audit logs');
    return [];
  }
}

/**
 * Helper to generate a human-readable audit detail message.
 *
 * @param action - The action performed
 * @param entityType - The type of entity
 * @param entityName - Optional name/identifier of the entity
 */
export function generateAuditDetails(
  action: AuditAction,
  entityType: AuditEntityType,
  entityName?: string
): string {
  const entityLabels: Record<AuditEntityType, string> = {
    user: 'Usuário',
    seller: 'Vendedor',
    product: 'Produto',
    client: 'Cliente',
    order: 'Pedido',
  };

  const actionLabels: Record<AuditAction, string> = {
    create: 'criado',
    update: 'atualizado',
    delete: 'excluído',
    status_change: 'teve status alterado',
  };

  const entity = entityLabels[entityType];
  const actionText = actionLabels[action];

  if (entityName) {
    return `${entity} "${entityName}" ${actionText}`;
  }

  return `${entity} ${actionText}`;
}
