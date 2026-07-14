import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { WorkflowFormPage } from '@/components/features/credit-engine/workflow-form-page';

export const metadata: Metadata = {
  title: 'Novo Workflow | Motor de Crédito',
  description: 'Criar um novo workflow de análise de crédito',
};

export default async function NewWorkflowPage() {
  // Check auth
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return <WorkflowFormPage mode="create" />;
}

