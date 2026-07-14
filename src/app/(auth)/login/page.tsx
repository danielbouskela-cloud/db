'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/ui/logo';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { signIn } from '@/lib/actions/auth';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    startTransition(async () => {
      const result = await signIn({ email, password });
      if (result.success) {
        router.push('/');
        router.refresh();
      } else {
        setError(result.error || 'Erro ao fazer login');
      }
    });
  };

  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border-border rounded-xl border p-8 shadow-lg">
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <Logo className="h-10" />
          </div>

          {/* Title */}
          <h1 className="text-foreground mb-2 text-center text-2xl font-bold">
            Bem-vindo de volta
          </h1>
          <p className="text-muted-foreground mb-8 text-center">
            Entre com suas credenciais para acessar o sistema
          </p>

          {/* Error message */}
          {error && (
            <div className="bg-badge-critical-bg border-badge-critical-text/20 text-badge-critical-text mb-6 rounded-lg border p-4 text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="seu@email.com"
                className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border px-4 py-2.5 focus:ring-2 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring w-full rounded-lg border px-4 py-2.5 focus:ring-2 focus:outline-none"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          {/* Help text */}
          <p className="text-muted-foreground mt-6 text-center text-xs">
            Use <code className="bg-muted rounded px-1 py-0.5">admin@example.com</code> /{' '}
            <code className="bg-muted rounded px-1 py-0.5">123456</code> para testar
          </p>
        </div>
      </div>
    </div>
  );
}
