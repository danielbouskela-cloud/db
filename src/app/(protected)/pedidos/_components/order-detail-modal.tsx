'use client';

import * as React from 'react';
import { X, Copy, Building2, Store, User, Calendar, Package, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type OrderStatus =
  | 'not_started'
  | 'in_progress'
  | 'confirmed_by_seller'
  | 'in_delivery'
  | 'delivered'
  | 'canceled';

const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: 'default' | 'info' | 'warning' | 'caution' | 'success' | 'critical' }
> = {
  not_started: { label: 'Não iniciado', variant: 'default' },
  in_progress: { label: 'Em andamento', variant: 'info' },
  confirmed_by_seller: { label: 'Confirmado pelo vendedor', variant: 'caution' },
  in_delivery: { label: 'Em rota de entrega', variant: 'warning' },
  delivered: { label: 'Entregue', variant: 'success' },
  canceled: { label: 'Cancelado', variant: 'critical' },
};

interface Order {
  id: string;
  code: string;
  status: OrderStatus;
  total: number;
  subtotal?: number;
  shipping?: number;
  delivery_date: string | null;
  created_at: string;
  notes: string | null;
  client: { id: string; name: string; email: string } | null;
  seller: { id: string; name: string } | null;
  analyst: { id: string; display_name: string | null; initials: string | null } | null;
  order_items: Array<{
    id: string;
    quantity: number;
    unit_price: number;
    total: number;
    product: { id: string; name: string; sku: string } | null;
  }>;
}

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(dateString));
}

function formatDateTime(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function OrderDetailModal({ order, onClose }: OrderDetailModalProps) {
  const [copied, setCopied] = React.useState(false);
  const statusConfig = ORDER_STATUS_CONFIG[order.status];

  const handleCopyLink = () => {
    const url = `${window.location.origin}/pedidos?order=${order.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const subtotal = order.order_items.reduce((sum, item) => sum + item.total, 0);
  const shipping = order.shipping || order.total - subtotal;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleBackdropClick}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl shadow-xl">
        {/* Header */}
        <div className="border-border flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-3">
            <h2 className="text-foreground text-xl font-bold">{order.code}</h2>
            <Badge variant={statusConfig.variant} strong={false}>
              {statusConfig.label}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopyLink}>
              {copied ? (
                'Copiado!'
              ) : (
                <>
                  <Copy className="mr-1 h-4 w-4" />
                  Copiar link
                </>
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {/* Parties */}
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Client */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-muted-foreground mb-2 flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Cliente</span>
              </div>
              <p className="text-foreground font-medium">{order.client?.name || '-'}</p>
              <p className="text-muted-foreground truncate text-sm">{order.client?.email}</p>
            </div>

            {/* Seller */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-muted-foreground mb-2 flex items-center gap-2">
                <Store className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Vendedor</span>
              </div>
              <p className="text-foreground font-medium">{order.seller?.name || '-'}</p>
            </div>

            {/* Analyst */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="text-muted-foreground mb-2 flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="text-xs font-medium uppercase">Responsável</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-badge-info-bg text-badge-info-text flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium">
                  {order.analyst?.initials || '--'}
                </div>
                <p className="text-foreground font-medium">{order.analyst?.display_name || '-'}</p>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="flex items-center gap-6 text-sm">
            <div className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Criado em: {formatDateTime(order.created_at)}</span>
            </div>
            {order.delivery_date && (
              <div className="text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Entrega: {formatDate(order.delivery_date)}</span>
              </div>
            )}
          </div>

          {/* Items */}
          <div>
            <div className="text-muted-foreground mb-3 flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="text-sm font-medium uppercase">Itens do Pedido</span>
            </div>
            <div className="border-border overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-muted-foreground px-3 py-2 text-left font-medium">
                      Produto
                    </th>
                    <th className="text-muted-foreground px-3 py-2 text-right font-medium">Qtd</th>
                    <th className="text-muted-foreground px-3 py-2 text-right font-medium">
                      Preço unit.
                    </th>
                    <th className="text-muted-foreground px-3 py-2 text-right font-medium">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {order.order_items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2">
                        <p className="text-foreground font-medium">
                          {item.product?.name || 'Produto'}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          SKU: {item.product?.sku || '-'}
                        </p>
                      </td>
                      <td className="text-muted-foreground px-3 py-2 text-right">
                        {item.quantity}
                      </td>
                      <td className="text-muted-foreground px-3 py-2 text-right">
                        {formatCurrency(item.unit_price)}
                      </td>
                      <td className="text-foreground px-3 py-2 text-right font-medium">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frete</span>
                <span className="text-foreground font-medium">{formatCurrency(shipping)}</span>
              </div>
              <div className="border-border flex justify-between border-t pt-2 text-base">
                <span className="text-foreground font-semibold">Total</span>
                <span className="text-foreground font-bold">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div>
              <div className="text-muted-foreground mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium uppercase">Observações</span>
              </div>
              <p className="text-foreground bg-muted/50 rounded-lg p-3 text-sm">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-border flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
