import { z } from 'zod';

/**
 * Workflow Zod Schemas
 * Input validation for workflow operations
 */

// Workflow status enum
export const workflowStatusSchema = z.enum(['draft', 'active', 'inactive']);

export type WorkflowStatus = z.infer<typeof workflowStatusSchema>;

// Create workflow input
export const createWorkflowSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100, 'Nome deve ter no máximo 100 caracteres'),
  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional()
    .nullable(),
});

export type CreateWorkflowInput = z.infer<typeof createWorkflowSchema>;

// Update workflow input
export const updateWorkflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .optional(),
  description: z
    .string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional()
    .nullable(),
  status: workflowStatusSchema.optional(),
});

export type UpdateWorkflowInput = z.infer<typeof updateWorkflowSchema>;

// Workflow ID validation (UUID v4)
export const workflowIdSchema = z.string().uuid('ID de workflow inválido');

