'use client';

import * as React from 'react';
import { Modal } from '@/components/ui/modal';
import { Label } from '@/components/ui/label';
import { createWorkflow, updateWorkflow } from '@/actions/workflows';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;

interface WorkflowFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  mode: 'create' | 'edit';
  workflow?: Workflow | null;
}

export function WorkflowFormModal({
  isOpen,
  onClose,
  onSuccess,
  mode,
  workflow,
}: WorkflowFormModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    status: 'draft' as 'draft' | 'active' | 'inactive',
  });

  // Reset form when modal opens with workflow data
  React.useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && workflow) {
        setFormData({
          name: workflow.name,
          description: workflow.description || '',
          status: workflow.status,
        });
      } else {
        setFormData({
          name: '',
          description: '',
          status: 'draft',
        });
      }
      setError(null);
    }
  }, [isOpen, mode, workflow]);

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Nome é obrigatório');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === 'create') {
        const result = await createWorkflow({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
        });

        if (!result.success) {
          setError(result.error);
          return;
        }
      } else if (workflow) {
        const result = await updateWorkflow(workflow.id, {
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          status: formData.status,
        });

        if (!result.success) {
          setError(result.error);
          return;
        }
      }

      onSuccess();
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Novo Workflow' : 'Editar Workflow'}
      description={
        mode === 'create'
          ? 'Configure as informações básicas do seu workflow'
          : 'Atualize as informações do workflow'
      }
      primaryAction={{
        label: isSubmitting ? 'Salvando...' : mode === 'create' ? 'Criar Workflow' : 'Salvar',
        onClick: handleSubmit,
        loading: isSubmitting,
        disabled: isSubmitting || !formData.name.trim(),
      }}
      secondaryAction={{
        label: 'Cancelar',
        onClick: onClose,
        disabled: isSubmitting,
      }}
    >
      <div className="space-y-4">
        {error && (
          <div className="border-destructive bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="workflow-name">Nome *</Label>
          <input
            id="workflow-name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Ex: Análise de Crédito PF"
            className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border px-4 text-sm focus:ring-1 focus:outline-none"
            data-testid="workflow-name-input"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="workflow-description">Descrição</Label>
          <textarea
            id="workflow-description"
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
            <Label htmlFor="workflow-status">Status</Label>
            <select
              id="workflow-status"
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
      </div>
    </Modal>
  );
}
