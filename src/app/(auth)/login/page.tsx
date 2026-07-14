import { Suspense } from 'react';
import { Logo } from '@/components/ui/logo';
import { AuthForm } from '@/components/features/auth';
import { redirectIfAuthenticated } from '@/lib/auth-utils';

export default async function LoginPage() {
  // Redirect to main page if already authenticated
  await redirectIfAuthenticated('/pedidos');

  return (
    <div className="w-full max-w-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo type="Symbol" className="size-12" />
        <div>
          <h1 className="text-foreground text-2xl font-semibold">OMS</h1>
          <p className="text-muted-foreground text-sm">Sistema de Gerenciamento de Pedidos</p>
        </div>
      </div>

      {/* Form Card */}
      <div className="border-border bg-card rounded-lg border p-6 shadow-sm">
        <Suspense fallback={<div className="bg-muted h-48 animate-pulse rounded" />}>
          <AuthForm />
        </Suspense>
      </div>

      {/* Footer */}
      <p className="text-muted-foreground text-center text-xs">
        Acesso restrito a usuários autorizados
      </p>
    </div>
  );
}
