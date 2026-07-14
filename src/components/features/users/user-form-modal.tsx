'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { createUser, updateUser } from '@/actions/users';
import type { UserProfile, UserRole } from '@/types/users';
import { cn } from '@/lib/utils';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: UserProfile; // If editing
  onSuccess?: () => void;
}

const inputClasses =
  'h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

export function UserFormModal({ isOpen, onClose, user, onSuccess }: UserFormModalProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    email: '',
    displayName: '',
    role: 'analyst' as UserRole,
  });

  // Reset form when modal opens/closes or user changes
  React.useEffect(() => {
    if (isOpen) {
      if (user) {
        setFormData({
          email: '', // Can't edit email
          displayName: user.display_name,
          role: user.role,
        });
      } else {
        setFormData({
          email: '',
          displayName: '',
          role: 'analyst',
        });
      }
      setError(null);
    }
  }, [isOpen, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = user
        ? await updateUser(user.id, {
            displayName: formData.displayName,
            role: formData.role,
          })
        : await createUser(formData);

      if (result.success) {
        onSuccess?.();
        onClose();
      } else {
        setError(result.error);
      }
    });
  };

  const handleClose = () => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="w-full max-w-lg">
      <div className="border-border flex items-center justify-between border-b px-6 py-4">
        <h2 className="text-foreground text-xl font-semibold">
          {user ? 'Editar Usuário' : 'Novo Usuário'}
        </h2>
        <button
          onClick={handleClose}
          disabled={isPending}
          className="text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4 px-6 py-4">
          {error && (
            <div className="border-badge-critical-bg bg-badge-critical-bg/10 rounded-lg border p-3">
              <p className="text-badge-critical-text text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="displayName">
              Nome completo
              <span className="text-badge-critical-text ml-0.5">*</span>
            </Label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              placeholder="Ex: João Silva"
              required
              value={formData.displayName}
              onChange={(e) => setFormData((prev) => ({ ...prev, displayName: e.target.value }))}
              className={inputClasses}
              disabled={isPending}
            />
          </div>

          {!user && (
            <div className="space-y-1.5">
              <Label htmlFor="email">
                Email
                <span className="text-badge-critical-text ml-0.5">*</span>
              </Label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="usuario@oms.com"
                required
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                className={inputClasses}
                disabled={isPending}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="role">
              Cargo
              <span className="text-badge-critical-text ml-0.5">*</span>
            </Label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  role: e.target.value as UserRole,
                }))
              }
              className={cn(inputClasses, 'cursor-pointer')}
              required
              disabled={isPending}
            >
              <option value="analyst">Analista</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {!user && (
            <div className="border-border bg-muted/50 rounded-lg border p-3">
              <p className="text-muted-foreground text-sm">
                Uma senha temporária será gerada automaticamente. O usuário deverá alterá-la no
                primeiro acesso.
              </p>
            </div>
          )}
        </div>

        <div className="border-border flex justify-end gap-3 border-t px-6 py-4">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Salvando...' : user ? 'Salvar alterações' : 'Criar usuário'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
