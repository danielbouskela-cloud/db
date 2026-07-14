import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Info, CheckCircle, TriangleAlert, OctagonAlert } from 'lucide-react';

import { cn } from '@/lib/utils';

const bannerVariants = cva(
  'relative w-full rounded-lg border border-border bg-background overflow-hidden',
  {
    variants: {
      variant: {
        info: '',
        success: '',
        warning: '',
        critical: '',
        'critical-dark':
          'border-[#f77583] bg-[#050505] text-gray-300 shadow-[0_0_30px_-10px_#f77583/30]',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

const bannerTitleVariants = cva('flex items-center gap-2 px-3 py-2.5', {
  variants: {
    variant: {
      info: 'bg-badge-info-solid-bg text-badge-info-solid-text',
      success: 'bg-badge-success-solid-bg text-badge-success-solid-text',
      warning: 'bg-badge-caution-solid-bg text-badge-caution-solid-text',
      critical: 'bg-badge-critical-solid-bg text-badge-critical-solid-text',
      'critical-dark': 'bg-[#17274f] text-[#f77583] border-b border-[#f77583]/20',
    },
  },
  defaultVariants: {
    variant: 'info',
  },
});

interface BannerProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof bannerVariants> {
  title?: string;
}

const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  ({ className, variant, title, children, ...props }, ref) => {
    const Icon = {
      info: Info,
      success: CheckCircle,
      warning: TriangleAlert,
      critical: OctagonAlert,
      'critical-dark': OctagonAlert,
    }[variant || 'info'];

    return (
      <div ref={ref} role="alert" className={cn(bannerVariants({ variant }), className)} {...props}>
        {title && (
          <div className={cn(bannerTitleVariants({ variant }))}>
            <Icon className="h-4 w-4 shrink-0" />
            <h5 className="text-base leading-6 font-semibold">{title}</h5>
          </div>
        )}
        {children && <div className="px-3 py-2 text-sm leading-6">{children}</div>}
      </div>
    );
  }
);
Banner.displayName = 'Banner';

export { Banner, bannerVariants };
