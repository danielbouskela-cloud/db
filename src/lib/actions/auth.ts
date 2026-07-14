'use server';

/**
 * Auth Server Actions
 * Based on templates/auth/actions/auth.ts
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';
import { buildAuthUser, fetchUserProfile, type AuthUser } from '@/lib/auth-utils';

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

// Re-export AuthUser as UserProfile for backwards compatibility
export type UserProfile = AuthUser;

// ============================================
// SIGN IN
// ============================================

export async function signIn(data: SignInData): Promise<ActionResult<UserProfile>> {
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

    const profile = await fetchUserProfile(supabase, authData.user.id);
    return {
      success: true,
      data: buildAuthUser(authData.user.id, authData.user.email, profile),
    };
  } catch (error) {
    logger.error({ error, context: 'signIn' }, 'Unexpected error during sign in');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// SIGN OUT
// ============================================

export async function signOut(): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      logger.error({ error, context: 'signOut' }, 'Failed to sign out user');
      return { success: false, error: 'Falha ao fazer logout', code: 500 };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'signOut' }, 'Unexpected error during sign out');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

export async function signOutAndRedirect(): Promise<never> {
  await signOut();
  redirect('/login');
}

// ============================================
// GET CURRENT USER
// ============================================

export async function getCurrentUser(): Promise<ActionResult<UserProfile | null>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { success: true, data: null };
    }

    const profile = await fetchUserProfile(supabase, user.id);
    return {
      success: true,
      data: buildAuthUser(user.id, user.email, profile),
    };
  } catch (error) {
    logger.error({ error, context: 'getCurrentUser' }, 'Unexpected error getting user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
