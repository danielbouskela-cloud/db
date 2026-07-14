import { Metadata } from 'next';
import { redirect, notFound } from 'next/navigation';
import { getWorkflowWithNodes } from '@/actions/workflow-nodes';
import { getBureaus } from '@/actions/workflows';
import { WorkflowEditor } from '@/components/features/credit-engine/workflow-editor';

export const dynamic = 'force-dynamic';

interface EditWorkflowPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: EditWorkflowPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getWorkflowWithNodes(id);

  if (!result.success) {
    return { title: 'Workflow não encontrado' };
  }

  return {
    title: `${result.data.name} | Editor | Motor de Crédito`,
    description: result.data.description || 'Editar workflow de análise de crédito',
  };
}

export default async function EditWorkflowPage({ params }: EditWorkflowPageProps) {
  const { id } = await params;

  // Fetch workflow with nodes and connections
  const workflowResult = await getWorkflowWithNodes(id);

  // Handle auth error
  if (!workflowResult.success && workflowResult.code === 401) {
    redirect('/login');
  }

  // Handle not found
  if (!workflowResult.success && workflowResult.code === 404) {
    notFound();
  }

  // Handle other errors
  if (!workflowResult.success) {
    return (
      <main className="bg-background flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-foreground text-xl font-semibold">Erro ao carregar workflow</h1>
          <p className="text-muted-foreground mt-2">{workflowResult.error}</p>
        </div>
      </main>
    );
  }

  // Fetch bureaus
  const bureausResult = await getBureaus();
  const bureaus = bureausResult.success ? bureausResult.data : [];

  return (
    <WorkflowEditor
      workflow={workflowResult.data}
      initialNodes={workflowResult.data.nodes}
      initialConnections={workflowResult.data.connections}
      bureaus={bureaus}
    />
  );
}

