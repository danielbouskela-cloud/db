'use server';

/**
 * Workflow Nodes Server Actions
 * CRUD operations for nodes and connections within workflows
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { revalidatePath } from 'next/cache';
import {
  createNodeSchema,
  updateNodeSchema,
  createConnectionSchema,
  nodeIdSchema,
  connectionIdSchema,
  type CreateNodeInput,
  type UpdateNodeInput,
  type CreateConnectionInput,
} from '@/lib/schemas/workflow-node';
import type { Tables, Json } from '@/lib/supabase/database.types';

// ============================================
// TYPES
// ============================================

type WorkflowNode = Tables<'workflow_nodes'>;
type WorkflowConnection = Tables<'workflow_connections'>;
type Workflow = Tables<'workflows'>;

interface WorkflowWithNodes extends Workflow {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
}

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET WORKFLOW WITH NODES
// ============================================

/**
 * Get a workflow with all its nodes and connections
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function getWorkflowWithNodes(
  workflowId: string
): Promise<ActionResult<WorkflowWithNodes>> {
  try {
    const supabase = await createClient();

    // Get workflow
    const { data: workflow, error: workflowError } = await supabase
      .from('workflows')
      .select('*')
      .eq('id', workflowId)
      .single();

    if (workflowError) {
      if (workflowError.code === 'PGRST116') {
        return { success: false, error: 'Workflow não encontrado', code: 404 };
      }
      logger.error(
        { error: workflowError, context: 'getWorkflowWithNodes' },
        'Failed to fetch workflow'
      );
      return { success: false, error: 'Erro ao buscar workflow', code: 500 };
    }

    // Get nodes
    const { data: nodes, error: nodesError } = await supabase
      .from('workflow_nodes')
      .select('*')
      .eq('workflow_id', workflowId)
      .order('created_at');

    if (nodesError) {
      logger.error({ error: nodesError, context: 'getWorkflowWithNodes' }, 'Failed to fetch nodes');
      return { success: false, error: 'Erro ao buscar nós', code: 500 };
    }

    // Get connections
    const { data: connections, error: connectionsError } = await supabase
      .from('workflow_connections')
      .select('*')
      .eq('workflow_id', workflowId);

    if (connectionsError) {
      logger.error(
        { error: connectionsError, context: 'getWorkflowWithNodes' },
        'Failed to fetch connections'
      );
      return { success: false, error: 'Erro ao buscar conexões', code: 500 };
    }

    return {
      success: true,
      data: {
        ...workflow,
        nodes: nodes || [],
        connections: connections || [],
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getWorkflowWithNodes' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE NODE
// ============================================

/**
 * Create a new node in a workflow
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function createNode(input: CreateNodeInput): Promise<ActionResult<WorkflowNode>> {
  try {
    // Validate input
    const validationResult = createNodeSchema.safeParse(input);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    const { workflowId, type, label, positionX, positionY, config } = validationResult.data;

    const { data, error } = await supabase
      .from('workflow_nodes')
      .insert({
        workflow_id: workflowId,
        type,
        label,
        position_x: positionX,
        position_y: positionY,
        config: (config || {}) as Json,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'createNode' }, 'Failed to create node');
      return { success: false, error: 'Erro ao criar nó', code: 500 };
    }

    revalidatePath(`/credit-engine/${workflowId}/edit`);
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'createNode' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE NODE
// ============================================

/**
 * Update a node's label, position, or config
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function updateNode(
  nodeId: string,
  input: UpdateNodeInput
): Promise<ActionResult<WorkflowNode>> {
  try {
    // Validate ID
    const idValidation = nodeIdSchema.safeParse(nodeId);
    if (!idValidation.success) {
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    // Validate input
    const validationResult = updateNodeSchema.safeParse(input);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    // Build update object
    const updateData: Record<string, unknown> = {};
    if (validationResult.data.label !== undefined) {
      updateData.label = validationResult.data.label;
    }
    if (validationResult.data.positionX !== undefined) {
      updateData.position_x = validationResult.data.positionX;
    }
    if (validationResult.data.positionY !== undefined) {
      updateData.position_y = validationResult.data.positionY;
    }
    if (validationResult.data.config !== undefined) {
      updateData.config = validationResult.data.config;
    }

    if (Object.keys(updateData).length === 0) {
      return { success: false, error: 'Nenhum campo para atualizar', code: 400 };
    }

    const { data, error } = await supabase
      .from('workflow_nodes')
      .update(updateData)
      .eq('id', nodeId)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Nó não encontrado', code: 404 };
      }
      logger.error({ error, context: 'updateNode' }, 'Failed to update node');
      return { success: false, error: 'Erro ao atualizar nó', code: 500 };
    }

    revalidatePath(`/credit-engine/${data.workflow_id}/edit`);
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'updateNode' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE NODE
// ============================================

/**
 * Delete a node (connections auto-cascade)
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function deleteNode(nodeId: string): Promise<ActionResult<null>> {
  try {
    // Validate ID
    const idValidation = nodeIdSchema.safeParse(nodeId);
    if (!idValidation.success) {
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    // Get node's workflow ID for revalidation
    const { data: node } = await supabase
      .from('workflow_nodes')
      .select('workflow_id')
      .eq('id', nodeId)
      .single();

    const { error } = await supabase.from('workflow_nodes').delete().eq('id', nodeId);

    if (error) {
      logger.error({ error, context: 'deleteNode' }, 'Failed to delete node');
      return { success: false, error: 'Erro ao excluir nó', code: 500 };
    }

    if (node) {
      revalidatePath(`/credit-engine/${node.workflow_id}/edit`);
    }
    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'deleteNode' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE CONNECTION
// ============================================

/**
 * Create a connection between two nodes
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function createConnection(
  input: CreateConnectionInput
): Promise<ActionResult<WorkflowConnection>> {
  try {
    // Validate input
    const validationResult = createConnectionSchema.safeParse(input);
    if (!validationResult.success) {
      return { success: false, error: validationResult.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    const { workflowId, sourceNodeId, targetNodeId, sourceHandle } = validationResult.data;

    const { data, error } = await supabase
      .from('workflow_connections')
      .insert({
        workflow_id: workflowId,
        source_node_id: sourceNodeId,
        target_node_id: targetNodeId,
        source_handle: sourceHandle || null,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'Conexão já existe', code: 409 };
      }
      logger.error({ error, context: 'createConnection' }, 'Failed to create connection');
      return { success: false, error: 'Erro ao criar conexão', code: 500 };
    }

    revalidatePath(`/credit-engine/${workflowId}/edit`);
    return { success: true, data };
  } catch (error) {
    logger.error({ error, context: 'createConnection' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE CONNECTION
// ============================================

/**
 * Delete a connection
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function deleteConnection(connectionId: string): Promise<ActionResult<null>> {
  try {
    // Validate ID
    const idValidation = connectionIdSchema.safeParse(connectionId);
    if (!idValidation.success) {
      return { success: false, error: idValidation.error.issues[0].message, code: 400 };
    }

    const supabase = await createClient();

    // Get connection's workflow ID for revalidation
    const { data: connection } = await supabase
      .from('workflow_connections')
      .select('workflow_id')
      .eq('id', connectionId)
      .single();

    const { error } = await supabase.from('workflow_connections').delete().eq('id', connectionId);

    if (error) {
      logger.error({ error, context: 'deleteConnection' }, 'Failed to delete connection');
      return { success: false, error: 'Erro ao excluir conexão', code: 500 };
    }

    if (connection) {
      revalidatePath(`/credit-engine/${connection.workflow_id}/edit`);
    }
    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'deleteConnection' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// BATCH SAVE WORKFLOW
// ============================================

interface SaveWorkflowInput {
  workflowId: string;
  nodes: Array<{
    id?: string;
    tempId?: string;
    type: 'start' | 'bureau' | 'logic' | 'decision';
    label: string;
    positionX: number;
    positionY: number;
    config?: Record<string, unknown>;
  }>;
  connections: Array<{
    id?: string;
    sourceNodeId: string;
    targetNodeId: string;
    sourceHandle?: 'true' | 'false' | null;
  }>;
  deletedNodeIds?: string[];
  deletedConnectionIds?: string[];
}

/**
 * Batch save all nodes and connections for a workflow
 * Handles creates, updates, and deletes in one operation
 * Note: Auth is handled at the proxy level with Cayena OAuth
 */
export async function saveWorkflowNodes(
  input: SaveWorkflowInput
): Promise<ActionResult<{ nodes: WorkflowNode[]; connections: WorkflowConnection[] }>> {
  try {
    const supabase = await createClient();

    const {
      workflowId,
      nodes,
      connections,
      deletedNodeIds = [],
      deletedConnectionIds = [],
    } = input;

    // Delete removed connections first
    if (deletedConnectionIds.length > 0) {
      const { error: deleteConnError } = await supabase
        .from('workflow_connections')
        .delete()
        .in('id', deletedConnectionIds);

      if (deleteConnError) {
        logger.error(
          { error: deleteConnError, context: 'saveWorkflowNodes' },
          'Failed to delete connections'
        );
        return { success: false, error: 'Erro ao excluir conexões', code: 500 };
      }
    }

    // Delete removed nodes (connections will cascade)
    if (deletedNodeIds.length > 0) {
      const { error: deleteNodeError } = await supabase
        .from('workflow_nodes')
        .delete()
        .in('id', deletedNodeIds);

      if (deleteNodeError) {
        logger.error(
          { error: deleteNodeError, context: 'saveWorkflowNodes' },
          'Failed to delete nodes'
        );
        return { success: false, error: 'Erro ao excluir nós', code: 500 };
      }
    }

    // Map to track temp IDs to real IDs
    const idMap = new Map<string, string>();

    // Process nodes: update existing, create new
    const savedNodes: WorkflowNode[] = [];

    for (const node of nodes) {
      if (node.id && !node.id.startsWith('temp-')) {
        // Update existing node
        const { data, error } = await supabase
          .from('workflow_nodes')
          .update({
            label: node.label,
            position_x: node.positionX,
            position_y: node.positionY,
            config: (node.config || {}) as Json,
          })
          .eq('id', node.id)
          .select()
          .single();

        if (error) {
          logger.error({ error, context: 'saveWorkflowNodes' }, 'Failed to update node');
          return { success: false, error: 'Erro ao atualizar nó', code: 500 };
        }
        savedNodes.push(data);
        idMap.set(node.id, data.id);
      } else {
        // Create new node
        const { data, error } = await supabase
          .from('workflow_nodes')
          .insert({
            workflow_id: workflowId,
            type: node.type,
            label: node.label,
            position_x: node.positionX,
            position_y: node.positionY,
            config: (node.config || {}) as Json,
          })
          .select()
          .single();

        if (error) {
          logger.error({ error, context: 'saveWorkflowNodes' }, 'Failed to create node');
          return { success: false, error: 'Erro ao criar nó', code: 500 };
        }
        savedNodes.push(data);
        // Map temp ID to real ID
        const tempId = node.tempId || node.id || `temp-${savedNodes.length}`;
        idMap.set(tempId, data.id);
      }
    }

    // Delete all existing connections and recreate
    // (simpler than trying to diff connections)
    await supabase
      .from('workflow_connections')
      .delete()
      .eq('workflow_id', workflowId)
      .not('id', 'in', `(${deletedConnectionIds.join(',')})`);

    // Create connections with resolved IDs
    const savedConnections: WorkflowConnection[] = [];

    for (const conn of connections) {
      const sourceId = idMap.get(conn.sourceNodeId) || conn.sourceNodeId;
      const targetId = idMap.get(conn.targetNodeId) || conn.targetNodeId;

      const { data, error } = await supabase
        .from('workflow_connections')
        .insert({
          workflow_id: workflowId,
          source_node_id: sourceId,
          target_node_id: targetId,
          source_handle: conn.sourceHandle || null,
        })
        .select()
        .single();

      if (error) {
        // Skip duplicate connections
        if (error.code !== '23505') {
          logger.error({ error, context: 'saveWorkflowNodes' }, 'Failed to create connection');
          return { success: false, error: 'Erro ao criar conexão', code: 500 };
        }
      } else {
        savedConnections.push(data);
      }
    }

    revalidatePath(`/credit-engine/${workflowId}/edit`);
    revalidatePath('/credit-engine');

    return {
      success: true,
      data: {
        nodes: savedNodes,
        connections: savedConnections,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'saveWorkflowNodes' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
