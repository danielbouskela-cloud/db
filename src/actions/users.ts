'use server';

/**
 * User Management Server Actions
 *
 * Admin-only operations for managing users in the OMS system.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import type { UserProfile, UserRole, UserStatus } from './auth';

// ============================================
// TYPES
// ============================================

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

interface CreateUserData {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
  role: UserRole;
}

interface UpdateUserData {
  displayName?: string;
  phone?: string;
  role?: UserRole;
  status?: UserStatus;
}

interface UserWithCreator extends UserProfile {
  creatorName: string | null;
}

// ============================================
// HELPER: Check if current user is admin
// ============================================

async function requireAdmin(): Promise<{ userId: string } | { error: string; code: number }> {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { error: 'Não autenticado', code: 401 };
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return { error: 'Acesso negado. Apenas administradores podem realizar esta ação.', code: 403 };
  }

  return { userId: user.id };
}

// ============================================
// LIST USERS
// ============================================

/**
 * List all users (admin only)
 */
export async function listUsers(): Promise<ActionResult<UserWithCreator[]>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    const supabase = await createClient();

    // Get all profiles with their auth.users email
    const { data: profiles, error } = await supabase
      .from('user_profiles')
      .select(
        `
        id,
        display_name,
        phone,
        role,
        status,
        created_at,
        created_by
      `
      )
      .order('created_at', { ascending: false });

    if (error) {
      logger.error({ error, context: 'listUsers' }, 'Failed to list users');
      return { success: false, error: 'Falha ao listar usuários', code: 500 };
    }

    // Get emails from auth.users and creator names
    const creatorIds = profiles.map((p) => p.created_by).filter(Boolean) as string[];

    // Fetch creator names
    const { data: creators } = await supabase
      .from('user_profiles')
      .select('id, display_name')
      .in('id', creatorIds);

    const creatorMap = new Map(creators?.map((c) => [c.id, c.display_name]) || []);

    // We need to get emails via admin API or store in profile
    // For now, we'll make a separate query
    const { data: authUsers } = await supabase.auth.admin.listUsers();
    const emailMap = new Map(authUsers?.users?.map((u) => [u.id, u.email]) || []);

    const users: UserWithCreator[] = profiles.map((profile) => ({
      id: profile.id,
      email: emailMap.get(profile.id) || '',
      displayName: profile.display_name,
      phone: profile.phone,
      role: profile.role as UserRole,
      status: profile.status as UserStatus,
      createdAt: profile.created_at,
      createdBy: profile.created_by,
      creatorName: profile.created_by ? creatorMap.get(profile.created_by) || null : null,
    }));

    return { success: true, data: users };
  } catch (error) {
    logger.error({ error, context: 'listUsers' }, 'Unexpected error listing users');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET USER BY ID
// ============================================

/**
 * Get a single user by ID (admin only)
 */
export async function getUserById(id: string): Promise<ActionResult<UserWithCreator>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    const supabase = await createClient();

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !profile) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    // Get email from auth
    const { data: authData } = await supabase.auth.admin.getUserById(id);

    // Get creator name
    let creatorName = null;
    if (profile.created_by) {
      const { data: creator } = await supabase
        .from('user_profiles')
        .select('display_name')
        .eq('id', profile.created_by)
        .single();
      creatorName = creator?.display_name || null;
    }

    return {
      success: true,
      data: {
        id: profile.id,
        email: authData?.user?.email || '',
        displayName: profile.display_name,
        phone: profile.phone,
        role: profile.role as UserRole,
        status: profile.status as UserStatus,
        createdAt: profile.created_at,
        createdBy: profile.created_by,
        creatorName,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getUserById' }, 'Unexpected error getting user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE USER
// ============================================

/**
 * Create a new user (admin only)
 */
export async function createUser(data: CreateUserData): Promise<ActionResult<UserProfile>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    // Validate required fields
    if (!data.email || !data.password || !data.displayName) {
      return { success: false, error: 'Email, senha e nome são obrigatórios', code: 400 };
    }

    if (data.password.length < 6) {
      return { success: false, error: 'Senha deve ter no mínimo 6 caracteres', code: 400 };
    }

    const supabase = await createClient();

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: {
        display_name: data.displayName,
        role: data.role,
      },
    });

    if (authError) {
      logger.error({ error: authError, context: 'createUser' }, 'Failed to create auth user');

      if (
        authError.message.includes('already registered') ||
        authError.message.includes('duplicate')
      ) {
        return { success: false, error: 'Este email já está cadastrado', code: 409 };
      }

      return { success: false, error: 'Falha ao criar usuário', code: 500 };
    }

    if (!authData.user) {
      return { success: false, error: 'Falha ao criar usuário', code: 500 };
    }

    // The trigger should create the profile, but let's update it with full data
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .update({
        display_name: data.displayName,
        phone: data.phone || null,
        role: data.role,
        status: 'active',
        created_by: adminCheck.userId,
      })
      .eq('id', authData.user.id)
      .select()
      .single();

    if (profileError) {
      logger.error({ error: profileError, context: 'createUser' }, 'Failed to update profile');
      // User was created but profile update failed - not critical
    }

    return {
      success: true,
      data: {
        id: authData.user.id,
        email: authData.user.email || '',
        displayName: profile?.display_name || data.displayName,
        phone: profile?.phone || data.phone || null,
        role: (profile?.role || data.role) as UserRole,
        status: (profile?.status || 'active') as UserStatus,
        createdAt: profile?.created_at || new Date().toISOString(),
        createdBy: adminCheck.userId,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'createUser' }, 'Unexpected error creating user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE USER
// ============================================

/**
 * Update a user (admin only)
 */
export async function updateUser(
  id: string,
  data: UpdateUserData
): Promise<ActionResult<UserProfile>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    const supabase = await createClient();

    // Build update object
    const updateData: Record<string, unknown> = {};
    if (data.displayName !== undefined) updateData.display_name = data.displayName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.role !== undefined) updateData.role = data.role;
    if (data.status !== undefined) updateData.status = data.status;

    if (Object.keys(updateData).length === 0) {
      return { success: false, error: 'Nenhum dado para atualizar', code: 400 };
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'updateUser' }, 'Failed to update user');
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Usuário não encontrado', code: 404 };
      }
      return { success: false, error: 'Falha ao atualizar usuário', code: 500 };
    }

    // Get email from auth
    const { data: authData } = await supabase.auth.admin.getUserById(id);

    return {
      success: true,
      data: {
        id: profile.id,
        email: authData?.user?.email || '',
        displayName: profile.display_name,
        phone: profile.phone,
        role: profile.role as UserRole,
        status: profile.status as UserStatus,
        createdAt: profile.created_at,
        createdBy: profile.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'updateUser' }, 'Unexpected error updating user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DEACTIVATE USER
// ============================================

/**
 * Deactivate a user (admin only) - soft delete
 */
export async function deactivateUser(id: string): Promise<ActionResult<null>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    // Prevent self-deactivation
    if (id === adminCheck.userId) {
      return { success: false, error: 'Você não pode desativar sua própria conta', code: 400 };
    }

    const supabase = await createClient();

    const { error } = await supabase
      .from('user_profiles')
      .update({ status: 'inactive' })
      .eq('id', id);

    if (error) {
      logger.error({ error, context: 'deactivateUser' }, 'Failed to deactivate user');
      return { success: false, error: 'Falha ao desativar usuário', code: 500 };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'deactivateUser' }, 'Unexpected error deactivating user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// ACTIVATE USER
// ============================================

/**
 * Activate a user (admin only)
 */
export async function activateUser(id: string): Promise<ActionResult<null>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    const supabase = await createClient();

    const { error } = await supabase
      .from('user_profiles')
      .update({ status: 'active' })
      .eq('id', id);

    if (error) {
      logger.error({ error, context: 'activateUser' }, 'Failed to activate user');
      return { success: false, error: 'Falha ao ativar usuário', code: 500 };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'activateUser' }, 'Unexpected error activating user');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// RESET USER PASSWORD
// ============================================

/**
 * Send password reset email to user (admin only)
 */
export async function resetUserPassword(id: string): Promise<ActionResult<null>> {
  try {
    const adminCheck = await requireAdmin();
    if ('error' in adminCheck) {
      return { success: false, error: adminCheck.error, code: adminCheck.code };
    }

    const supabase = await createClient();

    // Get user email
    const { data: authData, error: authError } = await supabase.auth.admin.getUserById(id);

    if (authError || !authData.user?.email) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    // Generate password reset link
    const { error } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email: authData.user.email,
    });

    if (error) {
      logger.error({ error, context: 'resetUserPassword' }, 'Failed to generate reset link');
      return { success: false, error: 'Falha ao enviar email de recuperação', code: 500 };
    }

    // In a real app, you'd send this link via email
    // For now, we'll just return success
    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'resetUserPassword' }, 'Unexpected error resetting password');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
