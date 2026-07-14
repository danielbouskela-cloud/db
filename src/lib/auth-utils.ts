/**
 * Auth Utilities for Server Components
 *
 * Use these helpers in Server Components to check authentication
 * and authorization without making additional API calls.
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { UserRole, UserStatus } from '@/actions/auth';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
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
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) return null;

  return {
    id: user.id,
    email: user.email || '',
    displayName: profile.display_name,
    phone: profile.phone,
    role: profile.role as UserRole,
    status: profile.status as UserStatus,
  };
}

/**
 * Require authentication - redirects to login if not authenticated
 * Use in pages that require login
 */
export async function requireAuth(): Promise<AuthUser> {
  const user = await getOptionalUser();

  if (!user) {
    redirect('/login');
  }

  // Also check if user is active
  if (user.status !== 'active') {
    redirect('/login?error=inactive');
  }

  return user;
}

/**
 * Require admin role - redirects to home if not admin
 * Use in pages that require admin access
 */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth();

  if (user.role !== 'admin') {
    redirect('/oms?error=unauthorized');
  }

  return user;
}

/**
 * Check if user has one of the allowed roles
 */
export function hasRole(user: AuthUser, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(user.role);
}

/**
 * Check if user can perform write operations
 * Viewers can only read, not create/update/delete
 */
export function canWrite(user: AuthUser): boolean {
  return user.role === 'admin' || user.role === 'analyst';
}

/**
 * Check if user is admin
 */
export function isAdmin(user: AuthUser): boolean {
  return user.role === 'admin';
}

