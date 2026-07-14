'use server';

/**
 * Product Server Actions
 *
 * CRUD operations for products.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { createAuditLog } from '@/lib/audit';
import type { Product, CreateProductPayload, UpdateProductPayload } from '@/types/products';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET PRODUCTS
// ============================================

export async function getProducts(
  search?: string,
  category?: string
): Promise<ActionResult<Product[]>> {
  try {
    const supabase = await createClient();

    let query = supabase.from('products').select('*').order('name', { ascending: true });

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error }, 'Failed to fetch products');
      return { success: false, error: 'Falha ao buscar produtos', code: 500 };
    }

    return { success: true, data: data as Product[] };
  } catch (error) {
    logger.error({ error }, 'Unexpected error fetching products');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET PRODUCT BY ID
// ============================================

export async function getProductById(id: string): Promise<ActionResult<Product>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from('products').select('*').eq('id', id).single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Produto não encontrado', code: 404 };
      }
      logger.error({ error, id }, 'Failed to fetch product');
      return { success: false, error: 'Falha ao buscar produto', code: 500 };
    }

    return { success: true, data: data as Product };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error fetching product');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE PRODUCT
// ============================================

export async function createProduct(payload: CreateProductPayload): Promise<ActionResult<Product>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Validate SKU format (uppercase)
    const skuClean = payload.sku.toUpperCase().trim();
    if (!skuClean) {
      return { success: false, error: 'SKU é obrigatório', code: 400 };
    }

    // Check for duplicate SKU
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('sku', skuClean)
      .single();

    if (existing) {
      return { success: false, error: 'SKU já cadastrado', code: 409 };
    }

    // Validate price
    if (payload.price < 0) {
      return { success: false, error: 'Preço não pode ser negativo', code: 400 };
    }

    // Validate quantity
    if (payload.quantity < 0) {
      return { success: false, error: 'Quantidade não pode ser negativa', code: 400 };
    }

    const { data, error } = await supabase
      .from('products')
      .insert({
        name: payload.name,
        sku: skuClean,
        price: payload.price,
        quantity: payload.quantity,
        category: payload.category,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to create product');
      return { success: false, error: 'Falha ao criar produto', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'product',
      entityId: data.id,
      action: 'create',
      userId: user.id,
      newData: { name: payload.name, sku: skuClean },
    });

    return { success: true, data: data as Product };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error creating product');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE PRODUCT
// ============================================

export async function updateProduct(payload: UpdateProductPayload): Promise<ActionResult<Product>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // If SKU is being updated, validate and check for duplicates
    if (payload.sku) {
      const skuClean = payload.sku.toUpperCase().trim();

      const { data: existing } = await supabase
        .from('products')
        .select('id')
        .eq('sku', skuClean)
        .neq('id', payload.id)
        .single();

      if (existing) {
        return { success: false, error: 'SKU já cadastrado', code: 409 };
      }

      payload.sku = skuClean;
    }

    // Validate price if provided
    if (payload.price !== undefined && payload.price < 0) {
      return { success: false, error: 'Preço não pode ser negativo', code: 400 };
    }

    // Validate quantity if provided
    if (payload.quantity !== undefined && payload.quantity < 0) {
      return { success: false, error: 'Quantidade não pode ser negativa', code: 400 };
    }

    const updateData: Record<string, unknown> = {};
    if (payload.name !== undefined) updateData.name = payload.name;
    if (payload.sku !== undefined) updateData.sku = payload.sku;
    if (payload.price !== undefined) updateData.price = payload.price;
    if (payload.quantity !== undefined) updateData.quantity = payload.quantity;
    if (payload.category !== undefined) updateData.category = payload.category;
    if (payload.is_active !== undefined) updateData.is_active = payload.is_active;

    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', payload.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to update product');
      return { success: false, error: 'Falha ao atualizar produto', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'product',
      entityId: payload.id,
      action: 'update',
      userId: user.id,
      newData: updateData,
    });

    return { success: true, data: data as Product };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error updating product');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE PRODUCT
// ============================================

export async function deleteProduct(id: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      logger.error({ error, id }, 'Failed to delete product');
      return { success: false, error: 'Falha ao excluir produto', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'product',
      entityId: id,
      action: 'delete',
      userId: user.id,
    });

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error deleting product');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
