'use server';

/**
 * Client Management Server Actions
 *
 * CRUD operations for marketplace clients.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

// ============================================
// TYPES
// ============================================

export type ClientStatus = 'active' | 'inactive';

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

export interface Client {
  id: string;
  corporateName: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  status: ClientStatus;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CreateClientData {
  corporateName: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
}

interface UpdateClientData {
  corporateName?: string;
  tradeName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  status?: ClientStatus;
}

// ============================================
// HELPER: Check if user can write
// ============================================

async function requireWriteAccess(): Promise<{ userId: string } | { error: string; code: number }> {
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

  if (!profile || !['admin', 'analyst'].includes(profile.role)) {
    return { error: 'Sem permissão para esta ação', code: 403 };
  }

  return { userId: user.id };
}

// ============================================
// LIST CLIENTS
// ============================================

/**
 * List all clients
 */
export async function listClients(): Promise<ActionResult<Client[]>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { data: clients, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      logger.error({ error, context: 'listClients' }, 'Failed to list clients');
      return { success: false, error: 'Falha ao listar clientes', code: 500 };
    }

    return {
      success: true,
      data: clients.map(mapClientFromDb),
    };
  } catch (error) {
    logger.error({ error, context: 'listClients' }, 'Unexpected error listing clients');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET CLIENT BY ID
// ============================================

/**
 * Get a single client by ID
 */
export async function getClientById(id: string): Promise<ActionResult<Client>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { data: client, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !client) {
      return { success: false, error: 'Cliente não encontrado', code: 404 };
    }

    return {
      success: true,
      data: mapClientFromDb(client),
    };
  } catch (error) {
    logger.error({ error, context: 'getClientById' }, 'Unexpected error getting client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE CLIENT
// ============================================

/**
 * Create a new client
 */
export async function createClientAction(data: CreateClientData): Promise<ActionResult<Client>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    // Validate required fields
    if (!data.corporateName || !data.tradeName || !data.cnpj || !data.email) {
      return {
        success: false,
        error: 'Campos obrigatórios: razão social, nome fantasia, CNPJ e email',
        code: 400,
      };
    }

    // Validate CNPJ format (basic check)
    const cnpjClean = data.cnpj.replace(/\D/g, '');
    if (cnpjClean.length !== 14) {
      return { success: false, error: 'CNPJ deve ter 14 dígitos', code: 400 };
    }

    const supabase = await createClient();

    const { data: client, error } = await supabase
      .from('clients')
      .insert({
        corporate_name: data.corporateName,
        trade_name: data.tradeName,
        cnpj: data.cnpj,
        email: data.email,
        phone: data.phone || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        status: 'active',
        created_by: accessCheck.userId,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'createClient' }, 'Failed to create client');

      if (error.code === '23505') {
        return { success: false, error: 'CNPJ já cadastrado', code: 409 };
      }

      return { success: false, error: 'Falha ao criar cliente', code: 500 };
    }

    return {
      success: true,
      data: mapClientFromDb(client),
    };
  } catch (error) {
    logger.error({ error, context: 'createClient' }, 'Unexpected error creating client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE CLIENT
// ============================================

/**
 * Update a client
 */
export async function updateClient(
  id: string,
  data: UpdateClientData
): Promise<ActionResult<Client>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Build update object
    const updateData: Record<string, unknown> = {};
    if (data.corporateName !== undefined) updateData.corporate_name = data.corporateName;
    if (data.tradeName !== undefined) updateData.trade_name = data.tradeName;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.state !== undefined) updateData.state = data.state;
    if (data.status !== undefined) updateData.status = data.status;

    if (Object.keys(updateData).length === 0) {
      return { success: false, error: 'Nenhum dado para atualizar', code: 400 };
    }

    const { data: client, error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'updateClient' }, 'Failed to update client');
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Cliente não encontrado', code: 404 };
      }
      return { success: false, error: 'Falha ao atualizar cliente', code: 500 };
    }

    return {
      success: true,
      data: mapClientFromDb(client),
    };
  } catch (error) {
    logger.error({ error, context: 'updateClient' }, 'Unexpected error updating client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE CLIENT
// ============================================

/**
 * Delete a client (soft delete via status change)
 */
export async function deleteClient(id: string): Promise<ActionResult<null>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Soft delete: set status to inactive
    const { error } = await supabase.from('clients').update({ status: 'inactive' }).eq('id', id);

    if (error) {
      logger.error({ error, context: 'deleteClient' }, 'Failed to delete client');
      return { success: false, error: 'Falha ao excluir cliente', code: 500 };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'deleteClient' }, 'Unexpected error deleting client');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// HELPER: Map DB record to Client interface
// ============================================

function mapClientFromDb(record: Record<string, unknown>): Client {
  return {
    id: record.id as string,
    corporateName: record.corporate_name as string,
    tradeName: record.trade_name as string,
    cnpj: record.cnpj as string,
    email: record.email as string,
    phone: record.phone as string | null,
    address: record.address as string | null,
    city: record.city as string | null,
    state: record.state as string | null,
    status: record.status as ClientStatus,
    createdBy: record.created_by as string | null,
    createdAt: record.created_at as string,
    updatedAt: record.updated_at as string,
  };
}
