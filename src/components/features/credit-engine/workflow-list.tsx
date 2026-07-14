'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { WorkflowCard } from './workflow-card';
import { WorkflowFormModal } from './workflow-form-modal';
import { DeleteWorkflowModal } from './delete-workflow-modal';
import { ApiDocumentationModal } from './api-documentation-modal';
import { duplicateWorkflow } from '@/actions/workflows';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;

interface WorkflowListProps {
  workflows: Workflow[];
}

export function WorkflowList({ workflows }: WorkflowListProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState('');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isDuplicating, setIsDuplicating] = React.useState<string | null>(null);

  // Modal states
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [editingWorkflow, setEditingWorkflow] = React.useState<Workflow | null>(null);
  const [deletingWorkflow, setDeletingWorkflow] = React.useState<Workflow | null>(null);
  const [viewingApiWorkflow, setViewingApiWorkflow] = React.useState<Workflow | null>(null);

  const filteredWorkflows = React.useMemo(() => {
    if (!searchQuery.trim()) return workflows;
    const query = searchQuery.toLowerCase();
    return workflows.filter(
      (wf) => wf.name.toLowerCase().includes(query) || wf.description?.toLowerCase().includes(query)
    );
  }, [workflows, searchQuery]);

  const handleOpenEditor = (workflowId: string) => {
    router.push(`/${workflowId}/edit`);
  };

  const handleEditMetadata = (workflow: Workflow) => {
    setEditingWorkflow(workflow);
  };

  const handleDuplicate = async (workflowId: string) => {
    setIsDuplicating(workflowId);
    try {
      const result = await duplicateWorkflow(workflowId);
      if (!result.success) {
        // TODO: Show toast error
        // Error is already logged server-side
      }
      router.refresh();
    } finally {
      setIsDuplicating(null);
    }
  };

  const handleViewApi = (workflow: Workflow) => {
    setViewingApiWorkflow(workflow);
  };

  const handleSuccess = () => {
    router.refresh();
  };

  if (workflows.length === 0) {
    return (
      <>
        <div className="flex min-h-[400px] items-center justify-center">
          <FeedbackState
            type="empty"
            title="Nenhum workflow ainda"
            description="Crie seu primeiro workflow de análise de crédito para começar."
            showPrimaryButton
            showSecondaryButton={false}
            primaryButtonLabel="Criar Workflow"
            onPrimaryClick={() => setShowCreateModal(true)}
          />
        </div>

        <WorkflowFormModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleSuccess}
          mode="create"
        />
      </>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border pr-4 pl-10 text-sm focus:ring-1 focus:outline-none"
              data-testid="search-workflows-input"
            />
          </div>
          <Button onClick={() => setShowCreateModal(true)} data-testid="create-workflow-btn">
            <Plus className="mr-2 h-4 w-4" />
            Novo Workflow
          </Button>
        </div>

        {/* Workflow List */}
        {filteredWorkflows.length === 0 ? (
          <div className="border-border bg-card flex min-h-[200px] items-center justify-center rounded-lg border p-8">
            <p className="text-muted-foreground" data-testid="no-results-message">
              Nenhum workflow encontrado para &quot;{searchQuery}&quot;
            </p>
          </div>
        ) : (
          <div className="space-y-3" data-testid="workflows-list">
            {filteredWorkflows.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                onOpenEditor={() => handleOpenEditor(workflow.id)}
                onEditMetadata={() => handleEditMetadata(workflow)}
                onDuplicate={() => handleDuplicate(workflow.id)}
                onViewApi={() => handleViewApi(workflow)}
                onDelete={() => setDeletingWorkflow(workflow)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Workflow Modal */}
      <WorkflowFormModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleSuccess}
        mode="create"
      />

      {/* Edit Workflow Modal */}
      <WorkflowFormModal
        isOpen={editingWorkflow !== null}
        onClose={() => setEditingWorkflow(null)}
        onSuccess={handleSuccess}
        mode="edit"
        workflow={editingWorkflow}
      />

      {/* Delete Workflow Modal */}
      <DeleteWorkflowModal
        isOpen={deletingWorkflow !== null}
        onClose={() => setDeletingWorkflow(null)}
        onSuccess={handleSuccess}
        workflow={deletingWorkflow}
      />

      {/* API Documentation Modal */}
      {viewingApiWorkflow && (
        <ApiDocumentationModal
          workflow={viewingApiWorkflow}
          isOpen={viewingApiWorkflow !== null}
          onClose={() => setViewingApiWorkflow(null)}
        />
      )}
    </>
  );
}
