/**
 * Auth Utilities for Server Components
 *
 * Use these helpers in Server Components to check authentication
 * and authorization without making additional API calls.
 *
 * This is a generic version that can be extended with role-based
 * access control (RBAC) as needed for specific apps.
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/**
 * Get the current user if authenticated, or null if not
 * Does NOT redirect - use when auth is optional
 */
export async function getOptionalUser(): Promise<AuthUser | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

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
 * Require authentication - redirects to login if not authenticated
 * Use in pages that require login
 */
export async function requireAuth(redirectTo = '/login'): Promise<AuthUser> {
  const user = await getOptionalUser();

  if (!user) {
    redirect(redirectTo);
  }

  return user;
}

/**
 * Redirect authenticated users away from public pages
 * Use this in login/signup pages to redirect already-authenticated users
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

