'use server';

/**
 * Auth Server Actions
 *
 * Server-side actions for authentication.
 * Adapted from templates/auth for OMS.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';
import type { UserRole } from '@/types/users';

// ============================================
// TYPES
// ============================================

interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: number;
}

interface SignInData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: UserRole;
}

// ============================================
// SIGN IN
// ============================================

/**
 * Sign in with email and password
 */
export async function signIn(data: SignInData): Promise<ActionResult<AuthUser>> {
  try {
    const supabase = await createClient();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      logger.error({ error, context: 'signIn' }, 'Failed to sign in user');

      if (error.message.includes('Invalid login credentials')) {
        return { success: false, error: 'Email ou senha inválidos', code: 401 };
      }

      return { success: false, error: 'Falha ao fazer login', code: 500 };
    }

    if (!authData.user) {
      return { success: false, error: 'Falha ao fazer login', code: 500 };
    }

    // Fetch user profile with role
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('display_name, avatar_url, role, is_active')
      .eq('id', authData.user.id)
      .single();

    // If profile fetch failed due to RLS, use metadata from auth
    if (profileError) {
      logger.warn(
        { error: profileError, userId: authData.user.id },
        'Could not fetch profile, using auth metadata'
      );
      const metadata = authData.user.user_metadata || {};
      return {
        success: true,
        data: {
          id: authData.user.id,
          email: authData.user.email || '',
          displayName: metadata.display_name || null,
          avatarUrl: null,
          role: (metadata.role as UserRole) || 'analyst',
        },
      };
    }

    // Check if account is deactivated
    if (profile && profile.is_active === false) {
      await supabase.auth.signOut();
      return { success: false, error: 'Conta desativada. Contate um administrador.', code: 403 };
    }

    return {
      success: true,
      data: {
        id: authData.user.id,
        email: authData.user.email || '',
        displayName: profile?.display_name || null,
        avatarUrl: profile?.avatar_url || null,
        role: profile?.role || 'analyst',
      },
    };
  } catch (error) {
    logger.error({ error, context: 'signIn' }, 'Unexpected error during sign in');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// SIGN OUT
// ============================================

/**
 * Sign out the current user
 */
export async function signOut(): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      logger.error({ error, context: 'signOut' }, 'Failed to sign out user');
      return { success: false, error: 'Falha ao sair', code: 500 };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'signOut' }, 'Unexpected error during sign out');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

/**
 * Sign out and redirect to login page
 */
export async function signOutAndRedirect(): Promise<never> {
  await signOut();
  redirect('/login');
}

// ============================================
// GET CURRENT USER
// ============================================

/**
 * Get the currently authenticated user with role
 */
export async function getAuthUser(): Promise<ActionResult<AuthUser | null>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { success: true, data: null };
    }

    // Fetch user profile with role
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('display_name, avatar_url, role, is_active')
      .eq('id', user.id)
      .single();

    if (!profile?.is_active) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email || '',
        displayName: profile?.display_name || null,
        avatarUrl: profile?.avatar_url || null,
        role: profile?.role || 'analyst',
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getAuthUser' }, 'Unexpected error getting user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
