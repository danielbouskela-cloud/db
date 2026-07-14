'use client';

/**
 * Auth Form Component
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/components/features/auth/auth-form.tsx
 * 2. Make sure you have the auth actions copied to src/actions/auth.ts
 * 3. Customize styling to match your design system
 *
 * This component handles both login and signup modes.
 */

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, signUp } from '../actions/auth';
import { Button } from '@/components/ui/button';

// ============================================
// TYPES
// ============================================

interface AuthFormProps {
  mode: 'login' | 'signup';
  redirectTo?: string;
  onSuccess?: () => void;
}

// ============================================
// COMPONENT
// ============================================

export function AuthForm({ mode, redirectTo = '/', onSuccess }: AuthFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const displayName = formData.get('displayName') as string | null;

    startTransition(async () => {
      const result =
        mode === 'login'
          ? await signIn({ email, password })
          : await signUp({ email, password, displayName: displayName || undefined });

      if (!result.success) {
        setError(result.error || 'An error occurred');
        return;
      }

      onSuccess?.();
      router.push(redirectTo);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Display Name (signup only) */}
      {mode === 'signup' && (
        <div className="space-y-2">
          <label
            htmlFor="displayName"
            className="text-sm font-medium leading-none"
          >
            Name
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            placeholder="Your name"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      )}

      {/* Email */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium leading-none">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="name@example.com"
          required
          autoComplete="email"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Password */}
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium leading-none">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder={mode === 'signup' ? 'Create a password' : 'Enter your password'}
          required
          minLength={6}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* Error Message */}
      {error && (
        <div
          className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Submit Button */}
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending
          ? mode === 'login'
            ? 'Signing in...'
            : 'Creating account...'
          : mode === 'login'
            ? 'Sign in'
            : 'Create account'}
      </Button>
    </form>
  );
}

// ============================================
// SUB-COMPONENTS
// ============================================

/**
 * Link to switch between login and signup
 */
interface AuthFormSwitchProps {
  mode: 'login' | 'signup';
}

export function AuthFormSwitch({ mode }: AuthFormSwitchProps) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {mode === 'login' ? (
        <>
          Don&apos;t have an account?{' '}
          <a href="/signup" className="text-primary underline-offset-4 hover:underline">
            Sign up
          </a>
        </>
      ) : (
        <>
          Already have an account?{' '}
          <a href="/login" className="text-primary underline-offset-4 hover:underline">
            Sign in
          </a>
        </>
      )}
    </p>
  );
}

