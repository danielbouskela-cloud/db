/**
 * Credit Workflow Test Endpoint
 * POST /api/credit/[workflowId]/test
 *
 * Executes a credit workflow in test mode.
 * Allows execution of draft workflows for testing.
 * Requires authentication (via Cayena token).
 */

import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { logger } from '@/lib/logger';
import { z } from 'zod';
import { AUTH_TOKEN_KEY } from '@/lib/auth/cayena-auth';
import {
  executeWorkflow,
  validateWorkflow,
  type ExecutableWorkflow,
  type WorkflowNode,
  type WorkflowConnection,
  type NodeConfig,
} from '@/lib/credit-engine';
import type { Tables, Json } from '@/lib/supabase/database.types';

// Request body schema
const testRequestSchema = z.object({
  context: z.record(z.string(), z.unknown()).default({}),
});

// Helper to convert DB node to engine node
function convertDbNodeToEngineNode(dbNode: Tables<'workflow_nodes'>): WorkflowNode {
  return {
    id: dbNode.id,
    type: dbNode.type,
    label: dbNode.label,
    position_x: dbNode.position_x,
    position_y: dbNode.position_y,
    config: (dbNode.config || {}) as NodeConfig,
  };
}

// Helper to convert DB connection to engine connection
function convertDbConnectionToEngineConnection(
  dbConn: Tables<'workflow_connections'>
): WorkflowConnection {
  return {
    id: dbConn.id,
    source_node_id: dbConn.source_node_id,
    target_node_id: dbConn.target_node_id,
    source_handle: dbConn.source_handle,
  };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workflowId: string }> }
) {
  const startTime = Date.now();
  const { workflowId } = await params;

  try {
    // Check authentication via Cayena token cookie
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(AUTH_TOKEN_KEY)?.value;

    if (!accessToken) {
      return Response.json(
        { error: 'Authentication required', code: 'UNAUTHENTICATED' },
        { status: 401 }
      );
    }

    // Use service role client for database operations
    const supabase = getServiceRoleClient();

    // Parse and validate request body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: 'Invalid JSON body', code: 'INVALID_JSON' }, { status: 400 });
    }

    const parseResult = testRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return Response.json(
        {
          error: 'Invalid request body',
          code: 'INVALID_CONTEXT',
          details: parseResult.error.issues,
        },
        { status: 400 }
      );
    }

    const { context: inputContext } = parseResult.data;

    // Fetch workflow (test mode allows any status)
    const { data: workflow, error: workflowError } = await supabase
      .from('workflows')
      .select('*')
      .eq('id', workflowId)
      .single();

    if (workflowError) {
      if (workflowError.code === 'PGRST116') {
        return Response.json(
          { error: 'Workflow not found', code: 'WORKFLOW_NOT_FOUND' },
          { status: 404 }
        );
      }
      logger.error({ error: workflowError }, 'Failed to fetch workflow');
      return Response.json(
        { error: 'Failed to fetch workflow', code: 'DB_ERROR' },
        { status: 500 }
      );
    }

    // Fetch nodes
    const { data: nodes, error: nodesError } = await supabase
      .from('workflow_nodes')
      .select('*')
      .eq('workflow_id', workflowId);

    if (nodesError) {
      logger.error({ error: nodesError }, 'Failed to fetch nodes');
      return Response.json(
        { error: 'Failed to fetch workflow nodes', code: 'DB_ERROR' },
        { status: 500 }
      );
    }

    // Fetch connections
    const { data: connections, error: connectionsError } = await supabase
      .from('workflow_connections')
      .select('*')
      .eq('workflow_id', workflowId);

    if (connectionsError) {
      logger.error({ error: connectionsError }, 'Failed to fetch connections');
      return Response.json(
        { error: 'Failed to fetch workflow connections', code: 'DB_ERROR' },
        { status: 500 }
      );
    }

    // Build executable workflow
    const executableWorkflow: ExecutableWorkflow = {
      id: workflow.id,
      name: workflow.name,
      status: workflow.status,
      nodes: (nodes || []).map(convertDbNodeToEngineNode),
      connections: (connections || []).map(convertDbConnectionToEngineConnection),
    };

    // Validate workflow structure
    const validation = validateWorkflow(executableWorkflow);
    if (!validation.valid) {
      return Response.json(
        {
          error: 'Invalid workflow configuration',
          code: 'INVALID_WORKFLOW',
          details: validation.errors,
          isTest: true,
        },
        { status: 422 }
      );
    }

    // Create execution record (marked as test)
    const { data: execution, error: execCreateError } = await supabase
      .from('workflow_executions')
      .insert({
        workflow_id: workflowId,
        status: 'running',
        input_context: {
          ...inputContext,
          __isTest: true,
        } as Json,
      })
      .select()
      .single();

    if (execCreateError) {
      logger.error({ error: execCreateError }, 'Failed to create execution record');
      return Response.json(
        { error: 'Failed to create execution record', code: 'DB_ERROR' },
        { status: 500 }
      );
    }

    // Execute workflow with real bureau APIs
    const result = await executeWorkflow(
      executableWorkflow,
      inputContext as Record<string, unknown>,
      execution.id,
      { useMockBureaus: false }
    );

    // Update execution record with result
    const durationMs = Date.now() - startTime;

    if (result.success) {
      await supabase
        .from('workflow_executions')
        .update({
          status: 'completed',
          output_decision: result.decision as unknown as Json,
          trace: result.trace as unknown as Json,
          duration_ms: durationMs,
        })
        .eq('id', execution.id);

      return Response.json({
        ...result.decision,
        executionId: execution.id,
        trace: result.trace,
        durationMs,
        isTest: true,
      });
    } else {
      await supabase
        .from('workflow_executions')
        .update({
          status: 'failed',
          error_message: result.error,
          trace: (result.trace || []) as unknown as Json,
          duration_ms: durationMs,
        })
        .eq('id', execution.id);

      return Response.json(
        {
          error: result.error,
          code: result.code,
          executionId: execution.id,
          trace: result.trace,
          durationMs,
          isTest: true,
        },
        { status: 422 }
      );
    }
  } catch (error) {
    logger.error({ error, workflowId }, 'Unexpected error executing test workflow');
    return Response.json(
      { error: 'Internal server error', code: 'INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}
