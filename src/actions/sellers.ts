'use server';

/**
 * Seller Server Actions
 *
 * CRUD operations for sellers.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { createAuditLog } from '@/lib/audit';
import type { Seller, CreateSellerPayload, UpdateSellerPayload } from '@/types/sellers';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET SELLERS
// ============================================

export async function getSellers(search?: string): Promise<ActionResult<Seller[]>> {
  try {
    const supabase = await createClient();

    let query = supabase.from('sellers').select('*').order('name', { ascending: true });

    if (search) {
      query = query.or(`name.ilike.%${search}%,cnpj.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error }, 'Failed to fetch sellers');
      return { success: false, error: 'Falha ao buscar vendedores', code: 500 };
    }

    return { success: true, data: data as Seller[] };
  } catch (error) {
    logger.error({ error }, 'Unexpected error fetching sellers');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET SELLER BY ID
// ============================================

export async function getSellerById(id: string): Promise<ActionResult<Seller>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from('sellers').select('*').eq('id', id).single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Vendedor não encontrado', code: 404 };
      }
      logger.error({ error, id }, 'Failed to fetch seller');
      return { success: false, error: 'Falha ao buscar vendedor', code: 500 };
    }

    return { success: true, data: data as Seller };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error fetching seller');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE SELLER
// ============================================

export async function createSeller(payload: CreateSellerPayload): Promise<ActionResult<Seller>> {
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
      .from('sellers')
      .select('id')
      .eq('cnpj', payload.cnpj)
      .single();

    if (existing) {
      return { success: false, error: 'CNPJ já cadastrado', code: 409 };
    }

    const { data, error } = await supabase
      .from('sellers')
      .insert({
        name: payload.name,
        cnpj: payload.cnpj,
        email: payload.email,
        phone: payload.phone || null,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to create seller');
      return { success: false, error: 'Falha ao criar vendedor', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'seller',
      entityId: data.id,
      action: 'create',
      userId: user.id,
      newData: { name: payload.name, cnpj: payload.cnpj },
    });

    return { success: true, data: data as Seller };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error creating seller');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE SELLER
// ============================================

export async function updateSeller(payload: UpdateSellerPayload): Promise<ActionResult<Seller>> {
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
        .from('sellers')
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
    if (payload.is_active !== undefined) updateData.is_active = payload.is_active;

    const { data, error } = await supabase
      .from('sellers')
      .update(updateData)
      .eq('id', payload.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to update seller');
      return { success: false, error: 'Falha ao atualizar vendedor', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'seller',
      entityId: payload.id,
      action: 'update',
      userId: user.id,
      newData: updateData,
    });

    return { success: true, data: data as Seller };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error updating seller');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE SELLER
// ============================================

export async function deleteSeller(id: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { error } = await supabase.from('sellers').delete().eq('id', id);

    if (error) {
      logger.error({ error, id }, 'Failed to delete seller');
      return { success: false, error: 'Falha ao excluir vendedor', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'seller',
      entityId: id,
      action: 'delete',
      userId: user.id,
    });

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error deleting seller');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
