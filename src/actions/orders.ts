'use server';

/**
 * Order Management Server Actions
 *
 * CRUD operations for marketplace orders.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';

// ============================================
// TYPES
// ============================================

export type OrderStatus =
  | 'not_started'
  | 'in_progress'
  | 'confirmed'
  | 'in_delivery'
  | 'delivered'
  | 'canceled';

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

export interface OrderItem {
  id: string;
  productId: string;
  productName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  code: string;
  clientId: string;
  clientName?: string;
  sellerId: string;
  sellerName?: string;
  analystId: string;
  analystName?: string;
  status: OrderStatus;
  totalValue: number;
  deliveryAddress: string;
  deliveryDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface OrderStatusHistory {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  changedBy: string;
  changedByName?: string;
  createdAt: string;
}

interface CreateOrderData {
  clientId: string;
  sellerId: string;
  analystId: string;
  deliveryAddress: string;
  deliveryDate: string;
  notes?: string;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
}

interface OrderFilters {
  analystId?: string;
  status?: OrderStatus[];
  deliveryDateFrom?: string;
  deliveryDateTo?: string;
  search?: string;
}

// Database row types from Supabase
interface OrderRow {
  id: string;
  code: string;
  client_id: string;
  seller_id: string;
  analyst_id: string;
  status: OrderStatus;
  total_value: number;
  delivery_address: string;
  delivery_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  clients?: { trade_name: string };
  sellers?: { trade_name: string };
  user_profiles?: { display_name: string };
}

interface OrderItemRow {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  products?: { name: string };
}

// Allowed status transitions
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  not_started: ['in_progress', 'canceled'],
  in_progress: ['confirmed', 'canceled'],
  confirmed: ['in_delivery', 'canceled'],
  in_delivery: ['delivered', 'canceled'],
  delivered: [],
  canceled: [],
};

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
// LIST ORDERS
// ============================================

export async function listOrders(filters?: OrderFilters): Promise<ActionResult<Order[]>> {
  try {
    const supabase = await createClient();

    let query = supabase
      .from('orders')
      .select(
        `
        *,
        clients!inner(trade_name),
        sellers!inner(trade_name),
        user_profiles!orders_analyst_id_fkey(display_name)
      `
      )
      .order('created_at', { ascending: false });

    if (filters?.analystId) {
      query = query.eq('analyst_id', filters.analystId);
    }

    if (filters?.status && filters.status.length > 0) {
      query = query.in('status', filters.status);
    }

    if (filters?.deliveryDateFrom) {
      query = query.gte('delivery_date', filters.deliveryDateFrom);
    }

    if (filters?.deliveryDateTo) {
      query = query.lte('delivery_date', filters.deliveryDateTo);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      query = query.or(`code.ilike.%${searchLower}%`);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error, context: 'listOrders' }, 'Failed to list orders');
      return { success: false, error: 'Failed to list orders', code: 500 };
    }

    // Fetch order items for each order
    const ordersWithItems = await Promise.all(
      (data || []).map(async (order: OrderRow) => {
        const { data: items } = await supabase
          .from('order_items')
          .select('*, products!inner(name)')
          .eq('order_id', order.id);

        return {
          id: order.id,
          code: order.code,
          clientId: order.client_id,
          clientName: order.clients?.trade_name,
          sellerId: order.seller_id,
          sellerName: order.sellers?.trade_name,
          analystId: order.analyst_id,
          analystName: order.user_profiles?.display_name,
          status: order.status,
          totalValue: Number(order.total_value),
          deliveryAddress: order.delivery_address,
          deliveryDate: order.delivery_date,
          notes: order.notes,
          createdAt: order.created_at,
          updatedAt: order.updated_at,
          items:
            (items as OrderItemRow[] | null)?.map((item) => ({
              id: item.id,
              productId: item.product_id,
              productName: item.products?.name,
              quantity: item.quantity,
              unitPrice: Number(item.unit_price),
              totalPrice: Number(item.total_price),
            })) || [],
        };
      })
    );

    return { success: true, data: ordersWithItems };
  } catch (error) {
    logger.error({ error, context: 'listOrders' }, 'Unexpected error listing orders');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// GET ORDER BY ID
// ============================================

export async function getOrderById(id: string): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    const { data: order, error } = await supabase
      .from('orders')
      .select(
        `
        *,
        clients!inner(trade_name),
        sellers!inner(trade_name),
        user_profiles!orders_analyst_id_fkey(display_name)
      `
      )
      .eq('id', id)
      .single();

    if (error || !order) {
      logger.error({ error, id, context: 'getOrderById' }, 'Failed to get order');
      return { success: false, error: 'Order not found', code: 404 };
    }

    // Fetch order items
    const { data: items } = await supabase
      .from('order_items')
      .select('*, products!inner(name)')
      .eq('order_id', id);

    const orderRow = order as OrderRow;
    return {
      success: true,
      data: {
        id: orderRow.id,
        code: orderRow.code,
        clientId: orderRow.client_id,
        clientName: orderRow.clients?.trade_name,
        sellerId: orderRow.seller_id,
        sellerName: orderRow.sellers?.trade_name,
        analystId: orderRow.analyst_id,
        analystName: orderRow.user_profiles?.display_name,
        status: orderRow.status,
        totalValue: Number(orderRow.total_value),
        deliveryAddress: orderRow.delivery_address,
        deliveryDate: orderRow.delivery_date,
        notes: orderRow.notes,
        createdAt: orderRow.created_at,
        updatedAt: orderRow.updated_at,
        items:
          (items as OrderItemRow[] | null)?.map((item) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.products?.name,
            quantity: item.quantity,
            unitPrice: Number(item.unit_price),
            totalPrice: Number(item.total_price),
          })) || [],
      },
    };
  } catch (error) {
    logger.error({ error, id, context: 'getOrderById' }, 'Unexpected error getting order');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// GET ORDER BY CODE
// ============================================

export async function getOrderByCode(code: string): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    const { data: order, error } = await supabase
      .from('orders')
      .select(
        `
        *,
        clients!inner(trade_name),
        sellers!inner(trade_name),
        user_profiles!orders_analyst_id_fkey(display_name)
      `
      )
      .eq('code', code)
      .single();

    if (error || !order) {
      return { success: false, error: 'Order not found', code: 404 };
    }

    // Fetch order items
    const { data: items } = await supabase
      .from('order_items')
      .select('*, products!inner(name)')
      .eq('order_id', order.id);

    const orderRow = order as OrderRow;
    return {
      success: true,
      data: {
        id: orderRow.id,
        code: orderRow.code,
        clientId: orderRow.client_id,
        clientName: orderRow.clients?.trade_name,
        sellerId: orderRow.seller_id,
        sellerName: orderRow.sellers?.trade_name,
        analystId: orderRow.analyst_id,
        analystName: orderRow.user_profiles?.display_name,
        status: orderRow.status,
        totalValue: Number(orderRow.total_value),
        deliveryAddress: orderRow.delivery_address,
        deliveryDate: orderRow.delivery_date,
        notes: orderRow.notes,
        createdAt: orderRow.created_at,
        updatedAt: orderRow.updated_at,
        items:
          (items as OrderItemRow[] | null)?.map((item) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.products?.name,
            quantity: item.quantity,
            unitPrice: Number(item.unit_price),
            totalPrice: Number(item.total_price),
          })) || [],
      },
    };
  } catch (error) {
    logger.error({ error, code, context: 'getOrderByCode' }, 'Unexpected error getting order');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// CREATE ORDER
// ============================================

export async function createOrder(data: CreateOrderData): Promise<ActionResult<Order>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Calculate total value
    const totalValue = data.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        client_id: data.clientId,
        seller_id: data.sellerId,
        analyst_id: data.analystId,
        total_value: totalValue,
        delivery_address: data.deliveryAddress,
        delivery_date: data.deliveryDate,
        notes: data.notes || null,
        created_by: accessCheck.userId,
      })
      .select()
      .single();

    if (orderError || !order) {
      logger.error({ error: orderError, context: 'createOrder' }, 'Failed to create order');
      return { success: false, error: 'Failed to create order', code: 500 };
    }

    // Create order items
    const itemsToInsert = data.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total_price: item.unitPrice * item.quantity,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(itemsToInsert);

    if (itemsError) {
      logger.error({ error: itemsError, context: 'createOrder' }, 'Failed to create order items');
      // Rollback order creation
      await supabase.from('orders').delete().eq('id', order.id);
      return { success: false, error: 'Failed to create order items', code: 500 };
    }

    // Fetch complete order with relations
    return getOrderById(order.id);
  } catch (error) {
    logger.error({ error, context: 'createOrder' }, 'Unexpected error creating order');
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// UPDATE ORDER STATUS
// ============================================

export async function updateOrderStatus(
  id: string,
  newStatus: OrderStatus
): Promise<ActionResult<Order>> {
  try {
    const accessCheck = await requireWriteAccess();
    if ('error' in accessCheck) {
      return { success: false, error: accessCheck.error, code: accessCheck.code };
    }

    const supabase = await createClient();

    // Get current order
    const { data: currentOrder } = await supabase
      .from('orders')
      .select('status')
      .eq('id', id)
      .single();

    if (!currentOrder) {
      return { success: false, error: 'Order not found', code: 404 };
    }

    const currentStatus = currentOrder.status as OrderStatus;

    // Validate transition
    const allowedTransitions = ALLOWED_TRANSITIONS[currentStatus];
    if (!allowedTransitions.includes(newStatus)) {
      return {
        success: false,
        error: `Transição inválida: ${currentStatus} → ${newStatus}`,
        code: 400,
      };
    }

    // Update status
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', id);

    if (error) {
      logger.error({ error, id, context: 'updateOrderStatus' }, 'Failed to update order status');
      return { success: false, error: 'Failed to update order status', code: 500 };
    }

    // Status change is recorded by trigger, fetch updated order
    return getOrderById(id);
  } catch (error) {
    logger.error(
      { error, id, context: 'updateOrderStatus' },
      'Unexpected error updating order status'
    );
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// GET ORDER STATUS HISTORY
// ============================================

export async function getOrderStatusHistory(
  orderId: string
): Promise<ActionResult<OrderStatusHistory[]>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('order_status_history')
      .select('*, user_profiles!order_status_history_changed_by_fkey(display_name)')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });

    if (error) {
      logger.error(
        { error, orderId, context: 'getOrderStatusHistory' },
        'Failed to get status history'
      );
      return { success: false, error: 'Failed to get status history', code: 500 };
    }

    interface StatusHistoryRow {
      id: string;
      from_status: OrderStatus | null;
      to_status: OrderStatus;
      changed_by: string;
      created_at: string;
      user_profiles?: { display_name: string };
    }

    const history: OrderStatusHistory[] =
      (data as StatusHistoryRow[] | null)?.map((item) => ({
        id: item.id,
        fromStatus: item.from_status,
        toStatus: item.to_status,
        changedBy: item.changed_by,
        changedByName: item.user_profiles?.display_name,
        createdAt: item.created_at,
      })) || [];

    return { success: true, data: history };
  } catch (error) {
    logger.error(
      { error, orderId, context: 'getOrderStatusHistory' },
      'Unexpected error getting status history'
    );
    return { success: false, error: 'An unexpected error occurred', code: 500 };
  }
}

// ============================================
// CANCEL ORDER
// ============================================

export async function cancelOrder(id: string): Promise<ActionResult<Order>> {
  return updateOrderStatus(id, 'canceled');
}
