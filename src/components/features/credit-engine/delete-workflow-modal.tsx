'use client';

import * as React from 'react';
import { Modal } from '@/components/ui/modal';
import { deleteWorkflow } from '@/actions/workflows';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;

interface DeleteWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  workflow: Workflow | null;
}

export function DeleteWorkflowModal({
  isOpen,
  onClose,
  onSuccess,
  workflow,
}: DeleteWorkflowModalProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen]);

  const handleDelete = async () => {
    if (!workflow?.id) {
      setError('Workflow inválido');
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const result = await deleteWorkflow(workflow.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      onSuccess();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Excluir Workflow"
      description={`Tem certeza que deseja excluir "${workflow?.name}"? Esta ação não pode ser desfeita.`}
      primaryAction={{
        label: isDeleting ? 'Excluindo...' : 'Excluir',
        onClick: handleDelete,
        variant: 'destructive',
        loading: isDeleting,
        disabled: isDeleting,
      }}
      secondaryAction={{
        label: 'Cancelar',
        onClick: onClose,
        disabled: isDeleting,
      }}
    >
      {error && (
        <div className="border-destructive bg-destructive/10 text-destructive rounded-lg border p-3 text-sm">
          {error}
        </div>
      )}
    </Modal>
  );
}

