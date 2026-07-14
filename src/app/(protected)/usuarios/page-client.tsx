'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { Plus, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UsersList, UserFormModal } from '@/components/features/users';
import { deactivateUser, reactivateUser } from '@/actions/users';
import type { UserProfile } from '@/types/users';

interface UsersPageClientProps {
  initialUsers: UserProfile[];
}

export function UsersPageClient({ initialUsers }: UsersPageClientProps) {
  const [users, setUsers] = React.useState(initialUsers);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<UserProfile | undefined>();
  const [isPending, startTransition] = useTransition();

  const handleEdit = (user: UserProfile) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingUser(undefined);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingUser(undefined);
  };

  const handleFormSuccess = () => {
    // Refresh the page to get updated data
    window.location.reload();
  };

  const handleDeactivate = (user: UserProfile) => {
    if (!confirm(`Deseja desativar o usuário "${user.display_name}"?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deactivateUser(user.id);
      if (result.success) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_active: false } : u)));
      } else {
        alert(result.error);
      }
    });
  };

  const handleReactivate = (user: UserProfile) => {
    startTransition(async () => {
      const result = await reactivateUser(user.id);
      if (result.success) {
        setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_active: true } : u)));
      } else {
        alert(result.error);
      }
    });
  };

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <header className="border-border bg-card flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="bg-badge-magic-bg flex size-10 items-center justify-center rounded-lg">
            <UserCog className="text-badge-magic-text size-5" />
          </div>
          <div>
            <h1 className="text-foreground text-xl font-semibold">Usuários</h1>
            <p className="text-muted-foreground text-sm">Gerencie os operadores do sistema</p>
          </div>
        </div>

        <Button onClick={handleCreate}>
          <Plus className="size-4" />
          Novo usuário
        </Button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-6">
        <UsersList
          users={users}
          onEdit={handleEdit}
          onDeactivate={handleDeactivate}
          onReactivate={handleReactivate}
          isLoading={isPending}
        />
      </main>

      {/* Form Modal */}
      <UserFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        user={editingUser}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
