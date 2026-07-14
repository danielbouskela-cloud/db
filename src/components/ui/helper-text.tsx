import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const helperTextVariants = cva('font-normal', {
  variants: {
    size: {
      default: 'text-sm leading-5',
      lg: 'text-[17px] leading-[22px]',
    },
    variant: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
    },
  },
  defaultVariants: {
    size: 'default',
    variant: 'default',
  },
});

export interface HelperTextProps
  extends React.HTMLAttributes<HTMLParagraphElement>, VariantProps<typeof helperTextVariants> {}

const HelperText = React.forwardRef<HTMLParagraphElement, HelperTextProps>(
  ({ className, size, variant, ...props }, ref) => {
    return (
      <p ref={ref} className={cn(helperTextVariants({ size, variant }), className)} {...props} />
    );
  }
);
HelperText.displayName = 'HelperText';

export { HelperText, helperTextVariants };
