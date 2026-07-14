/**
 * Product Types
 *
 * Type definitions for the products entity.
 */

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category: string;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProductPayload {
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category: string;
}

export interface UpdateProductPayload {
  id: string;
  name?: string;
  sku?: string;
  price?: number;
  quantity?: number;
  category?: string;
  is_active?: boolean;
}

// Available product categories
export const PRODUCT_CATEGORIES = [
  'Grãos',
  'Óleos',
  'Açúcares',
  'Massas',
  'Farinhas',
  'Laticínios',
  'Bebidas',
  'Outros',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
