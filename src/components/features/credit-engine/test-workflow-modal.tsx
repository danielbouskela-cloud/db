'use client';

import * as React from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getExampleContext } from '@/lib/credit-engine/context-fields';

interface NodeTraceEntry {
  nodeId: string;
  nodeLabel: string;
  type: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  result?: boolean;
  condition?: string;
  bureauId?: string;
  decisionType?: string;
  durationMs: number;
}

interface ExecutionResult {
  decision: 'approved' | 'denied' | 'manual_review';
  paymentMethods?: string[];
  limit?: number;
  paymentTerm?: number;
  executionId: string;
  trace: NodeTraceEntry[];
  durationMs?: number;
  isTest: boolean;
  error?: string;
  code?: string;
}

interface TestWorkflowModalProps {
  workflowId: string;
  workflowName: string;
  isOpen: boolean;
  onClose: () => void;
}

// Use single source of truth for context fields
const DEFAULT_CONTEXT = getExampleContext();

export function TestWorkflowModal({
  workflowId,
  workflowName,
  isOpen,
  onClose,
}: TestWorkflowModalProps) {
  const [contextJson, setContextJson] = React.useState(JSON.stringify(DEFAULT_CONTEXT, null, 2));
  const [isExecuting, setIsExecuting] = React.useState(false);
  const [result, setResult] = React.useState<ExecutionResult | null>(null);
  const [jsonError, setJsonError] = React.useState<string | null>(null);
  const [expandedTrace, setExpandedTrace] = React.useState<Set<string>>(new Set());

  const handleContextChange = (value: string) => {
    setContextJson(value);
    setJsonError(null);
    try {
      JSON.parse(value);
    } catch {
      setJsonError('JSON inválido');
    }
  };

  const handleExecute = async () => {
    // Validate JSON
    let context: Record<string, unknown>;
    try {
      context = JSON.parse(contextJson);
    } catch {
      setJsonError('JSON inválido');
      return;
    }

    setIsExecuting(true);
    setResult(null);

    try {
      const response = await fetch(`/api/credit/${workflowId}/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ context }),
      });

      const data = await response.json();

      if (!response.ok) {
        setResult({
          decision: 'denied',
          error: data.error || 'Erro desconhecido',
          code: data.code,
          executionId: data.executionId || 'unknown',
          trace: data.trace || [],
          isTest: true,
        });
      } else {
        setResult(data);
      }
    } catch (error) {
      setResult({
        decision: 'denied',
        error: error instanceof Error ? error.message : 'Erro de conexão',
        code: 'NETWORK_ERROR',
        executionId: 'unknown',
        trace: [],
        isTest: true,
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const toggleTraceExpand = (nodeId: string) => {
    setExpandedTrace((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const getDecisionIcon = (decision: string) => {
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
  };

  const getDecisionBadgeVariant = (decision: string) => {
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
  };

  const getDecisionLabel = (decision: string) => {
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
  };

  const getNodeTypeLabel = (type: string) => {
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
  };

  const handleClose = () => {
    setResult(null);
    setJsonError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Testar Workflow" description={workflowName}>
      <div className="space-y-6">
        {/* Context Input */}
        <div className="space-y-2">
          <Label htmlFor="context-input">Contexto (JSON)</Label>
          <textarea
            id="context-input"
            data-testid="test-context-input"
            className={cn(
              'h-40 w-full rounded-md border px-3 py-2 font-mono text-sm',
              'bg-muted/50 text-foreground',
              'focus:ring-primary focus:border-transparent focus:ring-2 focus:outline-none',
              jsonError && 'border-negative'
            )}
            value={contextJson}
            onChange={(e) => handleContextChange(e.target.value)}
            placeholder='{"cnpj": "12.345.678/0001-99", "requestedLimit": 50000}'
          />
          {jsonError && <p className="text-negative text-sm">{jsonError}</p>}
        </div>

        {/* Execute Button */}
        <Button
          className="w-full"
          onClick={handleExecute}
          disabled={isExecuting || !!jsonError}
          data-testid="execute-test-btn"
        >
          {isExecuting ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Executando...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Executar Teste
            </>
          )}
        </Button>

        {/* Result Display */}
        {result && (
          <div className="space-y-4" data-testid="test-result">
            {/* Decision Header */}
            <div
              className={cn(
                'rounded-lg border p-4',
                result.error
                  ? 'border-negative/50 bg-negative/5'
                  : result.decision === 'approved'
                    ? 'border-positive/50 bg-positive/5'
                    : result.decision === 'denied'
                      ? 'border-negative/50 bg-negative/5'
                      : 'border-caution/50 bg-caution/5'
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getDecisionIcon(result.decision)}
                  <div>
                    <Badge
                      variant={
                        getDecisionBadgeVariant(result.decision) as
                          | 'success'
                          | 'critical'
                          | 'caution'
                          | 'default'
                      }
                      strong
                      data-testid="test-decision-badge"
                    >
                      {result.error ? 'Erro' : getDecisionLabel(result.decision)}
                    </Badge>
                    {result.error && <p className="text-negative mt-1 text-sm">{result.error}</p>}
                  </div>
                </div>
                {result.durationMs && (
                  <div className="text-muted-foreground flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4" />
                    {result.durationMs}ms
                  </div>
                )}
              </div>

              {/* Approval Details */}
              {result.decision === 'approved' && !result.error && (
                <div className="border-border mt-4 space-y-2 border-t pt-4">
                  {result.limit !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Limite:</span>
                      <span className="text-foreground font-medium">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL',
                        }).format(result.limit)}
                      </span>
                    </div>
                  )}
                  {result.paymentTerm !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Prazo de Pagamento:</span>
                      <span className="text-foreground font-medium">{result.paymentTerm} dias</span>
                    </div>
                  )}
                  {result.paymentMethods && result.paymentMethods.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Métodos de Pagamento:</span>
                      <span className="text-foreground font-medium">
                        {result.paymentMethods.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Execution Trace */}
            {result.trace && result.trace.length > 0 && (
              <div className="space-y-2">
                <Label>Trace de Execução</Label>
                <div className="space-y-2" data-testid="execution-trace">
                  {result.trace.map((entry, index) => (
                    <div
                      key={`${entry.nodeId}-${index}`}
                      className="border-border overflow-hidden rounded-lg border"
                    >
                      <button
                        type="button"
                        className="bg-muted/30 hover:bg-muted/50 flex w-full items-center justify-between px-4 py-2 transition-colors"
                        onClick={() => toggleTraceExpand(entry.nodeId)}
                        aria-label={`Expandir trace de ${entry.nodeLabel}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-muted-foreground w-6 font-mono text-xs">
                            #{index + 1}
                          </span>
                          <Badge variant="default" strong={false}>
                            {getNodeTypeLabel(entry.type)}
                          </Badge>
                          <span className="text-sm font-medium">{entry.nodeLabel}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground text-xs">
                            {entry.durationMs}ms
                          </span>
                          {entry.result !== undefined && (
                            <Badge variant={entry.result ? 'success' : 'critical'} strong={false}>
                              {entry.result ? 'true' : 'false'}
                            </Badge>
                          )}
                          {expandedTrace.has(entry.nodeId) ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </div>
                      </button>

                      {expandedTrace.has(entry.nodeId) && (
                        <div className="bg-background space-y-2 px-4 py-3 font-mono text-xs">
                          {entry.bureauId && (
                            <div>
                              <span className="text-muted-foreground">Bureau: </span>
                              <span className="text-foreground">{entry.bureauId}</span>
                            </div>
                          )}
                          {entry.condition && (
                            <div>
                              <span className="text-muted-foreground">Condição: </span>
                              <span className="text-foreground">{entry.condition}</span>
                            </div>
                          )}
                          {entry.decisionType && (
                            <div>
                              <span className="text-muted-foreground">Tipo: </span>
                              <span className="text-foreground">{entry.decisionType}</span>
                            </div>
                          )}
                          {entry.output && Object.keys(entry.output).length > 0 && (
                            <div>
                              <span className="text-muted-foreground">Output:</span>
                              <pre className="bg-muted/50 mt-1 overflow-x-auto rounded p-2">
                                {JSON.stringify(entry.output, null, 2)}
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
        )}
      </div>
    </Modal>
  );
}
