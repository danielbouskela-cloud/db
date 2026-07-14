import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-0.5 rounded-[6px] px-[8px] py-[2px] text-sm font-semibold leading-5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: '',
        outline: 'border border-border bg-background text-foreground',
        disabled: 'bg-badge-disabled-bg text-badge-disabled-text cursor-not-allowed opacity-60',
        success: '',
        info: '',
        critical: '',
        caution: '',
        warning: '',
        magic: '',
      },
      strong: {
        true: 'border-transparent',
        false: 'border-transparent',
      },
    },
    compoundVariants: [
      // Default
      {
        variant: 'default',
        strong: true,
        className: 'bg-foreground text-background',
      },
      {
        variant: 'default',
        strong: false,
        className: 'bg-secondary text-secondary-foreground',
      },
      // Success
      {
        variant: 'success',
        strong: true,
        className: 'bg-badge-success-solid-bg text-badge-success-solid-text',
      },
      {
        variant: 'success',
        strong: false,
        className: 'bg-badge-success-bg text-badge-success-text',
      },
      // Info
      {
        variant: 'info',
        strong: true,
        className: 'bg-badge-info-solid-bg text-badge-info-solid-text',
      },
      {
        variant: 'info',
        strong: false,
        className: 'bg-badge-info-bg text-badge-info-text',
      },
      // Critical
      {
        variant: 'critical',
        strong: true,
        className: 'bg-badge-critical-solid-bg text-badge-critical-solid-text',
      },
      {
        variant: 'critical',
        strong: false,
        className: 'bg-badge-critical-bg text-badge-critical-text',
      },
      // Caution
      {
        variant: 'caution',
        strong: true,
        className: 'bg-badge-caution-solid-bg text-badge-caution-solid-text',
      },
      {
        variant: 'caution',
        strong: false,
        className: 'bg-badge-caution-bg text-badge-caution-text',
      },
      // Warning
      {
        variant: 'warning',
        strong: true,
        className: 'bg-badge-warning-solid-bg text-badge-warning-solid-text',
      },
      {
        variant: 'warning',
        strong: false,
        className: 'bg-badge-warning-bg text-badge-warning-text',
      },
      // Magic
      {
        variant: 'magic',
        strong: true,
        className: 'bg-badge-magic-solid-bg text-badge-magic-solid-text',
      },
      {
        variant: 'magic',
        strong: false,
        className: 'bg-badge-magic-bg text-badge-magic-text',
      },
    ],
    defaultVariants: {
      variant: 'default',
      strong: true,
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
  strong?: boolean;
}

function Badge({ className, variant, strong = true, icon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, strong }), className)} {...props}>
      {icon && <span className="inline-flex">{icon}</span>}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
