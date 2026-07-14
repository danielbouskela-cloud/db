'use server';

/**
 * Client Server Actions
 *
 * CRUD operations for clients.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { createAuditLog } from '@/lib/audit';
import type { Client, CreateClientPayload, UpdateClientPayload } from '@/types/clients';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET CLIENTS
// ============================================

export async function getClients(search?: string): Promise<ActionResult<Client[]>> {
  try {
    const supabase = await createClient();

    let query = supabase.from('clients').select('*').order('name', { ascending: true });

    if (search) {
      query = query.or(`name.ilike.%${search}%,cnpj.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error }, 'Failed to fetch clients');
      return { success: false, error: 'Falha ao buscar clientes', code: 500 };
    }

    return { success: true, data: data as Client[] };
  } catch (error) {
    logger.error({ error }, 'Unexpected error fetching clients');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET CLIENT BY ID
// ============================================

export async function getClientById(id: string): Promise<ActionResult<Client>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from('clients').select('*').eq('id', id).single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Cliente não encontrado', code: 404 };
      }
      logger.error({ error, id }, 'Failed to fetch client');
      return { success: false, error: 'Falha ao buscar cliente', code: 500 };
    }

    return { success: true, data: data as Client };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error fetching client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE CLIENT
// ============================================

export async function createClientAction(
  payload: CreateClientPayload
): Promise<ActionResult<Client>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Validate CNPJ format (basic check)
    const cnpjClean = payload.cnpj.replace(/\D/g, '');
    if (cnpjClean.length !== 14) {
      return { success: false, error: 'CNPJ inválido', code: 400 };
    }

    // Check for duplicate CNPJ
    const { data: existing } = await supabase
      .from('clients')
      .select('id')
      .eq('cnpj', payload.cnpj)
      .single();

    if (existing) {
      return { success: false, error: 'CNPJ já cadastrado', code: 409 };
    }

    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: payload.name,
        cnpj: payload.cnpj,
        email: payload.email,
        phone: payload.phone || null,
        address: payload.address || null,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to create client');
      return { success: false, error: 'Falha ao criar cliente', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'client',
      entityId: data.id,
      action: 'create',
      userId: user.id,
      newData: { name: payload.name, cnpj: payload.cnpj },
    });

    return { success: true, data: data as Client };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error creating client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE CLIENT
// ============================================

export async function updateClient(payload: UpdateClientPayload): Promise<ActionResult<Client>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // If CNPJ is being updated, validate and check for duplicates
    if (payload.cnpj) {
      const cnpjClean = payload.cnpj.replace(/\D/g, '');
      if (cnpjClean.length !== 14) {
        return { success: false, error: 'CNPJ inválido', code: 400 };
      }

      const { data: existing } = await supabase
        .from('clients')
        .select('id')
        .eq('cnpj', payload.cnpj)
        .neq('id', payload.id)
        .single();

      if (existing) {
        return { success: false, error: 'CNPJ já cadastrado', code: 409 };
      }
    }

    const updateData: Record<string, unknown> = {};
    if (payload.name !== undefined) updateData.name = payload.name;
    if (payload.cnpj !== undefined) updateData.cnpj = payload.cnpj;
    if (payload.email !== undefined) updateData.email = payload.email;
    if (payload.phone !== undefined) updateData.phone = payload.phone || null;
    if (payload.address !== undefined) updateData.address = payload.address || null;
    if (payload.is_active !== undefined) updateData.is_active = payload.is_active;

    const { data, error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', payload.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to update client');
      return { success: false, error: 'Falha ao atualizar cliente', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'client',
      entityId: payload.id,
      action: 'update',
      userId: user.id,
      newData: updateData,
    });

    return { success: true, data: data as Client };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error updating client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE CLIENT
// ============================================

export async function deleteClient(id: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { error } = await supabase.from('clients').delete().eq('id', id);

    if (error) {
      logger.error({ error, id }, 'Failed to delete client');
      return { success: false, error: 'Falha ao excluir cliente', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'client',
      entityId: id,
      action: 'delete',
      userId: user.id,
    });

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error deleting client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
