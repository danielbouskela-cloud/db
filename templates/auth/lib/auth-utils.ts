/**
 * Auth Utility Functions
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/lib/auth-utils.ts
 * 2. Use requireAuth() in Server Components that need authentication
 * 3. Use getOptionalUser() when auth is optional
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

// ============================================
// TYPES
// ============================================

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

// ============================================
// SERVER COMPONENT HELPERS
// ============================================

/**
 * Get the current user or redirect to login
 * Use this in Server Components that require authentication
 *
 * @example
 * ```tsx
 * // In a Server Component
 * export default async function DashboardPage() {
 *   const user = await requireAuth();
 *   return <div>Welcome, {user.displayName || user.email}!</div>;
 * }
 * ```
 */
export async function requireAuth(redirectTo = '/login'): Promise<AuthUser> {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect(redirectTo);
  }

  // Fetch profile data
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('display_name, avatar_url')
    .eq('id', user.id)
    .single();

  return {
    id: user.id,
    email: user.email || '',
    displayName: profile?.display_name || null,
    avatarUrl: profile?.avatar_url || null,
  };
}

/**
 * Get the current user if authenticated (doesn't redirect)
 * Use this in Server Components where auth is optional
 *
 * @example
 * ```tsx
 * // In a Server Component
 * export default async function HomePage() {
 *   const user = await getOptionalUser();
 *   return user
 *     ? <div>Welcome back, {user.email}!</div>
 *     : <div>Welcome! Please sign in.</div>;
 * }
 * ```
 */
export async function getOptionalUser(): Promise<AuthUser | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Fetch profile data
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('display_name, avatar_url')
    .eq('id', user.id)
    .single();

  return {
    id: user.id,
    email: user.email || '',
    displayName: profile?.display_name || null,
    avatarUrl: profile?.avatar_url || null,
  };
}

/**
 * Redirect authenticated users away from public pages
 * Use this in login/signup pages to redirect already-authenticated users
 *
 * @example
 * ```tsx
 * // In login page Server Component
 * export default async function LoginPage() {
 *   await redirectIfAuthenticated('/dashboard');
 *   return <LoginForm />;
 * }
 * ```
 */
export async function redirectIfAuthenticated(redirectTo = '/'): Promise<void> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(redirectTo);
  }
}


