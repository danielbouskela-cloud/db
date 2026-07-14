'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { createWorkflow, updateWorkflow } from '@/actions/workflows';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;

interface WorkflowFormPageProps {
  mode: 'create' | 'edit';
  workflow?: Workflow;
}

export function WorkflowFormPage({ mode, workflow }: WorkflowFormPageProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    name: workflow?.name || '',
    description: workflow?.description || '',
    status: workflow?.status || 'draft',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'create') {
        const result = await createWorkflow({
          name: formData.name,
          description: formData.description || null,
        });

        if (!result.success) {
          setError(result.error);
          return;
        }

        // Redirect to the new workflow editor
        router.push(`/${result.data.id}/edit`);
      } else if (workflow) {
        const result = await updateWorkflow(workflow.id, {
          name: formData.name,
          description: formData.description || null,
          status: formData.status as 'draft' | 'active' | 'inactive',
        });

        if (!result.success) {
          setError(result.error);
          return;
        }

        router.push('/');
        router.refresh();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-background min-h-screen">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4 -ml-2">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-foreground text-2xl font-bold">
            {mode === 'create' ? 'Novo Workflow' : 'Editar Workflow'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {mode === 'create'
              ? 'Configure as informações básicas do seu workflow'
              : 'Atualize as informações do workflow'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="border-destructive bg-destructive/10 text-destructive rounded-lg border p-4 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Nome *</Label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ex: Análise de Crédito PF"
              required
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border px-4 text-sm focus:ring-1 focus:outline-none"
              data-testid="workflow-name-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva o propósito deste workflow..."
              rows={3}
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg w-full rounded-lg border px-4 py-2 text-sm focus:ring-1 focus:outline-none"
              data-testid="workflow-description-input"
            />
          </div>

          {mode === 'edit' && (
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    status: e.target.value as 'draft' | 'active' | 'inactive',
                  }))
                }
                className="border-border bg-card text-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border px-4 text-sm focus:ring-1 focus:outline-none"
                data-testid="workflow-status-select"
              >
                <option value="draft">Rascunho</option>
                <option value="active">Ativo</option>
                <option value="inactive">Inativo</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} data-testid="submit-workflow-btn">
              {isSubmitting
                ? 'Salvando...'
                : mode === 'create'
                  ? 'Criar Workflow'
                  : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
