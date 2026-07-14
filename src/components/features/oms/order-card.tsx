'use client';

import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar } from './avatar-pair';
import { ORDER_STATUS_CONFIG, type Order } from './types';
import { cn } from '@/lib/utils';

interface OrderCardProps {
  order: Order;
  onClick: () => void;
  className?: string;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return `${diffDays}d atrás`;
  }
  if (diffHours > 0) {
    return `${diffHours}h atrás`;
  }
  return 'agora';
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function OrderCard({ order, onClick, className }: OrderCardProps) {
  const statusConfig = ORDER_STATUS_CONFIG[order.status];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        'bg-card border-border focus:ring-ring cursor-pointer rounded-lg border p-3 shadow-sm transition-shadow hover:shadow-md focus:ring-2 focus:outline-none',
        className
      )}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      aria-label={`Pedido ${order.id} - ${statusConfig.label}`}
    >
      {/* Header */}
      <div className="mb-2 flex items-start justify-between">
        <span className="text-foreground text-sm font-semibold">{order.id}</span>
        <Badge variant={statusConfig.variant} strong={false} className="text-xs">
          {statusConfig.label}
        </Badge>
      </div>

      {/* Client & Seller */}
      <div className="mb-3">
        <p className="text-foreground truncate text-sm">{order.cliente.nome}</p>
        <p className="text-muted-foreground truncate text-xs">{order.vendedor.nome}</p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar
            initials={order.operador.initials}
            name={order.operador.nome}
            variant="info"
            className="h-6 w-6 text-xs"
          />
          <div className="text-muted-foreground flex items-center gap-1 text-xs">
            <Clock className="h-3 w-3" />
            <span>{formatRelativeTime(order.updatedAt)}</span>
          </div>
        </div>
        <span className="text-foreground text-sm font-medium">{formatCurrency(order.valor)}</span>
      </div>

      {/* Delivery date */}
      <div className="text-muted-foreground mt-2 border-t border-dashed pt-2 text-xs">
        Entrega: {formatDate(order.dataEntrega)}
      </div>
    </div>
  );
}
