'use client';

import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { ORDER_STATUS_CONFIG, ORDER_STATUSES, type Order, type OrderStatus } from './types';
import { OrderCard } from './order-card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface KanbanBoardProps {
  orders: Order[];
  onOrderClick: (order: Order) => void;
  onStatusChange: (order: Order, newStatus: OrderStatus) => void;
  className?: string;
}

const COLUMN_COLORS: Record<OrderStatus, string> = {
  nao_iniciado: 'bg-muted/30',
  em_andamento: 'bg-badge-caution-bg/30',
  confirmado: 'bg-badge-info-bg/30',
  em_rota: 'bg-badge-warning-bg/30',
  entregue: 'bg-badge-success-bg/30',
  cancelado: 'bg-badge-critical-bg/30',
};

const HEADER_COLORS: Record<OrderStatus, string> = {
  nao_iniciado: 'bg-muted',
  em_andamento: 'bg-badge-caution-bg',
  confirmado: 'bg-badge-info-bg',
  em_rota: 'bg-badge-warning-bg',
  entregue: 'bg-badge-success-bg',
  cancelado: 'bg-badge-critical-bg',
};

interface KanbanCardWithActionsProps {
  order: Order;
  onOrderClick: () => void;
  onStatusChange: (newStatus: OrderStatus) => void;
  currentStatus: OrderStatus;
}

function KanbanCardWithActions({
  order,
  onOrderClick,
  onStatusChange,
  currentStatus,
}: KanbanCardWithActionsProps) {
  const [showActions, setShowActions] = React.useState(false);

  // Get next possible statuses
  const getNextStatuses = (): OrderStatus[] => {
    const currentIndex = ORDER_STATUSES.indexOf(currentStatus);
    const nextStatuses: OrderStatus[] = [];

    // Can always cancel unless already delivered or canceled
    if (currentStatus !== 'entregue' && currentStatus !== 'cancelado') {
      // Get the next status in order (except cancelado)
      if (currentIndex < ORDER_STATUSES.length - 2) {
        nextStatuses.push(ORDER_STATUSES[currentIndex + 1]);
      }
      // Can also skip to cancelado
      nextStatuses.push('cancelado');
    }

    return nextStatuses;
  };

  const nextStatuses = getNextStatuses();

  return (
    <div
      className="relative"
      role="group"
      aria-label={`Pedido ${order.id}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <OrderCard order={order} onClick={onOrderClick} />

      {/* Quick actions overlay */}
      {showActions && nextStatuses.length > 0 && (
        <div className="bg-card border-border absolute right-2 bottom-12 flex flex-col gap-1 rounded-lg border p-1 shadow-lg">
          {nextStatuses.map((status) => {
            const config = ORDER_STATUS_CONFIG[status];
            return (
              <button
                key={status}
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange(status);
                }}
                className="hover:bg-muted flex items-center gap-1 rounded px-2 py-1 text-xs"
              >
                <ChevronRight className="h-3 w-3" />
                <Badge variant={config.variant} strong={false} className="text-xs">
                  {config.label}
                </Badge>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function KanbanBoard({ orders, onOrderClick, onStatusChange, className }: KanbanBoardProps) {
  const ordersByStatus = ORDER_STATUSES.reduce(
    (acc, status) => {
      acc[status] = orders.filter((order) => order.status === status);
      return acc;
    },
    {} as Record<OrderStatus, Order[]>
  );

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-4', className)}>
      {ORDER_STATUSES.map((status) => {
        const config = ORDER_STATUS_CONFIG[status];
        const columnOrders = ordersByStatus[status];

        return (
          <div
            key={status}
            className={cn('flex w-72 min-w-72 flex-col rounded-lg', COLUMN_COLORS[status])}
          >
            {/* Column Header */}
            <div
              className={cn(
                'flex items-center justify-between rounded-t-lg px-3 py-2',
                HEADER_COLORS[status]
              )}
            >
              <span className="text-foreground text-sm font-semibold">{config.label}</span>
              <span className="bg-background text-foreground flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium">
                {columnOrders.length}
              </span>
            </div>

            {/* Column Content */}
            <div className="flex-1 space-y-2 p-2">
              {columnOrders.map((order) => (
                <KanbanCardWithActions
                  key={order.id}
                  order={order}
                  onOrderClick={() => onOrderClick(order)}
                  onStatusChange={(newStatus) => onStatusChange(order, newStatus)}
                  currentStatus={status}
                />
              ))}

              {columnOrders.length === 0 && (
                <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
                  Nenhum pedido
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
