'use server';

/**
 * Order Server Actions
 *
 * CRUD operations for orders and order items.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { createAuditLog } from '@/lib/audit';
import type {
  Order,
  OrderItem,
  OrderStatus,
  OrderFilters,
  CreateOrderPayload,
  UpdateOrderPayload,
  AddOrderItemPayload,
} from '@/types/orders';
import { ORDER_STATUS_CONFIG } from '@/types/orders';

type ActionResult<T> = { success: true; data: T } | { success: false; error: string; code: number };

// ============================================
// GET ORDERS
// ============================================

export async function getOrders(filters?: OrderFilters): Promise<ActionResult<Order[]>> {
  try {
    const supabase = await createClient();

    let query = supabase
      .from('orders')
      .select(
        `
        *,
        client:clients(id, name, cnpj),
        seller:sellers(id, name),
        operator:user_profiles(id, display_name)
      `
      )
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.client_id) {
      query = query.eq('client_id', filters.client_id);
    }

    if (filters?.seller_id) {
      query = query.eq('seller_id', filters.seller_id);
    }

    if (filters?.operator_id) {
      query = query.eq('operator_id', filters.operator_id);
    }

    if (filters?.delivery_date_from) {
      query = query.gte('delivery_date', filters.delivery_date_from);
    }

    if (filters?.delivery_date_to) {
      query = query.lte('delivery_date', filters.delivery_date_to);
    }

    if (filters?.search) {
      query = query.ilike('code', `%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) {
      logger.error({ error }, 'Failed to fetch orders');
      return { success: false, error: 'Falha ao buscar pedidos', code: 500 };
    }

    return { success: true, data: data as Order[] };
  } catch (error) {
    logger.error({ error }, 'Unexpected error fetching orders');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET ORDER BY ID
// ============================================

export async function getOrderById(id: string): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('orders')
      .select(
        `
        *,
        client:clients(*),
        seller:sellers(*),
        operator:user_profiles(id, display_name, role),
        items:order_items(*, product:products(*))
      `
      )
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Pedido não encontrado', code: 404 };
      }
      logger.error({ error, id }, 'Failed to fetch order');
      return { success: false, error: 'Falha ao buscar pedido', code: 500 };
    }

    return { success: true, data: data as Order };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error fetching order');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// GET ORDER BY CODE (for deep linking)
// ============================================

export async function getOrderByCode(code: string): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('orders')
      .select(
        `
        *,
        client:clients(*),
        seller:sellers(*),
        operator:user_profiles(id, display_name, role),
        items:order_items(*, product:products(*))
      `
      )
      .eq('code', code)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { success: false, error: 'Pedido não encontrado', code: 404 };
      }
      logger.error({ error, code }, 'Failed to fetch order by code');
      return { success: false, error: 'Falha ao buscar pedido', code: 500 };
    }

    return { success: true, data: data as Order };
  } catch (error) {
    logger.error({ error, code }, 'Unexpected error fetching order by code');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// CREATE ORDER
// ============================================

export async function createOrder(payload: CreateOrderPayload): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Validate items
    if (!payload.items || payload.items.length === 0) {
      return { success: false, error: 'Pedido deve ter pelo menos um item', code: 400 };
    }

    // Create order (code will be auto-generated by trigger)
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        client_id: payload.client_id,
        seller_id: payload.seller_id,
        operator_id: user.id,
        delivery_date: payload.delivery_date || null,
        notes: payload.notes || null,
        code: '', // Will be generated by trigger
      })
      .select()
      .single();

    if (orderError) {
      logger.error({ orderError, payload }, 'Failed to create order');
      return { success: false, error: 'Falha ao criar pedido', code: 500 };
    }

    // Insert items
    const items = payload.items.map((item) => ({
      order_id: orderData.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.quantity * item.unit_price,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(items);

    if (itemsError) {
      logger.error({ itemsError, orderId: orderData.id }, 'Failed to create order items');
      // Rollback order
      await supabase.from('orders').delete().eq('id', orderData.id);
      return { success: false, error: 'Falha ao criar itens do pedido', code: 500 };
    }

    // Fetch complete order
    const result = await getOrderById(orderData.id);
    if (!result.success) {
      return result;
    }

    await createAuditLog(supabase, {
      entityType: 'order',
      entityId: orderData.id,
      action: 'create',
      userId: user.id,
      newData: { code: result.data.code, items: payload.items.length },
    });

    return { success: true, data: result.data };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error creating order');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// UPDATE ORDER
// ============================================

export async function updateOrder(payload: UpdateOrderPayload): Promise<ActionResult<Order>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const updateData: Record<string, unknown> = {};
    if (payload.client_id !== undefined) updateData.client_id = payload.client_id;
    if (payload.seller_id !== undefined) updateData.seller_id = payload.seller_id;
    if (payload.delivery_date !== undefined) updateData.delivery_date = payload.delivery_date;
    if (payload.notes !== undefined) updateData.notes = payload.notes;

    const { data, error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', payload.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to update order');
      return { success: false, error: 'Falha ao atualizar pedido', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'order',
      entityId: payload.id,
      action: 'update',
      userId: user.id,
      newData: updateData,
    });

    // Fetch complete order
    return await getOrderById(data.id);
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error updating order');
    return { success: false, error: 'Erro inesperado', code: 500 };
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
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Get current order status
    const { data: currentOrder, error: fetchError } = await supabase
      .from('orders')
      .select('status')
      .eq('id', id)
      .single();

    if (fetchError) {
      return { success: false, error: 'Pedido não encontrado', code: 404 };
    }

    const currentStatus = currentOrder.status as OrderStatus;

    // Validate status transition
    const allowedTransitions = ORDER_STATUS_CONFIG[currentStatus].nextStates;
    if (!allowedTransitions.includes(newStatus)) {
      return {
        success: false,
        error: `Não é possível mudar de "${ORDER_STATUS_CONFIG[currentStatus].label}" para "${ORDER_STATUS_CONFIG[newStatus].label}"`,
        code: 400,
      };
    }

    // Update status
    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (updateError) {
      logger.error({ updateError, id, newStatus }, 'Failed to update order status');
      return { success: false, error: 'Falha ao atualizar status', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'order',
      entityId: id,
      action: 'status_change',
      userId: user.id,
      oldData: { status: currentStatus },
      newData: { status: newStatus },
      details: `Status alterado de "${ORDER_STATUS_CONFIG[currentStatus].label}" para "${ORDER_STATUS_CONFIG[newStatus].label}"`,
    });

    return await getOrderById(id);
  } catch (error) {
    logger.error({ error, id, newStatus }, 'Unexpected error updating order status');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// ADD ORDER ITEM
// ============================================

export async function addOrderItem(payload: AddOrderItemPayload): Promise<ActionResult<OrderItem>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    const { data, error } = await supabase
      .from('order_items')
      .insert({
        order_id: payload.order_id,
        product_id: payload.product_id,
        quantity: payload.quantity,
        unit_price: payload.unit_price,
        total_price: payload.quantity * payload.unit_price,
      })
      .select('*, product:products(*)')
      .single();

    if (error) {
      logger.error({ error, payload }, 'Failed to add order item');
      return { success: false, error: 'Falha ao adicionar item', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'order',
      entityId: payload.order_id,
      action: 'update',
      userId: user.id,
      newData: { action: 'item_added', product_id: payload.product_id, quantity: payload.quantity },
    });

    return { success: true, data: data as OrderItem };
  } catch (error) {
    logger.error({ error, payload }, 'Unexpected error adding order item');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// REMOVE ORDER ITEM
// ============================================

export async function removeOrderItem(itemId: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Get item info before deleting
    const { data: item } = await supabase
      .from('order_items')
      .select('order_id, product_id')
      .eq('id', itemId)
      .single();

    const { error } = await supabase.from('order_items').delete().eq('id', itemId);

    if (error) {
      logger.error({ error, itemId }, 'Failed to remove order item');
      return { success: false, error: 'Falha ao remover item', code: 500 };
    }

    if (item) {
      await createAuditLog(supabase, {
        entityType: 'order',
        entityId: item.order_id,
        action: 'update',
        userId: user.id,
        newData: { action: 'item_removed', product_id: item.product_id },
      });
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, itemId }, 'Unexpected error removing order item');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}

// ============================================
// DELETE ORDER
// ============================================

export async function deleteOrder(id: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'Não autenticado', code: 401 };
    }

    // Get order code before deleting
    const { data: order } = await supabase.from('orders').select('code').eq('id', id).single();

    const { error } = await supabase.from('orders').delete().eq('id', id);

    if (error) {
      logger.error({ error, id }, 'Failed to delete order');
      return { success: false, error: 'Falha ao excluir pedido', code: 500 };
    }

    await createAuditLog(supabase, {
      entityType: 'order',
      entityId: id,
      action: 'delete',
      userId: user.id,
      oldData: { code: order?.code },
    });

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, id }, 'Unexpected error deleting order');
    return { success: false, error: 'Erro inesperado', code: 500 };
  }
}
