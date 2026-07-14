'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { createOrder } from '@/actions/orders';
import type { Client } from '@/types/clients';
import type { Seller } from '@/types/sellers';
import type { Product } from '@/types/products';
import type { CreateOrderPayload } from '@/types/orders';

interface OrderFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clients: Client[];
  sellers: Seller[];
  products: Product[];
  onSuccess: () => void;
}

interface OrderItemForm {
  product_id: string;
  quantity: number;
  unit_price: number;
}

const inputClasses =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(price);
}

export function OrderFormModal({
  open,
  onOpenChange,
  clients,
  sellers,
  products,
  onSuccess,
}: OrderFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    client_id: '',
    seller_id: '',
    delivery_date: '',
    notes: '',
  });

  const [items, setItems] = React.useState<OrderItemForm[]>([]);

  // Reset form when modal opens
  React.useEffect(() => {
    if (open) {
      setFormData({ client_id: '', seller_id: '', delivery_date: '', notes: '' });
      setItems([]);
      setError(null);
    }
  }, [open]);

  const addItem = () => {
    setItems((prev) => [...prev, { product_id: '', quantity: 1, unit_price: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof OrderItemForm, value: string | number) => {
    setItems((prev) => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], [field]: value };

      // Auto-fill price when product is selected
      if (field === 'product_id') {
        const product = products.find((p) => p.id === value);
        if (product) {
          newItems[index].unit_price = product.price;
        }
      }

      return newItems;
    });
  };

  const total = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Adicione pelo menos um produto ao pedido');
      return;
    }

    const invalidItems = items.filter((item) => !item.product_id || item.quantity <= 0);
    if (invalidItems.length > 0) {
      setError('Preencha todos os produtos corretamente');
      return;
    }

    const payload: CreateOrderPayload = {
      client_id: formData.client_id,
      seller_id: formData.seller_id,
      delivery_date: formData.delivery_date || undefined,
      notes: formData.notes || undefined,
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    };

    startTransition(async () => {
      const result = await createOrder(payload);

      if (result.success) {
        onOpenChange(false);
        onSuccess();
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Novo Pedido</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border-badge-critical-bg bg-badge-critical-bg/10 rounded-lg border p-3">
              <p className="text-badge-critical-text text-sm">{error}</p>
            </div>
          )}

          {/* Client and Seller */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="client">Cliente *</Label>
              <Select
                value={formData.client_id}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, client_id: value }))}
                disabled={isPending}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="seller">Vendedor *</Label>
              <Select
                value={formData.seller_id}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, seller_id: value }))}
                disabled={isPending}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {sellers.map((seller) => (
                    <SelectItem key={seller.id} value={seller.id}>
                      {seller.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Delivery Date */}
          <div className="space-y-1.5">
            <Label htmlFor="delivery_date">Data de Entrega</Label>
            <input
              id="delivery_date"
              type="date"
              value={formData.delivery_date}
              onChange={(e) => setFormData((prev) => ({ ...prev, delivery_date: e.target.value }))}
              className={inputClasses}
              disabled={isPending}
            />
          </div>

          {/* Products */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Produtos *</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="mr-1 h-4 w-4" />
                Adicionar
              </Button>
            </div>

            {items.length === 0 ? (
              <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
                Clique em &quot;Adicionar&quot; para incluir produtos
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, index) => (
                  <div key={index} className="flex items-end gap-2 rounded-lg border p-2">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs">Produto</Label>
                      <Select
                        value={item.product_id}
                        onValueChange={(value) => updateItem(index, 'product_id', value)}
                        disabled={isPending}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - {formatPrice(product.price)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="w-20 space-y-1">
                      <Label className="text-xs">Qtd</Label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, 'quantity', parseInt(e.target.value) || 1)
                        }
                        className="border-border bg-background h-9 w-full rounded-lg border px-2 text-sm"
                        disabled={isPending}
                      />
                    </div>

                    <div className="w-24 space-y-1">
                      <Label className="text-xs">Total</Label>
                      <div className="flex h-9 items-center text-sm font-medium">
                        {formatPrice(item.quantity * item.unit_price)}
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-badge-critical-text h-9 w-9"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes">Observações</Label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-ring h-20 w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
              disabled={isPending}
              placeholder="Informações adicionais..."
            />
          </div>

          {/* Total */}
          <div className="bg-muted/30 flex items-center justify-between rounded-lg border p-3">
            <span className="font-medium">Total do Pedido</span>
            <span className="text-xl font-bold">{formatPrice(total)}</span>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || items.length === 0}>
              {isPending ? 'Criando...' : 'Criar Pedido'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
