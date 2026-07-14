/**
 * Auth Utility Functions
 *
 * Server Component helpers for authentication in OMS.
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { UserRole } from '@/types/users';

// ============================================
// TYPES
// ============================================

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: UserRole;
}

// ============================================
// SERVER COMPONENT HELPERS
// ============================================

/**
 * Get the current user or redirect to login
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

  // Fetch profile data with role
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('display_name, avatar_url, role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile?.is_active) {
    redirect(redirectTo);
  }

  return {
    id: user.id,
    email: user.email || '',
    displayName: profile?.display_name || null,
    avatarUrl: profile?.avatar_url || null,
    role: profile?.role || 'analyst',
  };
}

/**
 * Require admin role or redirect
 */
export async function requireAdmin(redirectTo = '/pedidos'): Promise<AuthUser> {
  const user = await requireAuth();

  if (user.role !== 'admin') {
    redirect(redirectTo);
  }

  return user;
}

/**
 * Get the current user if authenticated (doesn't redirect)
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
    .select('display_name, avatar_url, role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile?.is_active) {
    return null;
  }

  return {
    id: user.id,
    email: user.email || '',
    displayName: profile?.display_name || null,
    avatarUrl: profile?.avatar_url || null,
    role: profile?.role || 'analyst',
  };
}

/**
 * Redirect authenticated users away from login page
 */
export async function redirectIfAuthenticated(redirectTo = '/pedidos'): Promise<void> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    // Check if user is active
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('is_active')
      .eq('id', user.id)
      .single();

    if (profile?.is_active) {
      redirect(redirectTo);
    }
  }
}
