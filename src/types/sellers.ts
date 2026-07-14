/**
 * Seller Types
 *
 * Type definitions for the sellers entity.
 */

export interface Seller {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateSellerPayload {
  name: string;
  cnpj: string;
  email: string;
  phone?: string;
}

export interface UpdateSellerPayload {
  id: string;
  name?: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  is_active?: boolean;
}
