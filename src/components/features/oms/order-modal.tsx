'use client';

import * as React from 'react';
import { Package, User, Store, Clock, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FullModal } from './full-modal';
import { Avatar } from './avatar-pair';
import { ORDER_STATUS_CONFIG, ORDER_STATUSES, type Order, type OrderStatus } from './types';
import { cn } from '@/lib/utils';

interface OrderModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (order: Order, newStatus: OrderStatus) => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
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

export function OrderModal({ order, isOpen, onClose, onStatusChange }: OrderModalProps) {
  const [selectedStatus, setSelectedStatus] = React.useState<OrderStatus | null>(null);

  React.useEffect(() => {
    if (order) {
      setSelectedStatus(order.status);
    }
  }, [order]);

  if (!order) return null;

  const statusConfig = ORDER_STATUS_CONFIG[order.status];
  const subtotal = order.produtos.reduce((sum, p) => sum + p.quantidade * p.precoUnitario, 0);

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as OrderStatus;
    setSelectedStatus(newStatus);
    if (onStatusChange) {
      onStatusChange(order, newStatus);
    }
  };

  const handleSave = () => {
    if (selectedStatus && onStatusChange) {
      onStatusChange(order, selectedStatus);
    }
    onClose();
  };

  return (
    <FullModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <h2 className="text-foreground text-xl font-semibold">{order.id}</h2>
          <Badge variant={statusConfig.variant} strong>
            {statusConfig.label}
          </Badge>
        </div>
      }
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          <Button onClick={handleSave}>Salvar Alterações</Button>
        </div>
      }
      className="md:max-w-5xl lg:max-w-6xl xl:max-w-7xl"
    >
      <div className="grid gap-6 p-6 lg:grid-cols-3">
        {/* Column 1: Order Details */}
        <div className="space-y-6">
          {/* Status Change */}
          <div className="bg-muted/30 rounded-lg p-4">
            <label
              htmlFor="order-status"
              className="text-muted-foreground mb-2 block text-sm font-medium"
            >
              Alterar Status
            </label>
            <select
              id="order-status"
              value={selectedStatus || order.status}
              onChange={handleStatusChange}
              className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_CONFIG[status].label}
                </option>
              ))}
            </select>
          </div>

          {/* Summary */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Package className="h-4 w-4" />
              Resumo do Pedido
            </h3>
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-muted-foreground text-xs">Data do Pedido</span>
                  <p className="text-foreground text-sm">{formatDate(order.createdAt)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Data de Entrega</span>
                  <p className="text-foreground text-sm">{formatDate(order.dataEntrega)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Subtotal</span>
                  <p className="text-foreground text-sm font-medium">{formatCurrency(subtotal)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Total</span>
                  <p className="text-foreground text-lg font-bold">{formatCurrency(order.valor)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Package className="h-4 w-4" />
              Produtos ({order.produtos.length})
            </h3>
            <div className="bg-card border-border divide-border divide-y rounded-lg border">
              {order.produtos.map((produto) => (
                <div key={produto.id} className="flex items-center justify-between p-3">
                  <div className="flex-1">
                    <p className="text-foreground text-sm font-medium">{produto.nome}</p>
                    <p className="text-muted-foreground text-xs">
                      {produto.quantidade}x {formatCurrency(produto.precoUnitario)}
                    </p>
                  </div>
                  <span className="text-foreground text-sm font-medium">
                    {formatCurrency(produto.quantidade * produto.precoUnitario)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 2: Parties */}
        <div className="space-y-6">
          {/* Client */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <User className="h-4 w-4" />
              Cliente
            </h3>
            <div className="bg-muted/30 rounded-lg p-4">
              <p className="text-foreground font-medium">{order.cliente.nome}</p>
              <p className="text-muted-foreground text-sm">{order.cliente.email}</p>
              <p className="text-muted-foreground text-sm">{order.cliente.telefone}</p>
              <p className="text-muted-foreground text-sm">{order.cliente.cidade}</p>
            </div>
          </div>

          {/* Seller */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Store className="h-4 w-4" />
              Vendedor
            </h3>
            <div className="bg-muted/30 rounded-lg p-4">
              <p className="text-foreground font-medium">{order.vendedor.nome}</p>
              <p className="text-muted-foreground text-sm">CNPJ: {order.vendedor.cnpj}</p>
              <p className="text-muted-foreground text-sm">{order.vendedor.cidade}</p>
            </div>
          </div>

          {/* Operator */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Truck className="h-4 w-4" />
              Operador Responsável
            </h3>
            <div className="bg-muted/30 flex items-center gap-3 rounded-lg p-4">
              <Avatar
                initials={order.operador.initials}
                name={order.operador.nome}
                variant="info"
              />
              <p className="text-foreground font-medium">{order.operador.nome}</p>
            </div>
          </div>
        </div>

        {/* Column 3: History */}
        <div className="space-y-6">
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4" />
              Histórico do Pedido
            </h3>
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="relative space-y-0">
                {order.historico.map((item, index) => {
                  const itemConfig = ORDER_STATUS_CONFIG[item.status];
                  const isLast = index === order.historico.length - 1;

                  return (
                    <div key={item.id} className="flex gap-3">
                      {/* Timeline line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={cn(
                            'h-3 w-3 rounded-full',
                            isLast ? 'bg-btn-primary-bg' : 'bg-border'
                          )}
                        />
                        {!isLast && <div className="bg-border w-px flex-1" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={itemConfig.variant} strong={false}>
                            {itemConfig.label}
                          </Badge>
                          <span className="text-muted-foreground text-xs">
                            {formatDateTime(item.timestamp)}
                          </span>
                        </div>
                        {item.observacao && (
                          <p className="text-muted-foreground mt-1 text-sm">{item.observacao}</p>
                        )}
                        <p className="text-muted-foreground mt-1 text-xs">
                          por {item.operador.nome}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Notes/Comments section - placeholder for future */}
          <div>
            <h3 className="text-foreground mb-3 flex items-center gap-2 font-semibold">
              <Package className="h-4 w-4" />
              Observações
            </h3>
            <div className="bg-muted/30 rounded-lg p-4">
              <textarea
                placeholder="Adicionar observação..."
                className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring min-h-24 w-full resize-none rounded-md border p-3 text-sm focus:ring-2 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </FullModal>
  );
}
