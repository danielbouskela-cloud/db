/**
 * Client Types
 *
 * Type definitions for the clients entity.
 */

export interface Client {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string | null;
  address: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateClientPayload {
  name: string;
  cnpj: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface UpdateClientPayload {
  id: string;
  name?: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active?: boolean;
}
