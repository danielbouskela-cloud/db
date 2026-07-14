/**
 * Auth Utility Functions for Server Components
 */

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';

// ============================================
// TYPES
// ============================================

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: 'admin' | 'analyst' | 'operator';
  initials: string | null;
}

interface UserProfile {
  display_name: string | null;
  avatar_url: string | null;
  role: 'admin' | 'analyst' | 'operator';
  initials: string | null;
}

// ============================================
// SHARED HELPERS
// ============================================

/**
 * Build AuthUser object from Supabase user and profile data
 */
export function buildAuthUser(
  userId: string,
  email: string | undefined,
  profile: UserProfile | null
): AuthUser {
  return {
    id: userId,
    email: email || '',
    displayName: profile?.display_name || null,
    avatarUrl: profile?.avatar_url || null,
    role: profile?.role || 'operator',
    initials: profile?.initials || null,
  };
}

/**
 * Fetch user profile from database
 */
export async function fetchUserProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<UserProfile | null> {
  const { data } = await supabase
    .from('user_profiles')
    .select('display_name, avatar_url, role, initials')
    .eq('id', userId)
    .single();
  return data;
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

  const profile = await fetchUserProfile(supabase, user.id);
  return buildAuthUser(user.id, user.email, profile);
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

  const profile = await fetchUserProfile(supabase, user.id);
  return buildAuthUser(user.id, user.email, profile);
}

/**
 * Redirect authenticated users away from public pages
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
