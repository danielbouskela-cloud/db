/**
 * Login Page Template
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/app/(auth)/login/page.tsx
 * 2. Create the (auth) route group folder if it doesn't exist
 * 3. Make sure auth components and actions are in place
 */

import { Metadata } from 'next';
import { redirectIfAuthenticated } from '@/lib/auth-utils';
import { AuthForm, AuthFormSwitch } from '@/components/features/auth/auth-form';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your account',
};

interface LoginPageProps {
  searchParams: Promise<{ redirectTo?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  // Redirect if already authenticated
  await redirectIfAuthenticated('/dashboard');

  const { redirectTo } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground">
            Enter your email to sign in to your account
          </p>
        </div>

        {/* Form */}
        <AuthForm mode="login" redirectTo={redirectTo || '/dashboard'} />

        {/* Switch to signup */}
        <AuthFormSwitch mode="login" />

        {/* Forgot password link */}
        <p className="text-center text-sm">
          <a
            href="/forgot-password"
            className="text-muted-foreground underline-offset-4 hover:underline"
          >
            Forgot your password?
          </a>
        </p>
      </div>
    </div>
  );
}

