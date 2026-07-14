'use client';

import { GitBranch, MoreHorizontal, Copy, Code, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;

interface WorkflowCardProps {
  workflow: Workflow;
  onOpenEditor: () => void;
  onEditMetadata: () => void;
  onDuplicate: () => void;
  onViewApi: () => void;
  onDelete: () => void;
}

export function WorkflowCard({
  workflow,
  onOpenEditor,
  onEditMetadata,
  onDuplicate,
  onViewApi,
  onDelete,
}: WorkflowCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusVariant = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'caution';
      case 'inactive':
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'draft':
        return 'Rascunho';
      case 'inactive':
      default:
        return 'Inativo';
    }
  };

  return (
    <div
      className="border-border bg-card hover:bg-muted/30 flex items-center justify-between rounded-lg border p-4 transition-colors"
      data-testid={`workflow-card-${workflow.id}`}
    >
      <div className="flex items-center gap-4">
        <div className="bg-btn-primary-bg/10 flex h-10 w-10 items-center justify-center rounded-lg">
          <GitBranch className="text-btn-primary-bg h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-foreground font-semibold">{workflow.name}</h3>
            <Badge variant={getStatusVariant(workflow.status)} strong={false}>
              {getStatusLabel(workflow.status)}
            </Badge>
          </div>
          {workflow.description && (
            <p className="text-muted-foreground mt-0.5 text-sm">{workflow.description}</p>
          )}
          <div className="text-muted-foreground mt-2 flex items-center gap-3 text-xs">
            <span>Atualizado em {formatDate(workflow.updated_at)}</span>
            <span className="text-border">•</span>
            <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs">
              {workflow.api_endpoint}
            </code>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onOpenEditor} data-testid="edit-workflow-btn">
          Editar
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Mais opções">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEditMetadata} data-testid="edit-metadata-btn">
              <Pencil className="mr-2 h-4 w-4" />
              Editar Dados
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate} data-testid="duplicate-workflow-btn">
              <Copy className="mr-2 h-4 w-4" />
              Duplicar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onViewApi}>
              <Code className="mr-2 h-4 w-4" />
              Ver API
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              className="text-destructive"
              data-testid="delete-workflow-btn"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
