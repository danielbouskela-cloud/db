'use server';

/**
 * Seller Management Server Actions
 *
 * CRUD operations for marketplace sellers/suppliers.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

// ============================================
// TYPES
// ============================================

export type SellerStatus = 'active' | 'inactive' | 'pending';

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

export interface Seller {
  id: string;
  corporateName: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  status: SellerStatus;
  rating: number | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
}

interface CreateSellerData {
  corporateName: string;
  tradeName: string;
  cnpj: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  status?: SellerStatus;
}

interface UpdateSellerData {
  corporateName?: string;
  tradeName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  status?: SellerStatus;
  rating?: number | null;
}

// ============================================
// HELPER: Check write access
// ============================================

async function requireWriteAccess(): Promise<{ userId: string } | { error: string; code: number }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated', code: 401 };
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'active') {
    return { error: 'User not active', code: 403 };
  }

  if (profile.role !== 'admin' && profile.role !== 'analyst') {
    return { error: 'Insufficient permissions', code: 403 };
  }

  return { userId: user.id };
}

// ============================================
// LIST SELLERS
// ============================================

export async function listSellers(search?: string): Promise<ActionResult<Seller[]>> {
  try {
    const supabase = await createClient();

    let query = supabase.from('sellers').select('*').order('created_at', { ascending: false });

    if (search) {
      const searchLower = search.toLowerCase();
      query = query.or(
        `corporate_name.ilike.%${searchLower}%,trade_name.ilike.%${searchLower}%,cnpj.ilike.%${searchLower}%,email.ilike.%${searchLower}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error, context: 'listSellers' }, 'Failed to list sellers');
      return { success: false, error: 'Failed to list sellers', code: 500 };
    }

    const sellers: Seller[] =
      data?.map((seller) => ({
        id: seller.id,
        corporateName: seller.corporate_name,
        tradeName: seller.trade_name,
        cnpj: seller.cnpj,
        email: seller.email,
        phone: seller.phone,
        address: seller.address,
        city: seller.city,
        state: seller.state,
        status: seller.status as SellerStatus,
        rating: seller.rating ? Number(seller.rating) : null,
        createdAt: seller.created_at,
        updatedAt: seller.updated_at,
        createdBy: seller.created_by,
      })) || [];

    return { success: true, data: sellers };
  } catch (error) {
    logger.error({ error, context: 'listSellers' }, 'Unexpected error listing sellers');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// GET SELLER BY ID
// ============================================

export async function getSellerById(id: string): Promise<ActionResult<Seller>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from('sellers').select('*').eq('id', id).single();

    if (error || !data) {
      logger.error({ error, id, context: 'getSellerById' }, 'Failed to get seller');
      return { success: false, error: 'Seller not found', code: 404 };
    }

    const seller: Seller = {
      id: data.id,
      corporateName: data.corporate_name,
      tradeName: data.trade_name,
      cnpj: data.cnpj,
      email: data.email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      status: data.status as SellerStatus,
      rating: data.rating ? Number(data.rating) : null,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdBy: data.created_by,
    };

    return { success: true, data: seller };
  } catch (error) {
    logger.error({ error, id, context: 'getSellerById' }, 'Unexpected error getting seller');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// CREATE SELLER
// ============================================

export async function createSeller(data: CreateSellerData): Promise<ActionResult<Seller>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Validate CNPJ format (basic check)
    const cnpjClean = data.cnpj.replace(/\D/g, '');
    if (cnpjClean.length !== 14) {
      return { success: false, error: 'CNPJ inválido', code: 400 };
    }

    const { data: seller, error } = await supabase
      .from('sellers')
      .insert({
        corporate_name: data.corporateName,
        trade_name: data.tradeName,
        cnpj: data.cnpj,
        email: data.email,
        phone: data.phone || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        status: data.status || 'pending',
        created_by: accessCheck.userId,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'createSeller' }, 'Failed to create seller');
      if (error.code === '23505') {
        return { success: false, error: 'CNPJ já cadastrado', code: 409 };
      }
      return { success: false, error: 'Failed to create seller', code: 500 };
    }

    return {
      success: true,
      data: {
        id: seller.id,
        corporateName: seller.corporate_name,
        tradeName: seller.trade_name,
        cnpj: seller.cnpj,
        email: seller.email,
        phone: seller.phone,
        address: seller.address,
        city: seller.city,
        state: seller.state,
        status: seller.status as SellerStatus,
        rating: seller.rating ? Number(seller.rating) : null,
        createdAt: seller.created_at,
        updatedAt: seller.updated_at,
        createdBy: seller.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'createSeller' }, 'Unexpected error creating seller');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// UPDATE SELLER
// ============================================

export async function updateSeller(
  id: string,
  data: UpdateSellerData
): Promise<ActionResult<Seller>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    const updateData: Record<string, unknown> = {};
    if (data.corporateName !== undefined) updateData.corporate_name = data.corporateName;
    if (data.tradeName !== undefined) updateData.trade_name = data.tradeName;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone || null;
    if (data.address !== undefined) updateData.address = data.address || null;
    if (data.city !== undefined) updateData.city = data.city || null;
    if (data.state !== undefined) updateData.state = data.state || null;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.rating !== undefined) updateData.rating = data.rating;

    const { data: seller, error } = await supabase
      .from('sellers')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !seller) {
      logger.error({ error, id, context: 'updateSeller' }, 'Failed to update seller');
      return { success: false, error: 'Failed to update seller', code: 500 };
    }

    return {
      success: true,
      data: {
        id: seller.id,
        corporateName: seller.corporate_name,
        tradeName: seller.trade_name,
        cnpj: seller.cnpj,
        email: seller.email,
        phone: seller.phone,
        address: seller.address,
        city: seller.city,
        state: seller.state,
        status: seller.status as SellerStatus,
        rating: seller.rating ? Number(seller.rating) : null,
        createdAt: seller.created_at,
        updatedAt: seller.updated_at,
        createdBy: seller.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, id, context: 'updateSeller' }, 'Unexpected error updating seller');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// DEACTIVATE SELLER
// ============================================

export async function deactivateSeller(id: string): Promise<ActionResult<Seller>> {
  return updateSeller(id, { status: 'inactive' });
}

// ============================================
// ACTIVATE SELLER (Admin only)
// ============================================

export async function activateSeller(id: string): Promise<ActionResult<Seller>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: 'Not authenticated', code: 401 };
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return { success: false, error: 'Admin access required', code: 403 };
    }

    return updateSeller(id, { status: 'active' });
  } catch (error) {
    logger.error({ error, id, context: 'activateSeller' }, 'Unexpected error activating seller');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}
