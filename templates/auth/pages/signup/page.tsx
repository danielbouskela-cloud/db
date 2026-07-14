/**
 * Signup Page Template
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/app/(auth)/signup/page.tsx
 * 2. Create the (auth) route group folder if it doesn't exist
 * 3. Make sure auth components and actions are in place
 */

import { Metadata } from 'next';
import { redirectIfAuthenticated } from '@/lib/auth-utils';
import { AuthForm, AuthFormSwitch } from '@/components/features/auth/auth-form';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a new account',
};

export default async function SignupPage() {
  // Redirect if already authenticated
  await redirectIfAuthenticated('/dashboard');

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
          <p className="text-muted-foreground">
            Enter your details to get started
          </p>
        </div>

        {/* Form */}
        <AuthForm mode="signup" redirectTo="/dashboard" />

        {/* Switch to login */}
        <AuthFormSwitch mode="signup" />

        {/* Terms */}
        <p className="text-center text-xs text-muted-foreground">
          By creating an account, you agree to our{' '}
          <a href="/terms" className="underline underline-offset-4 hover:text-primary">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="underline underline-offset-4 hover:text-primary">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}

