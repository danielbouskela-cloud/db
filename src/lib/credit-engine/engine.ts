/**
 * Workflow Execution Engine
 * Main engine that executes a credit workflow and returns a decision
 */

import type {
  ApprovedDecision,
  BureauNodeConfig,
  DecisionNodeConfig,
  DecisionResult,
  DeniedDecision,
  ExecutableWorkflow,
  ExecutionContext,
  ExecutionError,
  ExecutionResponse,
  ExecutionResult,
  LogicNodeConfig,
  NodeTraceEntry,
  WorkflowConnection,
  WorkflowNode,
  BureauResponse,
} from './types';
import { evaluateConditions, formatConditions } from './condition-evaluator';
import { callBureau } from './bureaus';

/**
 * Find the start node in a workflow
 */
function findStartNode(nodes: WorkflowNode[]): WorkflowNode | undefined {
  return nodes.find((node) => node.type === 'start');
}

/**
 * Find outgoing connections from a node
 */
function findOutgoingConnections(
  nodeId: string,
  connections: WorkflowConnection[],
  sourceHandle?: string | null
): WorkflowConnection[] {
  return connections.filter((conn) => {
    if (conn.source_node_id !== nodeId) return false;
    if (sourceHandle !== undefined && conn.source_handle !== sourceHandle) return false;
    return true;
  });
}

/**
 * Find a node by ID
 */
function findNodeById(nodeId: string, nodes: WorkflowNode[]): WorkflowNode | undefined {
  return nodes.find((node) => node.id === nodeId);
}

/**
 * Execute a start node
 */
function executeStartNode(node: WorkflowNode, context: ExecutionContext): NodeTraceEntry {
  const startTime = performance.now();

  return {
    nodeId: node.id,
    nodeLabel: node.label,
    type: 'start',
    input: { ...context.$context },
    durationMs: Math.round(performance.now() - startTime),
  };
}

/**
 * Execute a bureau node - calls real bureau API or mock
 */
async function executeBureauNode(
  node: WorkflowNode,
  context: ExecutionContext,
  useMock = false
): Promise<{ trace: NodeTraceEntry; context: ExecutionContext; error?: string }> {
  const startTime = performance.now();
  const config = node.config as BureauNodeConfig;
  const bureauId = config.bureauId;

  try {
    // Get bureau response (real or mock based on availability and flag)
    const bureauResponse: BureauResponse = await callBureau(
      bureauId,
      context.$context as Record<string, unknown>,
      useMock
    );

    // Add bureau data to context
    const updatedContext: ExecutionContext = {
      ...context,
      [`$${bureauId}`]: bureauResponse,
    };

    const trace: NodeTraceEntry = {
      nodeId: node.id,
      nodeLabel: node.label,
      type: 'bureau',
      bureauId,
      output: bureauResponse as unknown as Record<string, unknown>,
      durationMs: Math.round(performance.now() - startTime),
    };

    return { trace, context: updatedContext };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    const trace: NodeTraceEntry = {
      nodeId: node.id,
      nodeLabel: node.label,
      type: 'bureau',
      bureauId,
      output: { error: errorMessage },
      durationMs: Math.round(performance.now() - startTime),
    };

    return { trace, context, error: errorMessage };
  }
}

/**
 * Execute a logic node - evaluates conditions
 */
function executeLogicNode(
  node: WorkflowNode,
  context: ExecutionContext
): { trace: NodeTraceEntry; result: boolean } {
  const startTime = performance.now();
  const config = node.config as LogicNodeConfig;
  const conditions = config.conditions || [];
  const conditionLogic = config.conditionLogic || 'and';

  // Evaluate conditions with the specified logic (AND or OR)
  const result = evaluateConditions(conditions, context, conditionLogic);

  const trace: NodeTraceEntry = {
    nodeId: node.id,
    nodeLabel: node.label,
    type: 'logic',
    condition: formatConditions(conditions, conditionLogic),
    result,
    durationMs: Math.round(performance.now() - startTime),
  };

  return { trace, result };
}

/**
 * Execute a decision node - returns final decision
 */
function executeDecisionNode(node: WorkflowNode): {
  trace: NodeTraceEntry;
  decision: DecisionResult;
} {
  const startTime = performance.now();
  const config = node.config as DecisionNodeConfig;

  let decision: DecisionResult;

  if (config.decisionType === 'approved') {
    decision = {
      decision: 'approved',
      paymentMethods: config.paymentMethods || ['pix', 'boleto'],
      limit: config.limit || 0,
      paymentTerm: config.paymentTerm || 30,
    } as ApprovedDecision;
  } else {
    decision = {
      decision: config.decisionType || 'denied',
    } as DeniedDecision;
  }

  const trace: NodeTraceEntry = {
    nodeId: node.id,
    nodeLabel: node.label,
    type: 'decision',
    decisionType: config.decisionType,
    output: decision as unknown as Record<string, unknown>,
    durationMs: Math.round(performance.now() - startTime),
  };

  return { trace, decision };
}

/**
 * Options for workflow execution
 */
export interface ExecuteWorkflowOptions {
  /**
   * Force use of mock bureau responses even for bureaus with real implementations
   * Useful for testing without hitting real APIs
   */
  useMockBureaus?: boolean;
}

/**
 * Execute a workflow and return the decision
 *
 * @param workflow - The workflow to execute with nodes and connections
 * @param inputContext - The initial context from the API request
 * @param executionId - Unique ID for this execution (for tracing)
 * @param options - Execution options (e.g., useMockBureaus)
 * @returns ExecutionResponse with decision and trace
 */
export async function executeWorkflow(
  workflow: ExecutableWorkflow,
  inputContext: Record<string, unknown>,
  executionId: string,
  options: ExecuteWorkflowOptions = {}
): Promise<ExecutionResponse> {
  const { useMockBureaus = false } = options;
  const startTime = performance.now();
  const trace: NodeTraceEntry[] = [];

  // Initialize execution context
  let context: ExecutionContext = {
    $context: inputContext,
  };

  // Find start node
  const startNode = findStartNode(workflow.nodes);
  if (!startNode) {
    return {
      success: false,
      error: 'Workflow has no start node',
      code: 'NO_START_NODE',
    } as ExecutionError;
  }

  // Execute start node
  trace.push(executeStartNode(startNode, context));

  // Track visited nodes to prevent infinite loops
  const visitedNodes = new Set<string>();
  const MAX_ITERATIONS = 100;
  let iterations = 0;

  // Current node tracking
  let currentNodeId = startNode.id;

  // Workflow traversal loop
  while (iterations < MAX_ITERATIONS) {
    iterations++;

    // Find next connection from current node
    let nextConnection: WorkflowConnection | undefined;

    // Check if current node is a logic node (needs special handling for true/false branches)
    const currentNode = findNodeById(currentNodeId, workflow.nodes);
    if (!currentNode) {
      return {
        success: false,
        error: `Node not found: ${currentNodeId}`,
        code: 'NODE_NOT_FOUND',
        trace,
      } as ExecutionError;
    }

    // For logic nodes, get the connection based on the last evaluation result
    if (currentNode.type === 'logic') {
      // The logic result was stored in the last trace entry
      const lastTrace = trace[trace.length - 1];
      const branchHandle = lastTrace?.result ? 'true' : 'false';
      const connections = findOutgoingConnections(
        currentNodeId,
        workflow.connections,
        branchHandle
      );
      nextConnection = connections[0];
    } else {
      // For other nodes, just get the first outgoing connection
      const connections = findOutgoingConnections(currentNodeId, workflow.connections);
      nextConnection = connections[0];
    }

    // No more connections = end of workflow without decision
    if (!nextConnection) {
      // Check if we ended on a decision node
      if (currentNode.type === 'decision') {
        // We should have already returned from decision execution
        break;
      }

      return {
        success: false,
        error: 'Workflow ended without reaching a decision node',
        code: 'NO_DECISION',
        trace,
      } as ExecutionError;
    }

    // Get next node
    const nextNode = findNodeById(nextConnection.target_node_id, workflow.nodes);
    if (!nextNode) {
      return {
        success: false,
        error: `Target node not found: ${nextConnection.target_node_id}`,
        code: 'NODE_NOT_FOUND',
        trace,
      } as ExecutionError;
    }

    // Check for cycles
    const visitKey = `${nextNode.id}-${JSON.stringify(context)}`;
    if (visitedNodes.has(visitKey)) {
      return {
        success: false,
        error: 'Infinite loop detected in workflow',
        code: 'INFINITE_LOOP',
        trace,
      } as ExecutionError;
    }
    visitedNodes.add(visitKey);

    // Execute the next node based on its type
    switch (nextNode.type) {
      case 'bureau': {
        const result = await executeBureauNode(nextNode, context, useMockBureaus);
        trace.push(result.trace);

        // Check for bureau errors
        if (result.error) {
          return {
            success: false,
            error: `Bureau call failed: ${result.error}`,
            code: 'BUREAU_ERROR',
            trace,
          } as ExecutionError;
        }

        context = result.context;
        currentNodeId = nextNode.id;
        break;
      }

      case 'logic': {
        const result = executeLogicNode(nextNode, context);
        trace.push(result.trace);
        currentNodeId = nextNode.id;
        break;
      }

      case 'decision': {
        const result = executeDecisionNode(nextNode);
        trace.push(result.trace);

        // Return final result
        return {
          success: true,
          executionId,
          decision: result.decision,
          trace,
          durationMs: Math.round(performance.now() - startTime),
        } as ExecutionResult;
      }

      case 'start': {
        // Should not encounter another start node
        return {
          success: false,
          error: 'Multiple start nodes detected',
          code: 'MULTIPLE_START_NODES',
          trace,
        } as ExecutionError;
      }

      default: {
        return {
          success: false,
          error: `Unknown node type: ${nextNode.type}`,
          code: 'UNKNOWN_NODE_TYPE',
          trace,
        } as ExecutionError;
      }
    }
  }

  // Max iterations reached
  return {
    success: false,
    error: 'Maximum iterations exceeded',
    code: 'MAX_ITERATIONS',
    trace,
  } as ExecutionError;
}

/**
 * Validate a workflow structure before execution
 */
export function validateWorkflow(workflow: ExecutableWorkflow): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check for start node
  const startNodes = workflow.nodes.filter((n) => n.type === 'start');
  if (startNodes.length === 0) {
    errors.push('Workflow must have a start node');
  } else if (startNodes.length > 1) {
    errors.push('Workflow must have only one start node');
  }

  // Check for at least one decision node
  const decisionNodes = workflow.nodes.filter((n) => n.type === 'decision');
  if (decisionNodes.length === 0) {
    errors.push('Workflow must have at least one decision node');
  }

  // Check bureau nodes have bureauId configured
  const bureauNodes = workflow.nodes.filter((n) => n.type === 'bureau');
  for (const node of bureauNodes) {
    const config = node.config as BureauNodeConfig;
    if (!config.bureauId) {
      errors.push(`Bureau node "${node.label}" has no bureau selected`);
    }
  }

  // Check logic nodes have conditions
  const logicNodes = workflow.nodes.filter((n) => n.type === 'logic');
  for (const node of logicNodes) {
    const config = node.config as LogicNodeConfig;
    if (!config.conditions || config.conditions.length === 0) {
      errors.push(`Logic node "${node.label}" has no conditions configured`);
    }

    // Check logic nodes have both true and false connections
    const outgoingTrue = workflow.connections.filter(
      (c) => c.source_node_id === node.id && c.source_handle === 'true'
    );
    const outgoingFalse = workflow.connections.filter(
      (c) => c.source_node_id === node.id && c.source_handle === 'false'
    );

    if (outgoingTrue.length === 0) {
      errors.push(`Logic node "${node.label}" has no 'true' branch connection`);
    }
    if (outgoingFalse.length === 0) {
      errors.push(`Logic node "${node.label}" has no 'false' branch connection`);
    }
  }

  // Check decision nodes have decisionType
  for (const node of decisionNodes) {
    const config = node.config as DecisionNodeConfig;
    if (!config.decisionType) {
      errors.push(`Decision node "${node.label}" has no decision type configured`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
