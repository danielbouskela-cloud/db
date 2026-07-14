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
import { createProduct, updateProduct } from '@/actions/products';
import type { Product, CreateProductPayload, UpdateProductPayload } from '@/types/products';
import { PRODUCT_CATEGORIES } from '@/types/products';

interface ProductFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  onSuccess: () => void;
}

const inputClasses =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

export function ProductFormModal({
  open,
  onOpenChange,
  product,
  onSuccess,
}: ProductFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const isEditing = !!product;

  const [formData, setFormData] = React.useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    quantity: '',
  });

  // Reset form when modal opens/closes or product changes
  React.useEffect(() => {
    if (open) {
      if (product) {
        setFormData({
          name: product.name,
          sku: product.sku,
          category: product.category,
          price: product.price.toString(),
          quantity: product.quantity.toString(),
        });
      } else {
        setFormData({ name: '', sku: '', category: '', price: '', quantity: '' });
      }
      setError(null);
    }
  }, [open, product]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const dataToSubmit = { ...formData };

    startTransition(async () => {
      let result;

      const price = parseFloat(dataToSubmit.price.replace(',', '.'));
      const quantity = parseInt(dataToSubmit.quantity, 10);

      if (isNaN(price) || price < 0) {
        setError('Preço inválido');
        return;
      }

      if (isNaN(quantity) || quantity < 0) {
        setError('Quantidade inválida');
        return;
      }

      if (isEditing && product) {
        const payload: UpdateProductPayload = {
          id: product.id,
          name: dataToSubmit.name,
          sku: dataToSubmit.sku,
          category: dataToSubmit.category,
          price,
          quantity,
        };
        result = await updateProduct(payload);
      } else {
        const payload: CreateProductPayload = {
          name: dataToSubmit.name,
          sku: dataToSubmit.sku,
          category: dataToSubmit.category,
          price,
          quantity,
        };
        result = await createProduct(payload);
      }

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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Produto' : 'Novo Produto'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border-badge-critical-bg bg-badge-critical-bg/10 rounded-lg border p-3">
              <p className="text-badge-critical-text text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="name">Nome do Produto *</Label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className={inputClasses}
              disabled={isPending}
              placeholder="Ex: Arroz Tipo 1 5kg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sku">SKU *</Label>
            <input
              id="sku"
              type="text"
              required
              value={formData.sku}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, sku: e.target.value.toUpperCase() }))
              }
              className={inputClasses}
              disabled={isPending}
              placeholder="Ex: ARR-001"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Categoria *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
              disabled={isPending}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price">Preço (R$) *</Label>
              <input
                id="price"
                type="text"
                required
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                className={inputClasses}
                disabled={isPending}
                placeholder="0,00"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quantity">Estoque *</Label>
              <input
                id="quantity"
                type="number"
                required
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData((prev) => ({ ...prev, quantity: e.target.value }))}
                className={inputClasses}
                disabled={isPending}
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
