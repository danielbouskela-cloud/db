'use client';

import * as React from 'react';
import { MoreHorizontal, Pencil, UserX, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FeedbackState } from '@/components/ui/feedback-state';
import type { UserProfile } from '@/types/users';
import { USER_ROLE_LABELS, getInitials } from '@/types/users';
import { cn } from '@/lib/utils';

interface UsersListProps {
  users: UserProfile[];
  onEdit: (user: UserProfile) => void;
  onDeactivate: (user: UserProfile) => void;
  onReactivate: (user: UserProfile) => void;
  isLoading?: boolean;
}

function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <div
      className={cn(
        'bg-badge-info-bg text-badge-info-text flex size-8 items-center justify-center rounded-full text-xs font-semibold',
        className
      )}
    >
      {initials}
    </div>
  );
}

function UserRow({
  user,
  onEdit,
  onDeactivate,
  onReactivate,
}: {
  user: UserProfile;
  onEdit: (user: UserProfile) => void;
  onDeactivate: (user: UserProfile) => void;
  onReactivate: (user: UserProfile) => void;
}) {
  return (
    <tr className={cn('border-border border-b', !user.is_active && 'opacity-60')}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar initials={getInitials(user.display_name)} />
          <div>
            <p className="text-foreground font-medium">{user.display_name}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <Badge variant={user.role === 'admin' ? 'magic' : 'info'} strong={false}>
          {USER_ROLE_LABELS[user.role]}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <Badge variant={user.is_active ? 'success' : 'critical'} strong={false}>
          {user.is_active ? 'Ativo' : 'Inativo'}
        </Badge>
      </td>
      <td className="px-4 py-3 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              icon={<MoreHorizontal className="size-4" />}
              variant="tertiary"
              aria-label="Ações do usuário"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(user)}>
              <Pencil className="size-4" />
              Editar
            </DropdownMenuItem>
            {user.is_active ? (
              <DropdownMenuItem variant="destructive" onClick={() => onDeactivate(user)}>
                <UserX className="size-4" />
                Desativar
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => onReactivate(user)}>
                <UserCheck className="size-4" />
                Reativar
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  );
}

export function UsersList({
  users,
  onEdit,
  onDeactivate,
  onReactivate,
  isLoading,
}: UsersListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Carregando usuários...</div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <FeedbackState
        type="empty"
        title="Nenhum usuário encontrado"
        description="Crie um novo usuário para começar."
      />
    );
  }

  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <table className="w-full">
        <thead className="bg-muted/50 border-border border-b">
          <tr>
            <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
              Usuário
            </th>
            <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
              Cargo
            </th>
            <th className="text-muted-foreground px-4 py-3 text-left text-xs font-medium tracking-wider uppercase">
              Status
            </th>
            <th className="text-muted-foreground px-4 py-3 text-right text-xs font-medium tracking-wider uppercase">
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              onEdit={onEdit}
              onDeactivate={onDeactivate}
              onReactivate={onReactivate}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
