'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Download,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  getWorkflowExecutions,
  exportExecutionsCSV,
  type ExecutionFilters,
  type ExecutionRecord,
  type ExecutionStats,
  type PaginationInfo,
  type DecisionType,
  type DateRangePreset,
} from '@/actions/workflow-executions';

// ============================================
// TYPES
// ============================================

interface ExecutionHistoryModalProps {
  workflowId: string;
  workflowName: string;
  isOpen: boolean;
  onClose: () => void;
}

// ============================================
// CONSTANTS
// ============================================

const DECISION_FILTERS: { value: DecisionType; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'approved', label: 'Aprovadas' },
  { value: 'denied', label: 'Negadas' },
  { value: 'manual_review', label: 'Análise Manual' },
];

const DATE_RANGE_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: '90d', label: 'Últimos 90 dias' },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

function getDecisionIcon(decision: string | null) {
  switch (decision) {
    case 'approved':
      return <CheckCircle2 className="text-positive h-4 w-4" />;
    case 'denied':
      return <XCircle className="text-negative h-4 w-4" />;
    case 'manual_review':
      return <AlertTriangle className="text-caution h-4 w-4" />;
    default:
      return <Clock className="text-muted-foreground h-4 w-4" />;
  }
}

function getDecisionBadgeVariant(decision: string | null): 'success' | 'critical' | 'caution' | 'default' {
  switch (decision) {
    case 'approved':
      return 'success';
    case 'denied':
      return 'critical';
    case 'manual_review':
      return 'caution';
    default:
      return 'default';
  }
}

function getDecisionLabel(decision: string | null): string {
  switch (decision) {
    case 'approved':
      return 'Aprovado';
    case 'denied':
      return 'Negado';
    case 'manual_review':
      return 'Análise';
    default:
      return 'Pendente';
  }
}

function getNodeTypeLabel(type: string): string {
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

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatCnpj(cnpj: string | undefined): string {
  if (!cnpj) return '-';
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return cnpj;
  return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

// ============================================
// SUB-COMPONENTS
// ============================================

interface StatsHeaderProps {
  stats: ExecutionStats;
  isLoading: boolean;
}

function StatsHeader({ stats, isLoading }: StatsHeaderProps) {
  if (isLoading) {
    return (
      <div className="flex gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-muted h-6 w-20 animate-pulse rounded" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-4 text-sm" data-testid="execution-stats">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Total:</span>
        <span className="text-foreground font-medium">{stats.total.toLocaleString('pt-BR')}</span>
      </div>
      <div className="flex items-center gap-2">
        <CheckCircle2 className="text-positive h-4 w-4" />
        <span className="text-foreground font-medium">{stats.approved.toLocaleString('pt-BR')}</span>
      </div>
      <div className="flex items-center gap-2">
        <XCircle className="text-negative h-4 w-4" />
        <span className="text-foreground font-medium">{stats.denied.toLocaleString('pt-BR')}</span>
      </div>
      <div className="flex items-center gap-2">
        <AlertTriangle className="text-caution h-4 w-4" />
        <span className="text-foreground font-medium">{stats.manual_review.toLocaleString('pt-BR')}</span>
      </div>
    </div>
  );
}

interface ExecutionRowProps {
  execution: ExecutionRecord;
  isExpanded: boolean;
  onClick: () => void;
}

function ExecutionRow({ execution, isExpanded, onClick }: ExecutionRowProps) {
  return (
    <button
      type="button"
      className={cn(
        'hover:bg-muted/50 flex w-full items-center gap-4 border-b px-4 py-3 text-left transition-colors',
        isExpanded && 'bg-muted/30'
      )}
      onClick={onClick}
      data-testid={`execution-row-${execution.id}`}
    >
      {/* CNPJ */}
      <div className="min-w-40 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-foreground font-mono text-sm">
            {formatCnpj(execution.context.cnpj)}
          </span>
          {execution.isTest && (
            <Badge variant="caution" strong={false} className="text-xs">
              Teste
            </Badge>
          )}
        </div>
      </div>

      {/* Decision Badge */}
      <div className="w-24">
        <Badge variant={getDecisionBadgeVariant(execution.decision)} strong={false}>
          {getDecisionIcon(execution.decision)}
          <span className="ml-1">{getDecisionLabel(execution.decision)}</span>
        </Badge>
      </div>

      {/* Limit */}
      <div className="text-foreground w-28 text-right text-sm">
        {execution.limit ? formatCurrency(execution.limit) : '-'}
      </div>

      {/* Duration */}
      <div className="text-muted-foreground w-16 text-right text-sm">
        {execution.durationMs ? `${execution.durationMs}ms` : '-'}
      </div>

      {/* Date */}
      <div className="text-muted-foreground w-36 text-right text-sm">
        {formatDate(execution.executedAt)}
      </div>

      {/* Expand Icon */}
      <div className="w-6">
        {isExpanded ? (
          <ChevronUp className="text-muted-foreground h-4 w-4" />
        ) : (
          <ChevronDown className="text-muted-foreground h-4 w-4" />
        )}
      </div>
    </button>
  );
}

interface ExecutionDetailPanelProps {
  execution: ExecutionRecord;
}

function ExecutionDetailPanel({ execution }: ExecutionDetailPanelProps) {
  const [expandedNodes, setExpandedNodes] = React.useState<Set<string>>(new Set());

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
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
    <div className="bg-muted/20 border-b px-4 py-4" data-testid={`execution-detail-${execution.id}`}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Context */}
        <div className="space-y-2">
          <Label>Contexto de Entrada</Label>
          <pre className="bg-muted/50 overflow-x-auto rounded-lg p-3 font-mono text-xs">
            {JSON.stringify(execution.context, null, 2)}
          </pre>
        </div>

        {/* Approval Details */}
        {execution.decision === 'approved' && (
          <div className="space-y-2">
            <Label>Detalhes da Aprovação</Label>
            <div className="bg-muted/50 space-y-2 rounded-lg p-3 text-sm">
              {execution.limit !== null && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Limite:</span>
                  <span className="text-foreground font-medium">{formatCurrency(execution.limit)}</span>
                </div>
              )}
              {execution.paymentTerm !== null && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Prazo:</span>
                  <span className="text-foreground font-medium">{execution.paymentTerm} dias</span>
                </div>
              )}
              {execution.paymentMethods.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Métodos:</span>
                  <span className="text-foreground font-medium">
                    {execution.paymentMethods.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Trace */}
      {execution.trace.length > 0 && (
        <div className="mt-4 space-y-2">
          <Label>Trace de Execução</Label>
          <div className="space-y-1" data-testid="execution-trace">
            {execution.trace.map((step, index) => (
              <div
                key={`${step.nodeId}-${index}`}
                className="border-border overflow-hidden rounded border"
              >
                <button
                  type="button"
                  className="bg-background hover:bg-muted/30 flex w-full items-center justify-between px-3 py-2 text-left transition-colors"
                  onClick={() => toggleNode(step.nodeId)}
                  aria-label={`Expandir trace de ${step.nodeLabel}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground w-5 font-mono text-xs">
                      {index + 1}.
                    </span>
                    <Badge variant="default" strong={false} className="text-xs">
                      {getNodeTypeLabel(step.type)}
                    </Badge>
                    <span className="text-sm">{step.nodeLabel}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-xs">{step.durationMs}ms</span>
                    {step.result !== undefined && (
                      <Badge
                        variant={step.result ? 'success' : 'critical'}
                        strong={false}
                        className="text-xs"
                      >
                        {step.result ? 'true' : 'false'}
                      </Badge>
                    )}
                    {expandedNodes.has(step.nodeId) ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </button>

                {expandedNodes.has(step.nodeId) && (
                  <div className="bg-muted/20 space-y-1 px-3 py-2 font-mono text-xs">
                    {step.bureauId && (
                      <div>
                        <span className="text-muted-foreground">Bureau: </span>
                        <span className="text-foreground">{step.bureauId}</span>
                      </div>
                    )}
                    {step.condition && (
                      <div>
                        <span className="text-muted-foreground">Condição: </span>
                        <span className="text-foreground">{step.condition}</span>
                      </div>
                    )}
                    {step.decisionType && (
                      <div>
                        <span className="text-muted-foreground">Tipo: </span>
                        <span className="text-foreground">{step.decisionType}</span>
                      </div>
                    )}
                    {step.output && Object.keys(step.output).length > 0 && (
                      <div>
                        <span className="text-muted-foreground">Output:</span>
                        <pre className="bg-background mt-1 overflow-x-auto rounded p-2">
                          {JSON.stringify(step.output, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface PaginationProps {
  pagination: PaginationInfo;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}

function Pagination({ pagination, onPageChange, isLoading }: PaginationProps) {
  const { page, pageSize, total, totalPages } = pagination;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between px-4 py-3" data-testid="pagination">
      <div className="text-muted-foreground text-sm">
        {total > 0 ? (
          <>
            Mostrando <span className="text-foreground font-medium">{start}</span> a{' '}
            <span className="text-foreground font-medium">{end}</span> de{' '}
            <span className="text-foreground font-medium">{total.toLocaleString('pt-BR')}</span> execuções
          </>
        ) : (
          'Nenhuma execução encontrada'
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || isLoading}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-muted-foreground text-sm">
          Página <span className="text-foreground font-medium">{page}</span> de{' '}
          <span className="text-foreground font-medium">{totalPages || 1}</span>
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages || isLoading}
          aria-label="Próxima página"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ============================================
// MAIN COMPONENT
// ============================================

export function ExecutionHistoryModal({
  workflowId,
  workflowName,
  isOpen,
  onClose,
}: ExecutionHistoryModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const [executions, setExecutions] = React.useState<ExecutionRecord[]>([]);
  const [pagination, setPagination] = React.useState<PaginationInfo>({
    page: 1,
    pageSize: 25,
    total: 0,
    totalPages: 0,
  });
  const [stats, setStats] = React.useState<ExecutionStats>({
    total: 0,
    approved: 0,
    denied: 0,
    manual_review: 0,
  });
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = React.useState('');
  const [decisionFilter, setDecisionFilter] = React.useState<DecisionType>('all');
  const [dateRange, setDateRange] = React.useState<DateRangePreset>('all');
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch data when modal opens or filters change
  const fetchExecutions = React.useCallback(
    async (filters: ExecutionFilters) => {
      setIsLoading(true);
      try {
        const result = await getWorkflowExecutions(workflowId, filters);
        if (result.success) {
          setExecutions(result.data.executions);
          setPagination(result.data.pagination);
          setStats(result.data.stats);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [workflowId]
  );

  // Initial fetch when modal opens
  React.useEffect(() => {
    if (isOpen) {
      fetchExecutions({
        decision: decisionFilter,
        search: searchTerm,
        dateRange,
        page: 1,
        pageSize: 25,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- searchTerm handled by debounce below
  }, [isOpen, fetchExecutions, decisionFilter, dateRange]);

  // Debounced search
  React.useEffect(() => {
    if (!isOpen) return;

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      fetchExecutions({
        decision: decisionFilter,
        search: searchTerm,
        dateRange,
        page: 1, // Reset to page 1 on search
        pageSize: 25,
      });
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, isOpen, fetchExecutions, decisionFilter, dateRange]);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setExpandedId(null);
    fetchExecutions({
      decision: decisionFilter,
      search: searchTerm,
      dateRange,
      page: newPage,
      pageSize: 25,
    });
  };

  // Handle filter change
  const handleDecisionFilterChange = (newFilter: DecisionType) => {
    setDecisionFilter(newFilter);
    setExpandedId(null);
    // fetchExecutions will be triggered by useEffect
  };

  const handleDateRangeChange = (newRange: DateRangePreset) => {
    setDateRange(newRange);
    setExpandedId(null);
    // fetchExecutions will be triggered by useEffect
  };

  // Handle export
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportExecutionsCSV(workflowId, {
        decision: decisionFilter,
        search: searchTerm,
        dateRange,
      });

      if (result.success) {
        // Create download link
        const blob = new Blob([result.data.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.data.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } finally {
      setIsExporting(false);
    }
  };

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Handle row click
  const handleRowClick = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (!mounted) return null;
  if (!isOpen) return null;

  const content = (
    <div className="fixed inset-0 z-50 flex flex-col" data-testid="execution-history-modal">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container - Full Screen */}
      <div className="bg-background relative z-50 flex h-full w-full flex-col">
        {/* Header */}
        <header className="border-border flex shrink-0 items-center justify-between border-b px-6 py-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-foreground text-xl font-semibold">Histórico de Execuções</h2>
            <p className="text-muted-foreground text-sm">{workflowName}</p>
          </div>
          <div className="flex items-center gap-4">
            <StatsHeader stats={stats} isLoading={isLoading} />
            <button
              onClick={onClose}
              className="text-muted-foreground hover:bg-muted rounded-full p-2 transition-colors"
              aria-label="Fechar"
              data-testid="close-modal-btn"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Filters */}
        <div className="border-border flex shrink-0 flex-wrap items-center gap-3 border-b px-6 py-3">
          {/* Search */}
          <div className="relative flex-1 min-w-64">
            <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por CNPJ..."
              className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:ring-primary w-full rounded-md border py-2 pr-4 pl-10 text-sm focus:border-transparent focus:ring-2 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="search-input"
            />
          </div>

          {/* Decision Filter Pills */}
          <div className="flex gap-1">
            {DECISION_FILTERS.map((filter) => (
              <Button
                key={filter.value}
                variant={decisionFilter === filter.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleDecisionFilterChange(filter.value)}
                data-testid={`filter-${filter.value}`}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Date Range Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" data-testid="date-range-trigger">
                <Calendar className="mr-2 h-4 w-4" />
                {DATE_RANGE_OPTIONS.find((o) => o.value === dateRange)?.label}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {DATE_RANGE_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => handleDateRangeChange(option.value)}
                  data-testid={`date-range-${option.value}`}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Export Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting || stats.total === 0}
            data-testid="export-csv-btn"
          >
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Exportar CSV
          </Button>
        </div>

        {/* Table Header */}
        <div className="border-border bg-muted/30 flex shrink-0 items-center gap-4 border-b px-4 py-2 text-sm font-medium">
          <div className="min-w-40 flex-1">CNPJ</div>
          <div className="w-24">Decisão</div>
          <div className="w-28 text-right">Limite</div>
          <div className="w-16 text-right">Duração</div>
          <div className="w-36 text-right">Data/Hora</div>
          <div className="w-6" />
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto">
          {isLoading && executions.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
            </div>
          ) : executions.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2" data-testid="empty-state">
              <Clock className="text-muted-foreground h-12 w-12" />
              <p className="text-muted-foreground text-sm">Nenhuma execução encontrada</p>
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                >
                  Limpar busca
                </Button>
              )}
            </div>
          ) : (
            executions.map((execution) => (
              <React.Fragment key={execution.id}>
                <ExecutionRow
                  execution={execution}
                  isExpanded={expandedId === execution.id}
                  onClick={() => handleRowClick(execution.id)}
                />
                {expandedId === execution.id && (
                  <ExecutionDetailPanel execution={execution} />
                )}
              </React.Fragment>
            ))
          )}
        </div>

        {/* Pagination */}
        <div className="border-border shrink-0 border-t">
          <Pagination
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
}

