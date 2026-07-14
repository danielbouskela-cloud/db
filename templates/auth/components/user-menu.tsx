'use client';

/**
 * User Menu Component
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/components/features/auth/user-menu.tsx
 * 2. Make sure you have the auth actions copied to src/actions/auth.ts
 * 3. Customize with your dropdown component and styling
 *
 * This component shows a user avatar with dropdown menu.
 */

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { signOut } from '../actions/auth';
import { Button } from '@/components/ui/button';

// ============================================
// TYPES
// ============================================

interface UserMenuProps {
  user: {
    email: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

// ============================================
// COMPONENT
// ============================================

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

  const initials = user.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user.email.slice(0, 2).toUpperCase();

  return (
    <div className="flex items-center gap-3">
      {/* User Info */}
      <div className="hidden sm:block text-right">
        <p className="text-sm font-medium">{user.displayName || 'User'}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>

      {/* Avatar */}
      {user.avatarUrl ? (
        <Image
          src={user.avatarUrl}
          alt={user.displayName || 'User avatar'}
          width={36}
          height={36}
          className="rounded-full object-cover"
        />
      ) : (
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
          {initials}
        </div>
      )}

      {/* Sign Out Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleSignOut}
        disabled={isPending}
      >
        {isPending ? 'Signing out...' : 'Sign out'}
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
    avatarUrl: string | null;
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
        alt={user.displayName || 'User avatar'}
        width={sizePx[size]}
        height={sizePx[size]}
        className={`rounded-full object-cover ${sizeClasses[size]}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-primary text-primary-foreground font-medium ${sizeClasses[size]}`}
    >
      {initials}
    </div>
  );
}

