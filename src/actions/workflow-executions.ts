'use server';

/**
 * Workflow Executions Server Actions
 * Query and filter execution history with pagination
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import type { Tables, Json } from '@/lib/supabase/database.types';

// ============================================
// TYPES
// ============================================

type WorkflowExecution = Tables<'workflow_executions'>;

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

export type DecisionType = 'all' | 'approved' | 'denied' | 'manual_review';
export type DateRangePreset = 'all' | '7d' | '30d' | '90d';
export type DateRange = DateRangePreset | { start: string; end: string };

export interface ExecutionFilters {
  decision?: DecisionType;
  search?: string;
  dateRange?: DateRange;
  page?: number;
  pageSize?: number;
}

export interface ExecutionInputContext {
  // Basic
  cnpj?: string;
  raiz_cnpj?: string;
  requestedLimit?: number;
  segment?: string;
  
  // Score & Model
  diff_score_anterior?: number;
  versao_modelo?: string;
  data_referencia?: string;
  rating_cayena?: string;
  
  // Company Info
  possui_mei?: boolean;
  situacao_cadastral?: string;
  cnae_cayena?: string;
  cnae_food_service?: boolean;
  owner_email?: string;
  dominio_publico?: boolean;
  situacao_cobranca?: string;
  
  // Credit Limits (Root CNPJ)
  qnt_empresas_raiz?: number;
  soma_limite_raiz?: number;
  limite_consumido_raiz?: number;
  limite_disponivel_raiz?: number;
  
  // SCR Data (Overdue & Loss)
  vencido_ate_30_dias?: number;
  vencido_acima_30_dias?: number;
  prejuizo?: number;
  
  // SCR Data (Credit Portfolio)
  limite_curto_prazo?: number;
  capital_de_giro?: number;
  c_garantida_antecipacao?: number;
  
  [key: string]: Json | undefined;
}

export interface ExecutionOutputDecision {
  decision?: 'approved' | 'denied' | 'manual_review';
  limit?: number;
  paymentTerm?: number;
  paymentMethods?: string[];
  reason?: string;
  [key: string]: Json | undefined;
}

export interface ExecutionTraceStep {
  nodeId: string;
  nodeLabel: string;
  type: 'start' | 'bureau' | 'logic' | 'decision';
  durationMs: number;
  bureauId?: string;
  condition?: string;
  result?: boolean;
  output?: Record<string, Json>;
  decisionType?: string;
}

export interface ExecutionRecord {
  id: string;
  executedAt: string;
  decision: 'approved' | 'denied' | 'manual_review' | null;
  durationMs: number | null;
  context: ExecutionInputContext;
  limit: number | null;
  paymentTerm: number | null;
  paymentMethods: string[];
  isTest: boolean;
  trace: ExecutionTraceStep[];
  status: WorkflowExecution['status'];
  errorMessage: string | null;
}

export interface ExecutionStats {
  total: number;
  approved: number;
  denied: number;
  manual_review: number;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface GetExecutionsResponse {
  executions: ExecutionRecord[];
  pagination: PaginationInfo;
  stats: ExecutionStats;
}

// ============================================
// HELPERS
// ============================================

/**
 * Strip formatting from CNPJ for search
 * Removes dots, dashes, slashes
 */
function stripCnpjFormatting(cnpj: string): string {
  return cnpj.replace(/[.\-/]/g, '');
}

/**
 * Convert database row to ExecutionRecord
 */
function toExecutionRecord(row: WorkflowExecution): ExecutionRecord {
  const inputContext = (row.input_context || {}) as ExecutionInputContext;
  const outputDecision = (row.output_decision || {}) as ExecutionOutputDecision;
  const trace = (row.trace || []) as unknown as ExecutionTraceStep[];

  return {
    id: row.id,
    executedAt: row.created_at,
    decision: outputDecision.decision || null,
    durationMs: row.duration_ms,
    context: inputContext,
    limit: outputDecision.limit ?? null,
    paymentTerm: outputDecision.paymentTerm ?? null,
    paymentMethods: outputDecision.paymentMethods ?? [],
    isTest: Boolean(inputContext.__isTest || inputContext.isTest),
    trace,
    status: row.status,
    errorMessage: row.error_message,
  };
}

/**
 * Build date filter SQL condition
 */
function getDateFilterCondition(dateRange: DateRange): { column: string; operator: string; value: string } | null {
  if (dateRange === 'all') return null;
  
  if (typeof dateRange === 'string') {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    const date = new Date();
    date.setDate(date.getDate() - days);
    return { column: 'created_at', operator: 'gte', value: date.toISOString() };
  }
  
  // Custom date range - not implemented in initial version
  return null;
}

// ============================================
// GET WORKFLOW EXECUTIONS
// ============================================

/**
 * Get paginated list of workflow executions with filters
 */
export async function getWorkflowExecutions(
  workflowId: string,
  filters: ExecutionFilters = {}
): Promise<ActionResult<GetExecutionsResponse>> {
  try {
    const {
      decision = 'all',
      search = '',
      dateRange = 'all',
      page = 1,
      pageSize = 25,
    } = filters;

    // Validate pagination
    const validPage = Math.max(1, page);
    const validPageSize = Math.min(Math.max(1, pageSize), 100);
    const offset = (validPage - 1) * validPageSize;

    const supabase = await createClient();

    // Build query
    let query = supabase
      .from('workflow_executions')
      .select('*', { count: 'exact' })
      .eq('workflow_id', workflowId)
      .order('created_at', { ascending: false });

    // Apply decision filter
    if (decision !== 'all') {
      query = query.eq('output_decision->>decision', decision);
    }

    // Apply CNPJ search
    if (search.trim()) {
      const strippedSearch = stripCnpjFormatting(search.trim());
      // Use ilike for partial match on the CNPJ field
      query = query.ilike('input_context->>cnpj', `%${strippedSearch}%`);
    }

    // Apply date filter
    const dateFilter = getDateFilterCondition(dateRange);
    if (dateFilter) {
      query = query.gte(dateFilter.column, dateFilter.value);
    }

    // Apply pagination
    query = query.range(offset, offset + validPageSize - 1);

    const { data, error, count } = await query;

    if (error) {
      logger.error({ error, context: 'getWorkflowExecutions' }, 'Failed to fetch executions');
      return { success: false, error: 'Erro ao buscar execuções', code: 500 };
    }

    const total = count || 0;
    const totalPages = Math.ceil(total / validPageSize);

    // Get stats (respecting date filter)
    const statsResult = await getExecutionStats(workflowId, { dateRange });
    const stats = statsResult.success ? statsResult.data : { total: 0, approved: 0, denied: 0, manual_review: 0 };

    return {
      success: true,
      data: {
        executions: (data || []).map(toExecutionRecord),
        pagination: {
          page: validPage,
          pageSize: validPageSize,
          total,
          totalPages,
        },
        stats,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getWorkflowExecutions' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET EXECUTION STATS
// ============================================

/**
 * Get execution counts by decision type
 */
export async function getExecutionStats(
  workflowId: string,
  filters: { dateRange?: DateRange } = {}
): Promise<ActionResult<ExecutionStats>> {
  try {
    const { dateRange = 'all' } = filters;

    const supabase = await createClient();

    // Build base query
    let baseQuery = supabase
      .from('workflow_executions')
      .select('output_decision', { count: 'exact' })
      .eq('workflow_id', workflowId);

    // Apply date filter
    const dateFilter = getDateFilterCondition(dateRange);
    if (dateFilter) {
      baseQuery = baseQuery.gte(dateFilter.column, dateFilter.value);
    }

    // Get total count
    const { count: total, error: totalError } = await baseQuery;

    if (totalError) {
      logger.error({ error: totalError, context: 'getExecutionStats' }, 'Failed to get total count');
      return { success: false, error: 'Erro ao buscar estatísticas', code: 500 };
    }

    // Get counts by decision type using separate queries
    // This is more reliable than trying to group by JSONB field

    let approvedQuery = supabase
      .from('workflow_executions')
      .select('*', { count: 'exact', head: true })
      .eq('workflow_id', workflowId)
      .eq('output_decision->>decision', 'approved');

    let deniedQuery = supabase
      .from('workflow_executions')
      .select('*', { count: 'exact', head: true })
      .eq('workflow_id', workflowId)
      .eq('output_decision->>decision', 'denied');

    let manualQuery = supabase
      .from('workflow_executions')
      .select('*', { count: 'exact', head: true })
      .eq('workflow_id', workflowId)
      .eq('output_decision->>decision', 'manual_review');

    // Apply date filter to all queries
    if (dateFilter) {
      approvedQuery = approvedQuery.gte(dateFilter.column, dateFilter.value);
      deniedQuery = deniedQuery.gte(dateFilter.column, dateFilter.value);
      manualQuery = manualQuery.gte(dateFilter.column, dateFilter.value);
    }

    const [approvedResult, deniedResult, manualResult] = await Promise.all([
      approvedQuery,
      deniedQuery,
      manualQuery,
    ]);

    return {
      success: true,
      data: {
        total: total || 0,
        approved: approvedResult.count || 0,
        denied: deniedResult.count || 0,
        manual_review: manualResult.count || 0,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getExecutionStats' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET SINGLE EXECUTION
// ============================================

/**
 * Get a single execution by ID
 */
export async function getExecutionById(
  executionId: string
): Promise<ActionResult<ExecutionRecord>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('workflow_executions')
      .select('*')
      .eq('id', executionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Execução não encontrada', code: 404 };
      }
      logger.error({ error, context: 'getExecutionById' }, 'Failed to fetch execution');
      return { success: false, error: 'Erro ao buscar execução', code: 500 };
    }

    return { success: true, data: toExecutionRecord(data) };
  } catch (error) {
    logger.error({ error, context: 'getExecutionById' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET EXECUTION COUNT (for button badge)
// ============================================

/**
 * Get total execution count for a workflow (used for badge display)
 */
export async function getExecutionCount(
  workflowId: string
): Promise<ActionResult<number>> {
  try {
    const supabase = await createClient();

    const { count, error } = await supabase
      .from('workflow_executions')
      .select('*', { count: 'exact', head: true })
      .eq('workflow_id', workflowId);

    if (error) {
      logger.error({ error, context: 'getExecutionCount' }, 'Failed to get count');
      return { success: false, error: 'Erro ao buscar contagem', code: 500 };
    }

    return { success: true, data: count || 0 };
  } catch (error) {
    logger.error({ error, context: 'getExecutionCount' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// EXPORT EXECUTIONS CSV
// ============================================

export interface ExportFilters {
  decision?: DecisionType;
  search?: string;
  dateRange?: DateRange;
}

export interface ExportResult {
  csv: string;
  filename: string;
  rowCount: number;
}

/**
 * Export executions as CSV with current filters applied
 * Limited to 10,000 rows to prevent memory issues
 */
export async function exportExecutionsCSV(
  workflowId: string,
  filters: ExportFilters = {}
): Promise<ActionResult<ExportResult>> {
  try {
    const { decision = 'all', search = '', dateRange = 'all' } = filters;

    const supabase = await createClient();

    // Build query (same as getWorkflowExecutions but without pagination, max 10k)
    let query = supabase
      .from('workflow_executions')
      .select('*')
      .eq('workflow_id', workflowId)
      .order('created_at', { ascending: false })
      .limit(10000);

    // Apply decision filter
    if (decision !== 'all') {
      query = query.eq('output_decision->>decision', decision);
    }

    // Apply CNPJ search
    if (search.trim()) {
      const strippedSearch = stripCnpjFormatting(search.trim());
      query = query.ilike('input_context->>cnpj', `%${strippedSearch}%`);
    }

    // Apply date filter
    const dateFilter = getDateFilterCondition(dateRange);
    if (dateFilter) {
      query = query.gte(dateFilter.column, dateFilter.value);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error, context: 'exportExecutionsCSV' }, 'Failed to fetch executions');
      return { success: false, error: 'Erro ao exportar execuções', code: 500 };
    }

    const executions = (data || []).map(toExecutionRecord);

    // Build CSV
    // UTF-8 BOM for Excel compatibility
    const BOM = '\uFEFF';
    const headers = [
      'ID',
      'Data/Hora',
      'CNPJ',
      'Decisão',
      'Limite (R$)',
      'Prazo (dias)',
      'Métodos de Pagamento',
      'Duração (ms)',
      'Tipo',
    ];

    const rows = executions.map((exec) => [
      exec.id,
      exec.executedAt,
      exec.context.cnpj || '',
      getDecisionLabelForExport(exec.decision),
      exec.limit?.toString() || '',
      exec.paymentTerm?.toString() || '',
      exec.paymentMethods.join('; '),
      exec.durationMs?.toString() || '',
      exec.isTest ? 'Teste' : 'Produção',
    ]);

    const csvContent =
      BOM +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => {
            // Escape quotes and wrap in quotes if contains comma, quote, or newline
            const stringCell = String(cell);
            if (stringCell.includes(',') || stringCell.includes('"') || stringCell.includes('\n')) {
              return `"${stringCell.replace(/"/g, '""')}"`;
            }
            return stringCell;
          }).join(',')
        )
        .join('\n');

    // Generate filename with date
    const date = new Date().toISOString().split('T')[0];
    const filename = `execucoes-${date}.csv`;

    return {
      success: true,
      data: {
        csv: csvContent,
        filename,
        rowCount: executions.length,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'exportExecutionsCSV' }, 'Unexpected error');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

function getDecisionLabelForExport(decision: string | null): string {
  switch (decision) {
    case 'approved':
      return 'Aprovado';
    case 'denied':
      return 'Negado';
    case 'manual_review':
      return 'Análise Manual';
    default:
      return 'Pendente';
  }
}

