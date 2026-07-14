'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { createSeller, updateSeller } from '@/actions/sellers';
import type { Seller, CreateSellerPayload, UpdateSellerPayload } from '@/types/sellers';

interface SellerFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seller?: Seller | null;
  onSuccess: () => void;
}

const inputClasses =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

// Format CNPJ as user types
function formatCNPJ(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12)
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

// Format phone as user types
function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function SellerFormModal({ open, onOpenChange, seller, onSuccess }: SellerFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const isEditing = !!seller;

  const [formData, setFormData] = React.useState({
    name: '',
    cnpj: '',
    email: '',
    phone: '',
  });

  // Reset form when modal opens/closes or seller changes
  React.useEffect(() => {
    if (open) {
      if (seller) {
        setFormData({
          name: seller.name,
          cnpj: seller.cnpj,
          email: seller.email,
          phone: seller.phone || '',
        });
      } else {
        setFormData({ name: '', cnpj: '', email: '', phone: '' });
      }
      setError(null);
    }
  }, [open, seller]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const dataToSubmit = { ...formData };

    startTransition(async () => {
      let result;

      if (isEditing && seller) {
        const payload: UpdateSellerPayload = {
          id: seller.id,
          name: dataToSubmit.name,
          cnpj: dataToSubmit.cnpj,
          email: dataToSubmit.email,
          phone: dataToSubmit.phone || undefined,
        };
        result = await updateSeller(payload);
      } else {
        const payload: CreateSellerPayload = {
          name: dataToSubmit.name,
          cnpj: dataToSubmit.cnpj,
          email: dataToSubmit.email,
          phone: dataToSubmit.phone || undefined,
        };
        result = await createSeller(payload);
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
          <DialogTitle>{isEditing ? 'Editar Vendedor' : 'Novo Vendedor'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border-badge-critical-bg bg-badge-critical-bg/10 rounded-lg border p-3">
              <p className="text-badge-critical-text text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="name">Razão Social *</Label>
            <input
              id="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              className={inputClasses}
              disabled={isPending}
              placeholder="Nome da empresa"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cnpj">CNPJ *</Label>
            <input
              id="cnpj"
              type="text"
              required
              value={formData.cnpj}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, cnpj: formatCNPJ(e.target.value) }))
              }
              className={inputClasses}
              disabled={isPending}
              placeholder="00.000.000/0000-00"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email *</Label>
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              className={inputClasses}
              disabled={isPending}
              placeholder="contato@empresa.com.br"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Telefone</Label>
            <input
              id="phone"
              type="text"
              value={formData.phone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phone: formatPhone(e.target.value) }))
              }
              className={inputClasses}
              disabled={isPending}
              placeholder="(00) 00000-0000"
            />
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
