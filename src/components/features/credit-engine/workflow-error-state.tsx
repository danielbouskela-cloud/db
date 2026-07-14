'use client';

/**
 * Workflow Error State
 * Client component to handle error display with reload functionality
 */

import { FeedbackState } from '@/components/ui/feedback-state';

interface WorkflowErrorStateProps {
  errorMessage: string;
}

export function WorkflowErrorState({ errorMessage }: WorkflowErrorStateProps) {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <FeedbackState
      type="error"
      title="Erro ao carregar workflows"
      description={errorMessage}
      showPrimaryButton
      primaryButtonLabel="Tentar novamente"
      onPrimaryClick={handleRetry}
    />
  );
}

