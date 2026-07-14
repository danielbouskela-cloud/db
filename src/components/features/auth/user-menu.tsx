'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { signOut } from '@/actions/auth';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/users';
import { USER_ROLE_LABELS, getInitials } from '@/types/users';

interface UserMenuProps {
  user: {
    displayName: string | null;
    email: string;
    role: UserRole;
  };
}

function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <div
      className={cn(
        'bg-badge-info-bg text-badge-info-text flex size-8 cursor-pointer items-center justify-center rounded-full text-xs font-semibold',
        className
      )}
    >
      {initials}
    </div>
  );
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      await signOut();
      router.push('/login');
      router.refresh();
    });
  };

  const displayName = user.displayName || user.email;
  const initials = getInitials(displayName);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="hover:bg-muted flex items-center gap-3 rounded-lg p-2 transition-colors"
          aria-label="Menu do usuário"
        >
          <Avatar initials={initials} />
          <div className="hidden text-left md:block">
            <p className="text-foreground max-w-32 truncate text-sm font-medium">{displayName}</p>
            <p className="text-muted-foreground text-xs">{user.email}</p>
          </div>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{displayName}</p>
            <p className="text-muted-foreground text-xs">{user.email}</p>
            <Badge
              variant={user.role === 'admin' ? 'magic' : 'info'}
              strong={false}
              className="mt-1 w-fit"
            >
              {USER_ROLE_LABELS[user.role]}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>
          <User className="size-4" />
          Meu perfil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut} disabled={isPending}>
          <LogOut className="size-4" />
          {isPending ? 'Saindo...' : 'Sair'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
