'use client';

/**
 * Auth Form Component
 *
 * Handles login with Cayena internal OAuth API via server action.
 * Only login mode is supported (no signup).
 */

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { loginWithCayena } from '@/actions/auth';
import { syncAuthToSession } from '@/lib/auth/cayena-auth';
import { Button } from '@/components/ui/button';

// ============================================
// TYPES
// ============================================

interface AuthFormProps {
  redirectTo?: string;
  onSuccess?: () => void;
}

// ============================================
// COMPONENT
// ============================================

export function AuthForm({ redirectTo = '/', onSuccess }: AuthFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    startTransition(async () => {
      const result = await loginWithCayena({ email, password });

      if (!result.success) {
        setError(result.error || 'Ocorreu um erro');
        return;
      }

      // Sync cookies to sessionStorage for fast client-side reads
      syncAuthToSession();

      onSuccess?.();
      router.push(redirectTo);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm leading-none font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="nome@exemplo.com"
          required
          autoComplete="email"
          className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm leading-none font-medium">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder="Digite sua senha"
          required
          autoComplete="current-password"
          className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm" role="alert">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  );
}
