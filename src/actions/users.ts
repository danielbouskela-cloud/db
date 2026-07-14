'use server';

/**
 * User Server Actions
 *
 * Server-side actions for user management (admin only).
 * All mutations are logged to the audit trail.
 */

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAuditLog, generateAuditDetails } from '@/lib/audit';
import type { UserProfile, UserFormData, UserRole } from '@/types/users';
import { logger } from '@/lib/logger';

// Result pattern types
type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

/**
 * Check if the current user is an admin
 */
async function requireAdmin(): Promise<
  { success: true; userId: string } | { success: false; error: string; code: number }
> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Não autenticado', code: 401 };
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return { success: false, error: 'Acesso negado. Apenas administradores.', code: 403 };
  }

  return { success: true, userId: user.id };
}

/**
 * Get current user's profile
 */
export async function getCurrentUser(): Promise<ActionResult<UserProfile | null>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: true, data: null };
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      logger.error({ error }, 'Failed to get current user profile');
      return { success: false, error: 'Erro ao buscar perfil', code: 500 };
    }

    return { success: true, data: profile as UserProfile };
  } catch (err) {
    logger.error({ err }, 'Exception in getCurrentUser');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Get all users (admin only)
 */
export async function getUsers(): Promise<ActionResult<UserProfile[]>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error({ error }, 'Failed to get users');
      return { success: false, error: 'Erro ao buscar usuários', code: 500 };
    }

    return { success: true, data: (data as UserProfile[]) ?? [] };
  } catch (err) {
    logger.error({ err }, 'Exception in getUsers');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Get a single user by ID (admin only)
 */
export async function getUserById(id: string): Promise<ActionResult<UserProfile>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from('user_profiles').select('*').eq('id', id).single();

    if (error || !data) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    return { success: true, data: data as UserProfile };
  } catch (err) {
    logger.error({ err }, 'Exception in getUserById');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Create a new user (admin only)
 *
 * Note: This creates the auth user and the profile.
 * A temporary password is generated and should be changed on first login.
 */
export async function createUser(formData: UserFormData): Promise<ActionResult<{ id: string }>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  // Validate input
  if (!formData.email || !formData.email.includes('@')) {
    return { success: false, error: 'Email inválido', code: 400 };
  }

  if (!formData.displayName || formData.displayName.trim().length < 2) {
    return { success: false, error: 'Nome deve ter pelo menos 2 caracteres', code: 400 };
  }

  if (!['admin', 'analyst'].includes(formData.role)) {
    return { success: false, error: 'Cargo inválido', code: 400 };
  }

  try {
    const supabase = await createClient();

    // Generate a temporary password
    const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';

    // Create auth user with admin API
    // Note: In production, you'd use supabase.auth.admin.createUser()
    // For now, we'll use signUp and then update the profile
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: tempPassword,
      options: {
        data: {
          display_name: formData.displayName,
          role: formData.role,
        },
      },
    });

    if (authError || !authData.user) {
      logger.error({ authError }, 'Failed to create auth user');

      if (authError?.message?.includes('already registered')) {
        return { success: false, error: 'Email já cadastrado', code: 409 };
      }

      return { success: false, error: 'Erro ao criar usuário', code: 500 };
    }

    // Update the profile with the correct role (trigger creates with default)
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        display_name: formData.displayName,
        role: formData.role as UserRole,
      })
      .eq('id', authData.user.id);

    if (updateError) {
      logger.error({ updateError }, 'Failed to update user profile');
    }

    // Create audit log
    await createAuditLog(supabase, {
      entityType: 'user',
      entityId: authData.user.id,
      action: 'create',
      userId: adminCheck.userId,
      newData: {
        email: formData.email,
        display_name: formData.displayName,
        role: formData.role,
      },
      details: generateAuditDetails('create', 'user', formData.displayName),
    });

    revalidatePath('/usuarios');

    return { success: true, data: { id: authData.user.id } };
  } catch (err) {
    logger.error({ err }, 'Exception in createUser');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Update a user's profile (admin only)
 */
export async function updateUser(
  id: string,
  formData: Partial<UserFormData>
): Promise<ActionResult<UserProfile>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  try {
    const supabase = await createClient();

    // Get current data for audit
    const { data: oldData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (!oldData) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    // Build update object
    const updateData: Record<string, unknown> = {};
    if (formData.displayName) updateData.display_name = formData.displayName;
    if (formData.role) updateData.role = formData.role;

    const { data, error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error({ error }, 'Failed to update user');
      return { success: false, error: 'Erro ao atualizar usuário', code: 500 };
    }

    // Create audit log
    await createAuditLog(supabase, {
      entityType: 'user',
      entityId: id,
      action: 'update',
      userId: adminCheck.userId,
      oldData: oldData as Record<string, unknown>,
      newData: data as Record<string, unknown>,
      details: generateAuditDetails('update', 'user', data.display_name),
    });

    revalidatePath('/usuarios');

    return { success: true, data: data as UserProfile };
  } catch (err) {
    logger.error({ err }, 'Exception in updateUser');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Deactivate a user (soft delete, admin only)
 */
export async function deactivateUser(id: string): Promise<ActionResult<void>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  // Prevent self-deactivation
  if (id === adminCheck.userId) {
    return { success: false, error: 'Você não pode desativar sua própria conta', code: 400 };
  }

  try {
    const supabase = await createClient();

    // Get current data for audit
    const { data: oldData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (!oldData) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    const { error } = await supabase
      .from('user_profiles')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      logger.error({ error }, 'Failed to deactivate user');
      return { success: false, error: 'Erro ao desativar usuário', code: 500 };
    }

    // Create audit log
    await createAuditLog(supabase, {
      entityType: 'user',
      entityId: id,
      action: 'update',
      userId: adminCheck.userId,
      oldData: { is_active: true },
      newData: { is_active: false },
      details: `Usuário "${oldData.display_name}" desativado`,
    });

    revalidatePath('/usuarios');

    return { success: true, data: undefined };
  } catch (err) {
    logger.error({ err }, 'Exception in deactivateUser');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}

/**
 * Reactivate a user (admin only)
 */
export async function reactivateUser(id: string): Promise<ActionResult<void>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.success) {
    return adminCheck;
  }

  try {
    const supabase = await createClient();

    const { data: oldData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (!oldData) {
      return { success: false, error: 'Usuário não encontrado', code: 404 };
    }

    const { error } = await supabase.from('user_profiles').update({ is_active: true }).eq('id', id);

    if (error) {
      logger.error({ error }, 'Failed to reactivate user');
      return { success: false, error: 'Erro ao reativar usuário', code: 500 };
    }

    // Create audit log
    await createAuditLog(supabase, {
      entityType: 'user',
      entityId: id,
      action: 'update',
      userId: adminCheck.userId,
      oldData: { is_active: false },
      newData: { is_active: true },
      details: `Usuário "${oldData.display_name}" reativado`,
    });

    revalidatePath('/usuarios');

    return { success: true, data: undefined };
  } catch (err) {
    logger.error({ err }, 'Exception in reactivateUser');
    return { success: false, error: 'Erro interno', code: 500 };
  }
}
