'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { OrderCard } from './order-card';
import type { Order, OrderStatus } from '@/types/orders';
import { ORDER_STATUS_CONFIG, ORDER_STATUSES } from '@/types/orders';

interface OrdersKanbanProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onStatusChange?: (orderId: string, newStatus: OrderStatus) => void;
}

export function OrdersKanban({ orders, onSelectOrder }: OrdersKanbanProps) {
  // Group orders by status
  const ordersByStatus = React.useMemo(() => {
    const grouped: Record<OrderStatus, Order[]> = {
      not_started: [],
      in_progress: [],
      confirmed_by_seller: [],
      in_delivery: [],
      delivered: [],
      canceled: [],
    };

    orders.forEach((order) => {
      if (grouped[order.status]) {
        grouped[order.status].push(order);
      }
    });

    return grouped;
  }, [orders]);

  return (
    <div className="flex h-full gap-4 overflow-x-auto pb-4">
      {ORDER_STATUSES.map((status) => {
        const config = ORDER_STATUS_CONFIG[status];
        const statusOrders = ordersByStatus[status];

        return (
          <div
            key={status}
            className="bg-muted/30 flex w-72 flex-shrink-0 flex-col rounded-lg border"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between border-b px-3 py-2">
              <div className="flex items-center gap-2">
                <Badge variant={config.variant} strong={false}>
                  {config.label}
                </Badge>
              </div>
              <span className="text-muted-foreground text-sm font-medium">
                {statusOrders.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-2 overflow-y-auto p-2">
              {statusOrders.length === 0 ? (
                <div className="text-muted-foreground flex h-20 items-center justify-center text-sm">
                  Nenhum pedido
                </div>
              ) : (
                statusOrders.map((order) => (
                  <OrderCard key={order.id} order={order} onClick={() => onSelectOrder(order)} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
