'use client';

import * as React from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Code,
  Play,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface NodeTraceEntry {
  nodeId: string;
  nodeLabel: string;
  type: 'start' | 'bureau' | 'logic' | 'decision';
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  result?: boolean;
  condition?: string;
  bureauId?: string;
  decisionType?: string;
  durationMs: number;
}

interface ExecutionRecord {
  id: string;
  executedAt: string;
  decision: 'approved' | 'denied' | 'manual_review';
  durationMs: number;
  context: Record<string, unknown>;
  limit?: number;
  paymentTerm?: number;
  paymentMethods?: string[];
  trace: NodeTraceEntry[];
  isTest: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mock Data
// ─────────────────────────────────────────────────────────────────────────────

// Seeded random for consistent SSR/CSR
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Generate more realistic mock data for pagination demo
function generateMockExecutions(count: number): ExecutionRecord[] {
  const decisions: ('approved' | 'denied' | 'manual_review')[] = ['approved', 'denied', 'manual_review'];
  const segments = ['premium', 'standard', 'basic'];
  const baseDate = new Date('2025-12-03T14:32:00Z');
  
  const sampleTraces: Record<string, NodeTraceEntry[]> = {
    approved: [
      { nodeId: 'start-1', nodeLabel: 'Início', type: 'start', durationMs: 0 },
      { nodeId: 'bureau-1', nodeLabel: 'Consulta Serasa', type: 'bureau', bureauId: 'serasa', durationMs: 1, output: { score: 780, restrictions: 0 } },
      { nodeId: 'logic-1', nodeLabel: 'Score >= 700?', type: 'logic', condition: 'context.score >= 700', result: true, durationMs: 0 },
      { nodeId: 'decision-1', nodeLabel: 'Aprovação Automática', type: 'decision', decisionType: 'approved', durationMs: 0 },
    ],
    denied: [
      { nodeId: 'start-1', nodeLabel: 'Início', type: 'start', durationMs: 0 },
      { nodeId: 'bureau-1', nodeLabel: 'Consulta Serasa', type: 'bureau', bureauId: 'serasa', durationMs: 1, output: { score: 420, restrictions: 3 } },
      { nodeId: 'logic-1', nodeLabel: 'Score >= 700?', type: 'logic', condition: 'context.score >= 700', result: false, durationMs: 0 },
      { nodeId: 'decision-2', nodeLabel: 'Negação Automática', type: 'decision', decisionType: 'denied', durationMs: 0 },
    ],
    manual_review: [
      { nodeId: 'start-1', nodeLabel: 'Início', type: 'start', durationMs: 0 },
      { nodeId: 'bureau-1', nodeLabel: 'Consulta Serasa', type: 'bureau', bureauId: 'serasa', durationMs: 2, output: { score: 580, restrictions: 1 } },
      { nodeId: 'logic-1', nodeLabel: 'Score >= 700?', type: 'logic', condition: 'context.score >= 700', result: false, durationMs: 0 },
      { nodeId: 'logic-2', nodeLabel: 'Score >= 500?', type: 'logic', condition: 'context.score >= 500', result: true, durationMs: 0 },
      { nodeId: 'decision-3', nodeLabel: 'Análise Manual', type: 'decision', decisionType: 'manual_review', durationMs: 0 },
    ],
  };

  return Array.from({ length: count }, (_, i) => {
    const seed = i + 1;
    const decisionIdx = Math.floor(seededRandom(seed * 1) * 3);
    const decision = decisions[decisionIdx];
    const cnpjNum = String(10000000 + i).padStart(8, '0');
    const requestedLimit = Math.floor(seededRandom(seed * 2) * 200000) + 10000;
    const hoursAgo = Math.floor(seededRandom(seed * 3) * 720); // Up to 30 days
    const executedAt = new Date(baseDate.getTime() - hoursAgo * 3600000);
    
    return {
      id: `exec-${String(i + 1).padStart(6, '0')}`,
      executedAt: executedAt.toISOString(),
      decision,
      durationMs: Math.floor(seededRandom(seed * 4) * 100) + 20,
      context: {
        cnpj: `${cnpjNum.slice(0, 2)}.${cnpjNum.slice(2, 5)}.${cnpjNum.slice(5, 8)}/0001-${String(Math.floor(seededRandom(seed * 5) * 99)).padStart(2, '0')}`,
        requestedLimit,
        segment: segments[Math.floor(seededRandom(seed * 6) * 3)],
      },
      limit: decision === 'approved' ? requestedLimit : undefined,
      paymentTerm: decision === 'approved' ? [14, 21, 28, 30][Math.floor(seededRandom(seed * 7) * 4)] : undefined,
      paymentMethods: decision === 'approved' ? ['pix', 'boleto'] : undefined,
      isTest: seededRandom(seed * 8) < 0.1,
      trace: sampleTraces[decision],
    };
  });
}

const MOCK_EXECUTIONS: ExecutionRecord[] = generateMockExecutions(1247);

// Stats calculation (pre-computed for consistency)
const TOTAL_STATS = {
  total: 1247,
  approved: MOCK_EXECUTIONS.filter((e) => e.decision === 'approved').length,
  denied: MOCK_EXECUTIONS.filter((e) => e.decision === 'denied').length,
  manual_review: MOCK_EXECUTIONS.filter((e) => e.decision === 'manual_review').length,
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────────────

function getDecisionIcon(decision: string) {
  switch (decision) {
    case 'approved':
      return <CheckCircle2 className="text-positive h-5 w-5" />;
    case 'denied':
      return <XCircle className="text-negative h-5 w-5" />;
    case 'manual_review':
      return <AlertTriangle className="text-caution h-5 w-5" />;
    default:
      return null;
  }
}

function getDecisionBadgeVariant(decision: string): 'success' | 'critical' | 'caution' {
  switch (decision) {
    case 'approved':
      return 'success';
    case 'denied':
      return 'critical';
    case 'manual_review':
      return 'caution';
    default:
      return 'success';
  }
}

function getDecisionLabel(decision: string) {
  switch (decision) {
    case 'approved':
      return 'Aprovado';
    case 'denied':
      return 'Negado';
    case 'manual_review':
      return 'Análise Manual';
    default:
      return decision;
  }
}

function getNodeTypeLabel(type: string) {
  switch (type) {
    case 'start':
      return 'Início';
    case 'bureau':
      return 'Bureau';
    case 'logic':
      return 'Condição';
    case 'decision':
      return 'Decisão';
    default:
      return type;
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatDateCompact(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Agora';
  if (diffHours < 24) return `${diffHours}h atrás`;
  if (diffDays < 7) return `${diffDays}d atrás`;
  
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// ─────────────────────────────────────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Compact Row Component (for list view)
// ─────────────────────────────────────────────────────────────────────────────

interface ExecutionRowProps {
  execution: ExecutionRecord;
  isSelected: boolean;
  onSelect: () => void;
}

function ExecutionRow({ execution, isSelected, onSelect }: ExecutionRowProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'grid w-full grid-cols-12 items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors',
        'hover:bg-muted/50 border-border border-b',
        isSelected && 'bg-muted/30'
      )}
    >
      {/* CNPJ - 3 cols */}
      <div className="col-span-3 flex items-center gap-2">
        <span className="text-foreground font-mono text-xs">
          {execution.context.cnpj as string}
        </span>
        {execution.isTest && (
          <Badge variant="info" strong={false} className="text-xs px-1.5 py-0">
            T
          </Badge>
        )}
      </div>

      {/* Decision - 2 cols */}
      <div className="col-span-2">
        <Badge 
          variant={getDecisionBadgeVariant(execution.decision)} 
          strong 
          className="text-xs"
        >
          {getDecisionLabel(execution.decision)}
        </Badge>
      </div>

      {/* Limit - 2 cols */}
      <div className="col-span-2 text-right">
        {execution.limit ? (
          <span className="text-foreground font-medium">{formatCurrency(execution.limit)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </div>

      {/* Duration - 1 col */}
      <div className="col-span-1 text-right">
        <span className="text-muted-foreground text-xs">{execution.durationMs}ms</span>
      </div>

      {/* Date - 3 cols */}
      <div className="col-span-3 text-right">
        <span className="text-muted-foreground text-xs">{formatDateCompact(execution.executedAt)}</span>
      </div>

      {/* Chevron - 1 col */}
      <div className="col-span-1 flex justify-end">
        <ChevronRight className={cn(
          'h-4 w-4 text-muted-foreground transition-transform',
          isSelected && 'rotate-90'
        )} />
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Detail Panel (shows when row is selected)
// ─────────────────────────────────────────────────────────────────────────────

interface DetailPanelProps {
  execution: ExecutionRecord;
  onClose: () => void;
}

function DetailPanel({ execution, onClose }: DetailPanelProps) {
  const [expandedTraces, setExpandedTraces] = React.useState<Set<string>>(new Set());

  const toggleTraceExpand = (nodeId: string) => {
    setExpandedTraces((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  return (
    <div className="border-border bg-muted/20 border-b p-4">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {getDecisionIcon(execution.decision)}
          <div>
            <div className="flex items-center gap-2">
              <Badge variant={getDecisionBadgeVariant(execution.decision)} strong>
                {getDecisionLabel(execution.decision)}
              </Badge>
              {execution.isTest && (
                <Badge variant="info" strong={false}>Teste</Badge>
              )}
            </div>
            <p className="text-muted-foreground text-xs mt-1">
              {formatDate(execution.executedAt)} • {execution.durationMs}ms • ID: {execution.id}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0" aria-label="Fechar detalhes">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: Context + Approval Details */}
        <div className="space-y-4">
          <div>
            <Label className="mb-2 flex items-center gap-2 text-xs">
              <Code className="h-3.5 w-3.5" />
              Contexto
            </Label>
            <pre className="bg-background overflow-x-auto rounded-md p-2.5 font-mono text-xs border border-border">
              {JSON.stringify(execution.context, null, 2)}
            </pre>
          </div>

          {execution.decision === 'approved' && (
            <div className="grid grid-cols-3 gap-3">
              {execution.limit !== undefined && (
                <div className="bg-background rounded-md border border-border p-2.5">
                  <span className="text-muted-foreground text-xs block">Limite</span>
                  <span className="text-foreground font-semibold text-sm">
                    {formatCurrency(execution.limit)}
                  </span>
                </div>
              )}
              {execution.paymentTerm !== undefined && (
                <div className="bg-background rounded-md border border-border p-2.5">
                  <span className="text-muted-foreground text-xs block">Prazo</span>
                  <span className="text-foreground font-semibold text-sm">
                    {execution.paymentTerm} dias
                  </span>
                </div>
              )}
              {execution.paymentMethods && (
                <div className="bg-background rounded-md border border-border p-2.5">
                  <span className="text-muted-foreground text-xs block">Pagamento</span>
                  <span className="text-foreground font-semibold text-sm">
                    {execution.paymentMethods.length} métodos
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Trace */}
        <div>
          <Label className="mb-2 flex items-center gap-2 text-xs">
            <Play className="h-3.5 w-3.5" />
            Trace ({execution.trace.length} passos)
          </Label>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {execution.trace.map((entry, index) => (
              <div key={`${entry.nodeId}-${index}`} className="bg-background rounded border border-border overflow-hidden">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-2.5 py-1.5 text-xs hover:bg-muted/30"
                  onClick={() => toggleTraceExpand(`${entry.nodeId}-${index}`)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground font-mono">#{index + 1}</span>
                    <Badge variant="default" strong={false} className="text-xs px-1.5 py-0">
                      {getNodeTypeLabel(entry.type)}
                    </Badge>
                    <span className="font-medium truncate max-w-32">{entry.nodeLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">{entry.durationMs}ms</span>
                    {entry.result !== undefined && (
                      <Badge variant={entry.result ? 'success' : 'critical'} strong={false} className="text-xs px-1.5 py-0">
                        {entry.result ? 'T' : 'F'}
                      </Badge>
                    )}
                    {expandedTraces.has(`${entry.nodeId}-${index}`) ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </div>
                </button>
                {expandedTraces.has(`${entry.nodeId}-${index}`) && (
                  <div className="px-2.5 py-2 border-t border-border bg-muted/20 font-mono text-xs space-y-1">
                    {entry.bureauId && <div><span className="text-muted-foreground">Bureau:</span> {entry.bureauId}</div>}
                    {entry.condition && <div><span className="text-muted-foreground">Condição:</span> {entry.condition}</div>}
                    {entry.output && (
                      <pre className="bg-background p-1.5 rounded mt-1 overflow-x-auto">
                        {JSON.stringify(entry.output, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Pagination Component
// ─────────────────────────────────────────────────────────────────────────────

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }: PaginationProps) {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card">
      <span className="text-muted-foreground text-sm">
        {startItem}-{endItem} de {totalItems.toLocaleString('pt-BR')} execuções
      </span>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="h-8 w-8 p-0"
          aria-label="Primeira página"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="h-8 w-8 p-0"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm px-3">
          <span className="text-foreground font-medium">{currentPage}</span>
          <span className="text-muted-foreground"> / {totalPages}</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="h-8 w-8 p-0"
          aria-label="Próxima página"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="h-8 w-8 p-0"
          aria-label="Última página"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

const ITEMS_PER_PAGE = 25;

export default function ExecutionHistoryMockup() {
  const [filter, setFilter] = React.useState<'all' | 'approved' | 'denied' | 'manual_review'>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [selectedExecutionId, setSelectedExecutionId] = React.useState<string | null>(null);

  // Filter and search
  const filteredExecutions = React.useMemo(() => {
    let result = MOCK_EXECUTIONS;
    
    // Filter by decision type
    if (filter !== 'all') {
      result = result.filter((e) => e.decision === filter);
    }
    
    // Search by CNPJ
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().replace(/[.\-/]/g, '');
      result = result.filter((e) => {
        const cnpj = (e.context.cnpj as string).toLowerCase().replace(/[.\-/]/g, '');
        return cnpj.includes(query);
      });
    }
    
    return result;
  }, [filter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredExecutions.length / ITEMS_PER_PAGE);
  const paginatedExecutions = filteredExecutions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filter or search changes
  React.useEffect(() => {
    setCurrentPage(1);
    setSelectedExecutionId(null);
  }, [filter, searchQuery]);

  const selectedExecution = selectedExecutionId
    ? MOCK_EXECUTIONS.find((e) => e.id === selectedExecutionId)
    : null;

  return (
    <div className="bg-background min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-border bg-card border-b px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-foreground text-lg font-semibold">Histórico de Execuções</h1>
              <p className="text-muted-foreground text-sm">Workflow: Análise Padrão</p>
            </div>
            
            {/* Stats Summary (Compact) */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-foreground font-semibold">{TOTAL_STATS.total.toLocaleString('pt-BR')}</span>
                <span className="text-muted-foreground">total</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-1">
                <CheckCircle2 className="text-positive h-4 w-4" />
                <span className="text-positive font-medium">{TOTAL_STATS.approved}</span>
              </div>
              <div className="flex items-center gap-1">
                <XCircle className="text-negative h-4 w-4" />
                <span className="text-negative font-medium">{TOTAL_STATS.denied}</span>
              </div>
              <div className="flex items-center gap-1">
                <AlertTriangle className="text-caution h-4 w-4" />
                <span className="text-caution font-medium">{TOTAL_STATS.manual_review}</span>
              </div>
            </div>
          </div>

          {/* Search + Filters Row */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar por CNPJ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  'w-full rounded-md border border-border bg-background pl-9 pr-3 py-2 text-sm',
                  'placeholder:text-muted-foreground',
                  'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                )}
              />
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
                className="h-8 text-xs"
              >
                Todas
              </Button>
              <Button
                variant={filter === 'approved' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('approved')}
                className={cn('h-8 text-xs', filter === 'approved' && 'bg-badge-success-solid-bg hover:bg-badge-success-solid-bg/90')}
              >
                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                Aprovadas
              </Button>
              <Button
                variant={filter === 'denied' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('denied')}
                className={cn('h-8 text-xs', filter === 'denied' && 'bg-badge-critical-solid-bg hover:bg-badge-critical-solid-bg/90')}
              >
                <XCircle className="mr-1 h-3.5 w-3.5" />
                Negadas
              </Button>
              <Button
                variant={filter === 'manual_review' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('manual_review')}
                className={cn('h-8 text-xs', filter === 'manual_review' && 'bg-badge-caution-solid-bg hover:bg-badge-caution-solid-bg/90')}
              >
                <AlertTriangle className="mr-1 h-3.5 w-3.5" />
                Análise
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="border-border bg-card rounded-lg border shadow-sm overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 text-xs font-medium text-muted-foreground border-b border-border bg-muted/30">
              <div className="col-span-3">CNPJ</div>
              <div className="col-span-2">Decisão</div>
              <div className="col-span-2 text-right">Limite</div>
              <div className="col-span-1 text-right">Tempo</div>
              <div className="col-span-3 text-right">Data</div>
              <div className="col-span-1"></div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-border">
              {paginatedExecutions.map((execution) => (
                <React.Fragment key={execution.id}>
                  <ExecutionRow
                    execution={execution}
                    isSelected={selectedExecutionId === execution.id}
                    onSelect={() => setSelectedExecutionId(
                      selectedExecutionId === execution.id ? null : execution.id
                    )}
                  />
                  {selectedExecutionId === execution.id && selectedExecution && (
                    <DetailPanel
                      execution={selectedExecution}
                      onClose={() => setSelectedExecutionId(null)}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Empty State */}
            {filteredExecutions.length === 0 && (
              <div className="p-12 text-center">
                <div className="text-muted-foreground mx-auto mb-4 h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center">
                  <Search className="h-5 w-5" />
                </div>
                <h3 className="text-foreground font-medium text-sm">Nenhuma execução encontrada</h3>
                <p className="text-muted-foreground mt-1 text-xs">
                  {searchQuery ? `Nenhum resultado para "${searchQuery}"` : 'Não há execuções com o filtro selecionado.'}
                </p>
              </div>
            )}

            {/* Pagination */}
            {filteredExecutions.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredExecutions.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

