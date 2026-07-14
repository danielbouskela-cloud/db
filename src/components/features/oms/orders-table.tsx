'use client';

import * as React from 'react';
import { MoreHorizontal, Eye, Edit2, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AvatarPair, Avatar } from './avatar-pair';
import { ORDER_STATUS_CONFIG, type Order } from './types';
import { cn } from '@/lib/utils';

interface OrdersTableProps {
  orders: Order[];
  onOrderClick: (order: Order) => void;
  className?: string;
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

function formatTime(dateString: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function OrdersTable({ orders, onOrderClick, className }: OrdersTableProps) {
  return (
    <div
      className={cn('bg-card border-border overflow-hidden rounded-lg border shadow-sm', className)}
    >
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full">
          <thead className="bg-muted/50 border-border border-b">
            <tr>
              <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                Pedido
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                Data
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                Cliente / Vendedor
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                Responsáveis
              </th>
              <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
                Status
              </th>
              <th className="text-muted-foreground px-4 py-3 text-right text-xs font-medium tracking-wider uppercase">
                Valor
              </th>
              <th className="text-muted-foreground px-4 py-3 text-center text-xs font-medium tracking-wider uppercase">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {orders.map((order) => {
              const statusConfig = ORDER_STATUS_CONFIG[order.status];
              return (
                <tr
                  key={order.id}
                  className="hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => onOrderClick(order)}
                >
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">{order.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="text-foreground text-sm">{formatDate(order.createdAt)}</span>
                      <span className="text-muted-foreground ml-1 text-xs">
                        {formatTime(order.createdAt)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-foreground text-sm">{order.cliente.nome}</span>
                      <span className="text-muted-foreground text-xs">{order.vendedor.nome}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <AvatarPair
                        first={{
                          initials: order.cliente.nome
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2),
                          name: order.cliente.nome,
                        }}
                        second={{
                          initials: order.operador.initials,
                          name: order.operador.nome,
                        }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusConfig.variant} strong={false}>
                      {statusConfig.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-foreground font-medium">
                      {formatCurrency(order.valor)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Ações do pedido">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onOrderClick(order)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Ver detalhes
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-badge-critical-text">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Cancelar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-border divide-y lg:hidden">
        {orders.map((order) => {
          const statusConfig = ORDER_STATUS_CONFIG[order.status];
          return (
            <div
              key={order.id}
              role="button"
              tabIndex={0}
              className="active:bg-muted/30 focus:ring-ring cursor-pointer p-4 focus:ring-2 focus:outline-none"
              onClick={() => onOrderClick(order)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOrderClick(order);
                }
              }}
              aria-label={`Pedido ${order.id} - ${statusConfig.label}`}
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <span className="text-foreground font-medium">{order.id}</span>
                  <Badge variant={statusConfig.variant} strong={false} className="ml-2">
                    {statusConfig.label}
                  </Badge>
                </div>
                <span className="text-foreground font-semibold">{formatCurrency(order.valor)}</span>
              </div>
              <div className="mb-2 flex items-center gap-3">
                <Avatar
                  initials={order.operador.initials}
                  name={order.operador.nome}
                  variant="info"
                />
                <div className="flex-1">
                  <p className="text-foreground text-sm">{order.cliente.nome}</p>
                  <p className="text-muted-foreground text-xs">{order.vendedor.nome}</p>
                </div>
              </div>
              <div className="text-muted-foreground flex items-center justify-between text-xs">
                <span>Entrega: {formatDate(order.dataEntrega)}</span>
                <span>Criado: {formatDate(order.createdAt)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {orders.length === 0 && (
        <div className="text-muted-foreground p-8 text-center">
          <p>Nenhum pedido encontrado</p>
        </div>
      )}
    </div>
  );
}
