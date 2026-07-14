'use client';

import * as React from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { Tables } from '@/lib/supabase/database.types';
import { getExampleContext } from '@/lib/credit-engine/context-fields';

type Workflow = Tables<'workflows'>;

interface ApiDocumentationModalProps {
  workflow: Pick<Workflow, 'id' | 'name' | 'api_endpoint'>;
  isOpen: boolean;
  onClose: () => void;
}

export function ApiDocumentationModal({ workflow, isOpen, onClose }: ApiDocumentationModalProps) {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const fullEndpoint = `${baseUrl}${workflow.api_endpoint}`;

  const exampleContext = getExampleContext();
  const exampleRequest = JSON.stringify(
    { context: exampleContext },
    null,
    2
  );

  const exampleResponse = JSON.stringify(
    {
      decision: 'approved',
      executionId: 'exec_abc123',
      limit: 50000,
      paymentTerm: 30,
      paymentMethods: ['boleto', 'pix'],
      durationMs: 142,
    },
    null,
    2
  );

  const curlCommand = `curl -X POST '${fullEndpoint}' \\
  -H 'Content-Type: application/json' \\
  -d '${JSON.stringify({ context: exampleContext })}'`;

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Fallback - some browsers block clipboard access
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Documentação da API"
      description={workflow.name}
      className="md:w-[600px]"
    >
      <div className="space-y-6">
        {/* Endpoint URL */}
        <div className="space-y-2">
          <Label>Endpoint</Label>
          <div className="flex items-center gap-2">
            <code
              className={cn(
                'bg-muted text-foreground flex-1 overflow-x-auto rounded-md px-3 py-2 font-mono text-sm',
                'border border-border'
              )}
              data-testid="api-endpoint"
            >
              POST {fullEndpoint}
            </code>
            <Button
              variant="outline"
              size="icon"
              className="shrink-0"
              onClick={() => copyToClipboard(fullEndpoint, 'endpoint')}
              aria-label="Copiar endpoint"
            >
              {copiedField === 'endpoint' ? (
                <Check className="h-4 w-4 text-positive" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Request Example */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Corpo da Requisição (JSON)</Label>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => copyToClipboard(exampleRequest, 'request')}
            >
              {copiedField === 'request' ? (
                <>
                  <Check className="mr-1 h-3 w-3 text-positive" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="mr-1 h-3 w-3" />
                  Copiar
                </>
              )}
            </Button>
          </div>
          <pre
            className={cn(
              'bg-muted/50 text-foreground overflow-x-auto rounded-md p-3 font-mono text-sm',
              'border border-border'
            )}
          >
            {exampleRequest}
          </pre>
        </div>

        {/* Response Example */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Exemplo de Resposta</Label>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => copyToClipboard(exampleResponse, 'response')}
            >
              {copiedField === 'response' ? (
                <>
                  <Check className="mr-1 h-3 w-3 text-positive" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="mr-1 h-3 w-3" />
                  Copiar
                </>
              )}
            </Button>
          </div>
          <pre
            className={cn(
              'bg-muted/50 text-foreground overflow-x-auto rounded-md p-3 font-mono text-sm',
              'border border-border'
            )}
          >
            {exampleResponse}
          </pre>
        </div>

        {/* cURL Example */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Exemplo cURL</Label>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => copyToClipboard(curlCommand, 'curl')}
            >
              {copiedField === 'curl' ? (
                <>
                  <Check className="mr-1 h-3 w-3 text-positive" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="mr-1 h-3 w-3" />
                  Copiar
                </>
              )}
            </Button>
          </div>
          <pre
            className={cn(
              'bg-muted/50 text-foreground overflow-x-auto whitespace-pre-wrap break-all rounded-md p-3 font-mono text-sm',
              'border border-border'
            )}
          >
            {curlCommand}
          </pre>
        </div>

        {/* Response Codes */}
        <div className="space-y-2">
          <Label>Códigos de Resposta</Label>
          <div className="border-border divide-border divide-y rounded-md border">
            <div className="flex items-center gap-4 px-3 py-2">
              <code className="bg-positive/10 text-positive rounded px-2 py-0.5 text-xs font-semibold">
                200
              </code>
              <span className="text-muted-foreground text-sm">
                Execução bem-sucedida com decisão
              </span>
            </div>
            <div className="flex items-center gap-4 px-3 py-2">
              <code className="bg-negative/10 text-negative rounded px-2 py-0.5 text-xs font-semibold">
                400
              </code>
              <span className="text-muted-foreground text-sm">
                Requisição inválida (JSON malformado)
              </span>
            </div>
            <div className="flex items-center gap-4 px-3 py-2">
              <code className="bg-negative/10 text-negative rounded px-2 py-0.5 text-xs font-semibold">
                404
              </code>
              <span className="text-muted-foreground text-sm">Workflow não encontrado</span>
            </div>
            <div className="flex items-center gap-4 px-3 py-2">
              <code className="bg-negative/10 text-negative rounded px-2 py-0.5 text-xs font-semibold">
                500
              </code>
              <span className="text-muted-foreground text-sm">Erro interno de execução</span>
            </div>
          </div>
        </div>

        {/* Tip */}
        <div className="bg-muted/50 border-border rounded-md border p-3">
          <div className="flex items-start gap-2">
            <ExternalLink className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
            <p className="text-muted-foreground text-sm">
              Use a opção <strong>&quot;Testar&quot;</strong> no editor para executar o workflow com
              dados de teste antes de integrar em produção.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

