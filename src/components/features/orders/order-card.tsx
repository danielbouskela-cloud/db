'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, Store, Users } from 'lucide-react';
import type { Order } from '@/types/orders';
import { ORDER_STATUS_CONFIG } from '@/types/orders';

interface OrderCardProps {
  order: Order;
  onClick: () => void;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
}

function formatDate(date: string | null): string {
  if (!date) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(date));
}

export function OrderCard({ order, onClick }: OrderCardProps) {
  const statusConfig = ORDER_STATUS_CONFIG[order.status];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className="bg-card focus:ring-ring cursor-pointer rounded-lg border p-3 shadow-sm transition-shadow hover:shadow-md focus:ring-2 focus:outline-none"
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-foreground font-mono text-sm font-semibold">{order.code}</span>
        <Badge variant={statusConfig.variant} strong={false} className="text-xs">
          {statusConfig.label}
        </Badge>
      </div>

      {/* Value */}
      <p className="text-foreground mb-3 text-lg font-semibold">{formatPrice(order.total)}</p>

      {/* Info rows */}
      <div className="text-muted-foreground space-y-1.5 text-xs">
        <div className="flex items-center gap-2">
          <Users className="h-3 w-3" />
          <span className="truncate">{order.client?.name || 'Cliente'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Store className="h-3 w-3" />
          <span className="truncate">{order.seller?.name || 'Vendedor'}</span>
        </div>
        <div className="flex items-center gap-2">
          <User className="h-3 w-3" />
          <span className="truncate">{order.operator?.display_name || 'Operador'}</span>
        </div>
        {order.delivery_date && (
          <div className="flex items-center gap-2">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(order.delivery_date)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
