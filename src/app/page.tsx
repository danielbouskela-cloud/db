import { Metadata } from 'next';
import { getWorkflows } from '@/actions/workflows';
import { WorkflowList } from '@/components/features/credit-engine/workflow-list';
import { WorkflowErrorState } from '@/components/features/credit-engine/workflow-error-state';
import { UserMenu } from '@/components/features/auth/user-menu';
import { Logo } from '@/components/ui/logo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Motor de Crédito',
  description: 'Gerencie seus workflows de análise de crédito',
};

export default async function HomePage() {
  const result = await getWorkflows();

  // Handle errors
  if (!result.success) {
    return (
      <main className="bg-background min-h-screen">
        {/* Header */}
        <header className="border-border bg-card border-b">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <Logo type="Logotype" className="h-8" />
            <UserMenu />
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <WorkflowErrorState errorMessage={result.error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen">
      {/* Header */}
      <header className="border-border bg-card border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo type="Logotype" className="h-8" />
          <UserMenu />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-foreground text-2xl font-bold sm:text-3xl">Motor de Crédito</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie seus workflows de análise de crédito
          </p>
        </div>

        {/* Workflow List */}
        <WorkflowList workflows={result.data} />
      </div>
    </main>
  );
}

