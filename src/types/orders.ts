/**
 * Order Types
 *
 * Type definitions for orders and order items.
 */

import type { Client } from './clients';
import type { Seller } from './sellers';
import type { Product } from './products';
import type { UserProfile } from './users';

// ============================================
// ORDER STATUS
// ============================================

export type OrderStatus =
  | 'not_started'
  | 'in_progress'
  | 'confirmed_by_seller'
  | 'in_delivery'
  | 'delivered'
  | 'canceled';

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    variant: 'info' | 'caution' | 'warning' | 'success' | 'critical';
    nextStates: OrderStatus[];
  }
> = {
  not_started: {
    label: 'Não iniciado',
    variant: 'info',
    nextStates: ['in_progress', 'canceled'],
  },
  in_progress: {
    label: 'Em andamento',
    variant: 'caution',
    nextStates: ['confirmed_by_seller', 'canceled'],
  },
  confirmed_by_seller: {
    label: 'Confirmado',
    variant: 'warning',
    nextStates: ['in_delivery', 'canceled'],
  },
  in_delivery: {
    label: 'Em entrega',
    variant: 'warning',
    nextStates: ['delivered', 'canceled'],
  },
  delivered: {
    label: 'Entregue',
    variant: 'success',
    nextStates: [],
  },
  canceled: {
    label: 'Cancelado',
    variant: 'critical',
    nextStates: [],
  },
};

export const ORDER_STATUSES: OrderStatus[] = [
  'not_started',
  'in_progress',
  'confirmed_by_seller',
  'in_delivery',
  'delivered',
  'canceled',
];

// ============================================
// ORDER ITEM
// ============================================

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
  // Joined data
  product?: Product;
}

// ============================================
// ORDER
// ============================================

export interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  client_id: string;
  seller_id: string;
  operator_id: string;
  delivery_date: string | null;
  notes: string | null;
  total: number;
  created_at: string;
  updated_at: string;
  // Joined data
  client?: Client;
  seller?: Seller;
  operator?: UserProfile;
  items?: OrderItem[];
}

// ============================================
// PAYLOADS
// ============================================

export interface CreateOrderPayload {
  client_id: string;
  seller_id: string;
  delivery_date?: string;
  notes?: string;
  items: {
    product_id: string;
    quantity: number;
    unit_price: number;
  }[];
}

export interface UpdateOrderPayload {
  id: string;
  client_id?: string;
  seller_id?: string;
  delivery_date?: string | null;
  notes?: string | null;
}

export interface AddOrderItemPayload {
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
}

// ============================================
// FILTERS
// ============================================

export interface OrderFilters {
  status?: OrderStatus;
  client_id?: string;
  seller_id?: string;
  operator_id?: string;
  delivery_date_from?: string;
  delivery_date_to?: string;
  search?: string;
}
