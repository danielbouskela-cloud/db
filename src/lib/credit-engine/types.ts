/**
 * Credit Engine Types
 * Type definitions for the workflow execution engine
 */

import type { Database } from '@/lib/supabase/database.types';

// Database types
export type NodeType = Database['public']['Enums']['node_type'];
export type WorkflowStatus = Database['public']['Enums']['workflow_status'];
export type ExecutionStatus = Database['public']['Enums']['execution_status'];

// Decision types
export type DecisionType = 'approved' | 'denied' | 'manual_review';

// Operator types for condition evaluation
export type Operator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'regex'
  | 'greater_than'
  | 'less_than'
  | 'greater_or_equal'
  | 'less_or_equal'
  | 'in_list'
  | 'not_in_list'
  | 'is_empty'
  | 'is_not_empty';

// Data types for conditions
export type DataType = 'string' | 'number' | 'boolean' | 'list';

// Condition for logic nodes
export interface Condition {
  id: string;
  field: string;
  dataType: DataType;
  operator: Operator;
  value: string;
}

// Node configuration types
export interface BureauNodeConfig {
  bureauId: string;
}

// Condition logic - how multiple conditions are combined
export type ConditionLogic = 'and' | 'or';

export interface LogicNodeConfig {
  conditions: Condition[];
  conditionLogic: ConditionLogic;
}

export interface DecisionNodeConfig {
  decisionType: DecisionType;
  paymentMethods?: string[];
  limit?: number;
  paymentTerm?: number;
}

export type NodeConfig =
  | BureauNodeConfig
  | LogicNodeConfig
  | DecisionNodeConfig
  | Record<string, never>;

// Workflow node representation
export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  position_x: number;
  position_y: number;
  config: NodeConfig;
}

// Connection between nodes
export interface WorkflowConnection {
  id: string;
  source_node_id: string;
  target_node_id: string;
  source_handle: string | null; // 'true' or 'false' for logic nodes
}

// Workflow with nodes and connections
export interface ExecutableWorkflow {
  id: string;
  name: string;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
}

// Execution context - the state passed through the workflow
export interface ExecutionContext {
  $context: Record<string, unknown>;
  [bureauKey: `$${string}`]: Record<string, unknown>;
}

// Node trace entry for execution logging
export interface NodeTraceEntry {
  nodeId: string;
  nodeLabel: string;
  type: NodeType;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  result?: boolean;
  condition?: string;
  bureauId?: string;
  decisionType?: DecisionType;
  durationMs: number;
}

// Approved decision result
export interface ApprovedDecision {
  decision: 'approved';
  paymentMethods: string[];
  limit: number;
  paymentTerm: number;
}

// Denied or manual review decision result
export interface DeniedDecision {
  decision: 'denied' | 'manual_review';
}

// Combined decision result
export type DecisionResult = ApprovedDecision | DeniedDecision;

// Full execution result
export interface ExecutionResult {
  success: true;
  executionId: string;
  decision: DecisionResult;
  trace: NodeTraceEntry[];
  durationMs: number;
}

// Execution error result
export interface ExecutionError {
  success: false;
  error: string;
  code: string;
  trace?: NodeTraceEntry[];
}

// Combined execution response
export type ExecutionResponse = ExecutionResult | ExecutionError;

// Bureau response field definition
export interface BureauResponseField {
  name: string;
  type: DataType;
  example: string | number | boolean;
}

// Bureau definition
export interface BureauDefinition {
  id: string;
  name: string;
  description: string;
  responseFields: BureauResponseField[];
}

// Mock bureau response
export interface BureauResponse {
  [key: string]: string | number | boolean | unknown[] | unknown;
}
