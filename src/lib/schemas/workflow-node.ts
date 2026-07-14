import { z } from 'zod';

/**
 * Workflow Node Zod Schemas
 * Input validation for node and connection operations
 */

// Node type enum
export const nodeTypeSchema = z.enum(['start', 'bureau', 'logic', 'decision']);
export type NodeType = z.infer<typeof nodeTypeSchema>;

// Decision type for decision nodes
export const decisionTypeSchema = z.enum(['approved', 'denied', 'manual_review']);
export type DecisionType = z.infer<typeof decisionTypeSchema>;

// Data type for conditions
export const dataTypeSchema = z.enum(['string', 'number', 'boolean', 'list']);
export type DataType = z.infer<typeof dataTypeSchema>;

// Operator type
export const operatorSchema = z.enum([
  'equals',
  'not_equals',
  'contains',
  'not_contains',
  'regex',
  'greater_than',
  'less_than',
  'greater_or_equal',
  'less_or_equal',
  'in_list',
  'not_in_list',
  'is_empty',
  'is_not_empty',
]);
export type Operator = z.infer<typeof operatorSchema>;

// Condition schema for logic nodes
export const conditionSchema = z.object({
  id: z.string(),
  field: z.string(), // e.g., "{{ $serasa.score }}"
  dataType: dataTypeSchema,
  operator: operatorSchema,
  value: z.string(),
});
export type Condition = z.infer<typeof conditionSchema>;

// Bureau node config
export const bureauConfigSchema = z.object({
  bureauId: z.string().min(1, 'Bureau é obrigatório'),
});

// Logic node config
export const logicConfigSchema = z.object({
  conditions: z.array(conditionSchema).min(1, 'Pelo menos uma condição é obrigatória'),
});

// Decision node config
export const decisionConfigSchema = z.object({
  decisionType: decisionTypeSchema,
  paymentMethods: z.array(z.string()).optional(),
  limit: z.number().positive().optional(),
  paymentTerm: z.number().positive().optional(),
});

// Generic node config (union based on type)
export const nodeConfigSchema = z.union([
  bureauConfigSchema,
  logicConfigSchema,
  decisionConfigSchema,
  z.object({}), // Start node has no config
]);

// Create node input
export const createNodeSchema = z.object({
  workflowId: z.string().uuid('ID de workflow inválido'),
  type: nodeTypeSchema,
  label: z.string().min(1, 'Label é obrigatório').max(100),
  positionX: z.number().int(),
  positionY: z.number().int(),
  config: z.record(z.string(), z.unknown()).optional(),
});
export type CreateNodeInput = z.infer<typeof createNodeSchema>;

// Update node input
export const updateNodeSchema = z.object({
  label: z.string().min(1).max(100).optional(),
  positionX: z.number().int().optional(),
  positionY: z.number().int().optional(),
  config: z.record(z.string(), z.unknown()).optional(),
});
export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;

// Create connection input
export const createConnectionSchema = z.object({
  workflowId: z.string().uuid('ID de workflow inválido'),
  sourceNodeId: z.string().uuid('ID de nó de origem inválido'),
  targetNodeId: z.string().uuid('ID de nó de destino inválido'),
  sourceHandle: z.enum(['true', 'false']).nullable().optional(),
});
export type CreateConnectionInput = z.infer<typeof createConnectionSchema>;

// Batch save input
export const saveWorkflowNodesSchema = z.object({
  workflowId: z.string().uuid('ID de workflow inválido'),
  nodes: z.array(
    z.object({
      id: z.string().uuid().optional(), // Optional for new nodes
      type: nodeTypeSchema,
      label: z.string().min(1).max(100),
      positionX: z.number().int(),
      positionY: z.number().int(),
      config: z.record(z.string(), z.unknown()).optional(),
    })
  ),
  connections: z.array(
    z.object({
      id: z.string().uuid().optional(), // Optional for new connections
      sourceNodeId: z.string(), // Can be temp ID or real UUID
      targetNodeId: z.string(), // Can be temp ID or real UUID
      sourceHandle: z.enum(['true', 'false']).nullable().optional(),
    })
  ),
});
export type SaveWorkflowNodesInput = z.infer<typeof saveWorkflowNodesSchema>;

// ID validation
export const nodeIdSchema = z.string().uuid('ID de nó inválido');
export const connectionIdSchema = z.string().uuid('ID de conexão inválido');
