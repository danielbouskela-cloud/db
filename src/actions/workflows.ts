'use server';

/**
 * Workflow Server Actions
 * CRUD operations for credit engine workflows
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { revalidatePath } from 'next/cache';
import {
  createWorkflowSchema,
  updateWorkflowSchema,
  workflowIdSchema,
  type CreateWorkflowInput,
  type UpdateWorkflowInput,
} from '@/lib/schemas/workflow';
import type { Tables } from '@/lib/supabase/database.types';

// ============================================
// TYPES
// ============================================

type Workflow = Tables<'workflows'>;
type Bureau = Tables<'bureaus'>;

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET WORKFLOWS
// ============================================

/**
 * List all workflows, ordered by updated_at desc
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function getWorkflows(): Promise<ActionResult<Workflow[]>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('workflows')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      logger.error({ error, context: 'getWorkflows' }, 'Failed to fetch workflows');
      return { success: false, error: 'Erro ao buscar workflows', code: 500 };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    logger.error({ error, context: 'getWorkflows' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET WORKFLOW BY ID
// ============================================

/**
 * Get a single workflow by ID
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function getWorkflowById(id: string): Promise<ActionResult<Workflow>> {
  try {
    // Validate input
    const validationResult = workflowIdSchema.safeParse(id);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    const { data, error } = await supabase.from('workflows').select('*').eq('id', id).single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Workflow não encontrado', code: 404 };
      }
      logger.error({ error, context: 'getWorkflowById' }, 'Failed to fetch workflow');
      return { success: false, error: 'Erro ao buscar workflow', code: 500 };
    }

    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'getWorkflowById' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE WORKFLOW
// ============================================

/**
 * Create a new workflow with name and description
 * Status defaults to 'draft'
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function createWorkflow(input: CreateWorkflowInput): Promise<ActionResult<Workflow>> {
  try {
    // Validate input
    const validationResult = createWorkflowSchema.safeParse(input);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('workflows')
      .insert({
        name: validationResult.data.name,
        description: validationResult.data.description ?? null,
        status: 'draft',
        created_by: null, // User ID from Cayena OAuth not linked to Supabase
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'createWorkflow' }, 'Failed to create workflow');
      return { success: false, error: 'Erro ao criar workflow', code: 500 };
    }

    revalidatePath('/');
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'createWorkflow' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE WORKFLOW
// ============================================

/**
 * Update workflow name, description, or status
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function updateWorkflow(
  id: string,
  input: UpdateWorkflowInput
): Promise<ActionResult<Workflow>> {
  try {
    // Validate ID
    const idValidation = workflowIdSchema.safeParse(id);
    if (!idValidation.success) {
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    // Validate input
    const validationResult = updateWorkflowSchema.safeParse(input);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    // Build update object (only include defined fields)
    const updateData: Record<string, unknown> = {};
    if (validationResult.data.name !== undefined) {
      updateData.name = validationResult.data.name;
    }
    if (validationResult.data.description !== undefined) {
      updateData.description = validationResult.data.description;
    }
    if (validationResult.data.status !== undefined) {
      updateData.status = validationResult.data.status;
    }

    if (Object.keys(updateData).length === 0) {
      return { success: false, error: 'Nenhum campo para atualizar', code: 400 };
    }

    const { data, error } = await supabase
      .from('workflows')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Workflow não encontrado', code: 404 };
      }
      logger.error({ error, context: 'updateWorkflow' }, 'Failed to update workflow');
      return { success: false, error: 'Erro ao atualizar workflow', code: 500 };
    }

    revalidatePath('/');
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'updateWorkflow' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DUPLICATE WORKFLOW
// ============================================

/**
 * Duplicate a workflow with "(cópia)" suffix
 * New workflow has status 'draft'
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function duplicateWorkflow(id: string): Promise<ActionResult<Workflow>> {
  try {
    // Validate ID
    const idValidation = workflowIdSchema.safeParse(id);
    if (!idValidation.success) {
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    // Get original workflow
    const { data: original, error: fetchError } = await supabase
      .from('workflows')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return { success: false, error: 'Workflow não encontrado', code: 404 };
      }
      logger.error({ error: fetchError, context: 'duplicateWorkflow' }, 'Failed to fetch original');
      return { success: false, error: 'Erro ao buscar workflow original', code: 500 };
    }

    // Create copy
    const { data, error } = await supabase
      .from('workflows')
      .insert({
        name: `${original.name} (cópia)`,
        description: original.description,
        status: 'draft',
        created_by: null, // User ID from Cayena OAuth not linked to Supabase
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'duplicateWorkflow' }, 'Failed to duplicate workflow');
      return { success: false, error: 'Erro ao duplicar workflow', code: 500 };
    }

    // Note: In Milestone B, we'll also copy nodes and connections

    revalidatePath('/');
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'duplicateWorkflow' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE WORKFLOW
// ============================================

/**
 * Delete a workflow (hard delete for MVP)
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function deleteWorkflow(id: string): Promise<ActionResult<null>> {
  try {
    // Ensure id is a string (handle potential type coercion issues)
    const idString = String(id ?? '').trim();
    
    // Validate ID
    const idValidation = workflowIdSchema.safeParse(idString);
    if (!idValidation.success) {
      logger.error({ id, idString, context: 'deleteWorkflow' }, 'Invalid workflow ID');
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    const { error } = await supabase.from('workflows').delete().eq('id', idString);

    if (error) {
      logger.error({ error, context: 'deleteWorkflow' }, 'Failed to delete workflow');
      return { success: false, error: 'Erro ao excluir workflow', code: 500 };
    }

    revalidatePath('/');
    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'deleteWorkflow' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET BUREAUS
// ============================================

/**
 * List all active bureaus
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function getBureaus(): Promise<ActionResult<Bureau[]>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('bureaus')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) {
      logger.error({ error, context: 'getBureaus' }, 'Failed to fetch bureaus');
      return { success: false, error: 'Erro ao buscar bureaus', code: 500 };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    logger.error({ error, context: 'getBureaus' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
