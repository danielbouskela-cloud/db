'use server';

/**
 * Product Management Server Actions
 *
 * CRUD operations for marketplace products.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

// ============================================
// TYPES
// ============================================

export type ProductStatus = 'active' | 'inactive' | 'out_of_stock';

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

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  sellerId: string;
  sellerName?: string;
  price: number;
  unit: string;
  stock: number;
  status: ProductStatus;
  description: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
}

interface CreateProductData {
  name: string;
  sku: string;
  category: string;
  sellerId: string;
  price: number;
  unit: string;
  stock?: number;
  description?: string;
  imageUrl?: string;
}

interface UpdateProductData {
  name?: string;
  category?: string;
  sellerId?: string;
  price?: number;
  unit?: string;
  stock?: number;
  status?: ProductStatus;
  description?: string;
  imageUrl?: string;
}

// Database row types from Supabase
interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category: string;
  seller_id: string;
  price: number;
  unit: string;
  stock: number;
  status: ProductStatus;
  description: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  sellers?: { trade_name: string };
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
// LIST PRODUCTS
// ============================================

export async function listProducts(
  search?: string,
  category?: string,
  sellerId?: string
): Promise<ActionResult<Product[]>> {
  try {
    const supabase = await createClient();

    let query = supabase
      .from('products')
      .select('*, sellers!inner(trade_name)')
      .order('created_at', { ascending: false });

    if (search) {
      const searchLower = search.toLowerCase();
      query = query.or(`name.ilike.%${searchLower}%,sku.ilike.%${searchLower}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (sellerId) {
      query = query.eq('seller_id', sellerId);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error, context: 'listProducts' }, 'Failed to list products');
      return { success: false, error: 'Failed to list products', code: 500 };
    }

    const products: Product[] =
      (data as ProductRow[] | null)?.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        sellerId: product.seller_id,
        sellerName: product.sellers?.trade_name,
        price: Number(product.price),
        unit: product.unit,
        stock: product.stock,
        status: product.status,
        description: product.description,
        imageUrl: product.image_url,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
        createdBy: product.created_by,
      })) || [];

    return { success: true, data: products };
  } catch (error) {
    logger.error({ error, context: 'listProducts' }, 'Unexpected error listing products');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// GET PRODUCT BY ID
// ============================================

export async function getProductById(id: string): Promise<ActionResult<Product>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('products')
      .select('*, sellers!inner(trade_name)')
      .eq('id', id)
      .single();

    if (error || !data) {
      logger.error({ error, id, context: 'getProductById' }, 'Failed to get product');
      return { success: false, error: 'Product not found', code: 404 };
    }

    const product: Product = {
      id: data.id,
      name: data.name,
      sku: data.sku,
      category: data.category,
      sellerId: data.seller_id,
      sellerName: (data as ProductRow).sellers?.trade_name,
      price: Number(data.price),
      unit: data.unit,
      stock: data.stock,
      status: data.status as ProductStatus,
      description: data.description,
      imageUrl: data.image_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdBy: data.created_by,
    };

    return { success: true, data: product };
  } catch (error) {
    logger.error({ error, id, context: 'getProductById' }, 'Unexpected error getting product');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// CREATE PRODUCT
// ============================================

export async function createProduct(data: CreateProductData): Promise<ActionResult<Product>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        name: data.name,
        sku: data.sku,
        category: data.category,
        seller_id: data.sellerId,
        price: data.price,
        unit: data.unit,
        stock: data.stock || 0,
        description: data.description || null,
        image_url: data.imageUrl || null,
        created_by: accessCheck.userId,
      })
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'createProduct' }, 'Failed to create product');
      if (error.code === '23505') {
        return { success: false, error: 'SKU já cadastrado', code: 409 };
      }
      return { success: false, error: 'Failed to create product', code: 500 };
    }

    return {
      success: true,
      data: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        sellerId: product.seller_id,
        price: Number(product.price),
        unit: product.unit,
        stock: product.stock,
        status: product.status as ProductStatus,
        description: product.description,
        imageUrl: product.image_url,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
        createdBy: product.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'createProduct' }, 'Unexpected error creating product');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// UPDATE PRODUCT
// ============================================

export async function updateProduct(
  id: string,
  data: UpdateProductData
): Promise<ActionResult<Product>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.sellerId !== undefined) updateData.seller_id = data.sellerId;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.unit !== undefined) updateData.unit = data.unit;
    if (data.stock !== undefined) updateData.stock = data.stock;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.description !== undefined) updateData.description = data.description || null;
    if (data.imageUrl !== undefined) updateData.image_url = data.imageUrl || null;

    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !product) {
      logger.error({ error, id, context: 'updateProduct' }, 'Failed to update product');
      return { success: false, error: 'Failed to update product', code: 500 };
    }

    return {
      success: true,
      data: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        sellerId: product.seller_id,
        price: Number(product.price),
        unit: product.unit,
        stock: product.stock,
        status: product.status as ProductStatus,
        description: product.description,
        imageUrl: product.image_url,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
        createdBy: product.created_by,
      },
    };
  } catch (error) {
    logger.error({ error, id, context: 'updateProduct' }, 'Unexpected error updating product');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// UPDATE STOCK
// ============================================

export async function updateStock(id: string, quantity: number): Promise<ActionResult<Product>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Get current stock
    const { data: current } = await supabase.from('products').select('stock').eq('id', id).single();

    if (!current) {
      return { success: false, error: 'Product not found', code: 404 };
    }

    const newStock = Math.max(0, current.stock + quantity);

    return updateProduct(id, { stock: newStock });
  } catch (error) {
    logger.error({ error, id, context: 'updateStock' }, 'Unexpected error updating stock');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}
