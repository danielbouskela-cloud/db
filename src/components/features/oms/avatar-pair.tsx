'use client';

import { cn } from '@/lib/utils';

interface AvatarPairProps {
  first: { initials: string; name: string };
  second: { initials: string; name: string };
  className?: string;
}

export function AvatarPair({ first, second, className }: AvatarPairProps) {
  return (
    <div className={cn('flex items-center -space-x-2', className)}>
      <div
        className="bg-badge-info-bg text-badge-info-text ring-background flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ring-2"
        title={first.name}
      >
        {first.initials}
      </div>
      <div
        className="bg-badge-caution-bg text-badge-caution-text ring-background flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ring-2"
        title={second.name}
      >
        {second.initials}
      </div>
    </div>
  );
}

interface SingleAvatarProps {
  initials: string;
  name: string;
  variant?: 'default' | 'info' | 'caution' | 'success' | 'warning' | 'critical';
  className?: string;
}

const variantClasses = {
  default: 'bg-btn-primary-bg text-btn-primary-text',
  info: 'bg-badge-info-bg text-badge-info-text',
  caution: 'bg-badge-caution-bg text-badge-caution-text',
  success: 'bg-badge-success-bg text-badge-success-text',
  warning: 'bg-badge-warning-bg text-badge-warning-text',
  critical: 'bg-badge-critical-bg text-badge-critical-text',
};

export function Avatar({ initials, name, variant = 'default', className }: SingleAvatarProps) {
  return (
    <div
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
      title={name}
    >
      {initials}
    </div>
  );
}
