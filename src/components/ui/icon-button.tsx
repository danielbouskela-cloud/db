import * as React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface IconButtonProps extends Omit<ButtonProps, 'variant' | 'size'> {
  variant?: 'primary' | 'secondary' | 'tertiary';
  shape?: 'round' | 'square';
  icon?: React.ReactNode;
  'aria-label': string; // Required for accessibility
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = 'primary', shape = 'round', icon, children, ...props }, ref) => {
    // Map variants to Button variants
    const buttonVariant =
      variant === 'primary' ? 'default' : variant === 'secondary' ? 'outline' : 'ghost';

    return (
      <Button
        ref={ref}
        variant={buttonVariant}
        size="icon"
        className={cn(
          // Override base Button rounded-[8px]
          shape === 'round' ? 'rounded-full' : 'rounded-xl', // rounded-xl is 12px
          '[&_svg]:size-6', // Override default button icon size to match Figma (24px)
          className
        )}
        {...props}
      >
        {icon || children}
      </Button>
    );
  }
);
IconButton.displayName = 'IconButton';

export { IconButton };
