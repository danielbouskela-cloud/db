'use client';

/**
 * User Menu Component
 *
 * Shows user info and logout button.
 * Uses Cayena auth for logout.
 */

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { logout, getCurrentUser, type AuthUser } from '@/lib/auth/cayena-auth';
import { Button } from '@/components/ui/button';

// ============================================
// TYPES
// ============================================

interface UserMenuProps {
  user?: {
    email: string;
    displayName: string | null;
    avatarUrl?: string | null;
  };
}

// ============================================
// COMPONENT
// ============================================

export function UserMenu({ user: propUser }: UserMenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [storedUser, setStoredUser] = useState<AuthUser | null>(null);
  const [isClient, setIsClient] = useState(false);

  // Only read from storage on client to avoid hydration mismatch
  useEffect(() => {
    // Use a microtask to avoid cascading renders
    queueMicrotask(() => {
      setIsClient(true);
      if (!propUser) {
        setStoredUser(getCurrentUser());
      }
    });
  }, [propUser]);

  const user = propUser || storedUser;

  const handleLogout = () => {
    startTransition(() => {
      logout();
      router.push('/login');
      router.refresh();
    });
  };

  // Don't render until client-side hydration is complete (if no propUser)
  if (!propUser && !isClient) {
    return (
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" disabled>
          Sair
        </Button>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const initials = user.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user.email.slice(0, 2).toUpperCase();

  const avatarUrl = 'avatarUrl' in user && typeof user.avatarUrl === 'string' ? user.avatarUrl : null;

  return (
    <div className="flex items-center gap-3">
      {/* User Info */}
      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium">{user.displayName || 'Usuário'}</p>
        <p className="text-muted-foreground text-xs">{user.email}</p>
      </div>

      {/* Avatar */}
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={user.displayName || 'Avatar do usuário'}
          width={36}
          height={36}
          className="rounded-full object-cover"
        />
      ) : (
        <div className="bg-primary text-primary-foreground flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium">
          {initials}
        </div>
      )}

      {/* Sign Out Button */}
      <Button variant="outline" size="sm" onClick={handleLogout} disabled={isPending}>
        {isPending ? 'Saindo...' : 'Sair'}
      </Button>
    </div>
  );
}

// ============================================
// SIMPLE AVATAR COMPONENT
// ============================================

interface UserAvatarProps {
  user: {
    displayName: string | null;
    avatarUrl?: string | null;
    email: string;
  };
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  const sizeClasses = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  const initials = user.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user.email.slice(0, 2).toUpperCase();

  const sizePx = { sm: 28, md: 36, lg: 48 };

  if (user.avatarUrl) {
    return (
      <Image
        src={user.avatarUrl}
        alt={user.displayName || 'Avatar do usuário'}
        width={sizePx[size]}
        height={sizePx[size]}
        className={`rounded-full object-cover ${sizeClasses[size]}`}
      />
    );
  }

  return (
    <div
      className={`bg-primary text-primary-foreground flex items-center justify-center rounded-full font-medium ${sizeClasses[size]}`}
    >
      {initials}
    </div>
  );
}
