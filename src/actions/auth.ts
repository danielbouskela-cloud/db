'use server';

/**
 * Auth Server Actions
 *
 * Handles authentication operations for OMS system.
 * Note: No public signUp - users are created by admins only.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';

// ============================================
// TYPES
// ============================================

export type UserRole = 'admin' | 'analyst' | 'viewer';
export type UserStatus = 'active' | 'inactive' | 'pending';

type ActionResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
      code: number;
    };

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  createdBy: string | null;
}

interface SignInData {
  email: string;
  password: string;
}

// ============================================
// SIGN IN
// ============================================

/**
 * Sign in with email and password
 */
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

      return { success: false, error: 'Falha ao fazer login', code: 401 };
    }

    if (!authData.user) {
      return { success: false, error: 'Falha ao fazer login', code: 401 };
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      logger.error({ error: profileError, context: 'signIn' }, 'Failed to fetch user profile');
      return { success: false, error: 'Perfil de usuário não encontrado', code: 404 };
    }

    // Check if user is active
    if (profile.status !== 'active') {
      await supabase.auth.signOut();
      return {
        success: false,
        error:
          profile.status === 'inactive'
            ? 'Sua conta foi desativada. Entre em contato com o administrador.'
            : 'Sua conta está pendente de ativação.',
        code: 403,
      };
    }

    return {
      success: true,
      data: {
        id: authData.user.id,
        email: authData.user.email || '',
        displayName: profile.display_name,
        phone: profile.phone,
        role: profile.role,
        status: profile.status,
        createdAt: profile.created_at,
        createdBy: profile.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'signIn' }, 'Unexpected error during sign in');
    return { success: false, error: 'Erro inesperado ao fazer login', code: 500 };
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
    return { success: false, error: 'Erro inesperado ao sair', code: 500 };
  }
}

/**
 * Sign out and redirect to login page
 * Use this in form actions where you want automatic redirection
 */
export async function signOutAndRedirect(): Promise<never> {
  await signOut();
  redirect('/login');
}

// ============================================
// GET CURRENT USER
// ============================================

/**
 * Get the currently authenticated user with profile
 * Returns null if not authenticated (no error thrown)
 */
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

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return { success: true, data: null };
    }

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email || '',
        displayName: profile.display_name,
        phone: profile.phone,
        role: profile.role,
        status: profile.status,
        createdAt: profile.created_at,
        createdBy: profile.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getCurrentUser' }, 'Unexpected error getting user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE OWN PROFILE
// ============================================

interface UpdateOwnProfileData {
  displayName?: string;
  phone?: string;
}

/**
 * Update the current user's own profile (limited fields)
 */
export async function updateOwnProfile(
  data: UpdateOwnProfileData
): Promise<ActionResult<UserProfile>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const updateData: Record<string, string> = {};
    if (data.displayName !== undefined) updateData.display_name = data.displayName;
    if (data.phone !== undefined) updateData.phone = data.phone;

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'updateOwnProfile' }, 'Failed to update profile');
      return { success: false, error: 'Falha ao atualizar perfil', code: 500 };
    }

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email || '',
        displayName: profile.display_name,
        phone: profile.phone,
        role: profile.role,
        status: profile.status,
        createdAt: profile.created_at,
        createdBy: profile.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'updateOwnProfile' }, 'Unexpected error updating profile');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
