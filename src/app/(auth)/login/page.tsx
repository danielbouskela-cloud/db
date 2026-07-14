'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Logo } from '@/components/ui/logo';
import { Button } from '@/components/ui/button';
import { signIn } from '@/actions/auth';
import { Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  // Check for error params
  React.useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam === 'inactive') {
      setError('Sua conta foi desativada. Entre em contato com o administrador.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn({ email, password });

      if (!result.success) {
        setError(result.error);
        setIsLoading(false);
        return;
      }

      // Redirect to OMS dashboard
      router.push('/oms');
      router.refresh();
    } catch {
      setError('Erro inesperado. Tente novamente.');
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-background border-border rounded-2xl border p-8 shadow-sm">
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <Logo type="Logotype" className="h-10" />
          </div>

          {/* Title */}
          <div className="mb-6 text-center">
            <h1 className="text-foreground text-2xl font-semibold">Entrar no OMS</h1>
            <p className="text-muted-foreground mt-2 text-sm">Sistema de Gestão de Pedidos</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-feedback-error-bg border-feedback-error-border text-feedback-error-text mb-6 flex items-center gap-3 rounded-lg border p-4">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="text-foreground mb-1.5 block text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
                  disabled={isLoading}
                  className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-ring/20 h-11 w-full rounded-lg border pr-4 pl-10 text-sm transition-colors outline-none focus:ring-2 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="text-foreground mb-1.5 block text-sm font-medium"
              >
                Senha
              </label>
              <div className="relative">
                <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                  className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-ring/20 h-11 w-full rounded-lg border pr-4 pl-10 text-sm transition-colors outline-none focus:ring-2 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Submit */}
            <Button type="submit" className="h-11 w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>
          </form>

          {/* Help text */}
          <p className="text-muted-foreground mt-6 text-center text-xs">
            Este sistema é de uso exclusivo. Não há cadastro público.
            <br />
            Contate o administrador para obter acesso.
          </p>
        </div>

        {/* Footer */}
        <p className="text-muted-foreground mt-6 text-center text-xs">
          © 2025 Cayena. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-muted/30 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="bg-background border-border rounded-2xl border p-8 shadow-sm">
              <div className="mb-8 flex justify-center">
                <Logo type="Logotype" className="h-10" />
              </div>
              <div className="text-center">
                <p className="text-muted-foreground">Carregando...</p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
