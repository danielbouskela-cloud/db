/**
 * Credit Engine Module
 * Exports all credit engine functionality
 */

// Main engine
export { executeWorkflow, validateWorkflow } from './engine';
export type { ExecuteWorkflowOptions } from './engine';

// Condition evaluation
export {
  evaluateCondition,
  evaluateConditions,
  formatCondition,
  formatConditions,
} from './condition-evaluator';

// Variable interpolation
export {
  interpolateVariables,
  extractVariableValue,
  containsVariables,
  extractVariableReferences,
  validateVariables,
} from './variable-interpolator';

// Bureau registry (real integrations)
export {
  callBureau,
  hasRealBureauClient,
  getRealBureauIds,
  callCayenaAgregado,
} from './bureaus';
export type { CayenaAgregadoResponse } from './bureaus';

// Mock bureaus (for testing and fallback)
export {
  getMockBureauResponse,
  getAvailableBureauIds,
  isValidBureauId,
  ALTERNATIVE_BUREAU_RESPONSES,
} from './mock-bureaus';

// Context fields (single source of truth)
export {
  CONTEXT_FIELDS,
  getContextFieldsForDropdown,
  getExampleContext,
  getContextFieldsByCategory,
} from './context-fields';
export type { ContextFieldDefinition } from './context-fields';

// Types
export type {
  NodeType,
  WorkflowStatus,
  ExecutionStatus,
  DecisionType,
  Operator,
  DataType,
  ConditionLogic,
  Condition,
  BureauNodeConfig,
  LogicNodeConfig,
  DecisionNodeConfig,
  NodeConfig,
  WorkflowNode,
  WorkflowConnection,
  ExecutableWorkflow,
  ExecutionContext,
  NodeTraceEntry,
  ApprovedDecision,
  DeniedDecision,
  DecisionResult,
  ExecutionResult,
  ExecutionError,
  ExecutionResponse,
  BureauResponseField,
  BureauDefinition,
  BureauResponse,
} from './types';
