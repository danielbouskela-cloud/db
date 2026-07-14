import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[8px] font-medium leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-btn-primary-bg text-btn-primary-text hover:bg-btn-primary-hover shadow-sm',
        destructive:
          'bg-btn-destructive-bg text-btn-destructive-text shadow-sm hover:bg-btn-destructive-hover',
        outline:
          'border border-btn-secondary-border bg-btn-secondary-bg shadow-sm hover:bg-btn-secondary-hover text-btn-secondary-text',
        secondary:
          'bg-btn-tertiary-hover text-btn-tertiary-text shadow-sm hover:bg-btn-tertiary-hover/80',
        ghost: 'hover:bg-btn-tertiary-hover text-btn-tertiary-text',
        link: 'text-btn-tertiary-text underline-offset-4 hover:underline',
        // Specific semantic variants from Figma
        positive: 'bg-btn-positive-bg text-btn-positive-text shadow-sm hover:bg-btn-positive-hover',
        negative:
          'bg-badge-critical-solid-bg text-badge-critical-solid-text shadow-sm hover:bg-badge-critical-solid-bg/90',
      },
      size: {
        default: 'h-[40px] px-[12px] py-[8px] text-[16px]',
        sm: 'h-[32px] px-[12px] text-[14px]',
        lg: 'h-[48px] px-[24px] text-[18px]',
        icon: 'h-[40px] w-[40px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
