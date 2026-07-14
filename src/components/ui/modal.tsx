'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'destructive' | 'positive' | 'negative';
    loading?: boolean;
    disabled?: boolean;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    variant?: 'outline' | 'ghost' | 'secondary';
    disabled?: boolean;
  };
  showCloseButton?: boolean;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  primaryAction,
  secondaryAction,
  showCloseButton = true,
  className,
}: ModalProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!mounted) return null;
  if (!isOpen) return null;

  const content = (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        className={cn(
          'bg-background text-foreground ring-border relative z-50 flex w-full flex-col overflow-hidden shadow-lg ring-1',
          'rounded-t-[12px] md:w-[467px] md:rounded-[12px]', // Mobile: rounded-top only, full width. Desktop: rounded-all, fixed width
          'max-h-[90vh] md:max-h-[85vh]', // Prevent overflow on small screens
          'animate-in fade-in slide-in-from-bottom-10 md:slide-in-from-bottom-0 md:zoom-in-95 duration-200',
          className
        )}
        role="dialog"
        aria-modal="true"
      >
        {/* Mobile Gesture Handle */}
        <div className="flex w-full justify-center pt-3 pb-2 md:hidden">
          <div className="bg-muted h-1 w-14 rounded-full" />
        </div>

        {/* Close Button (Desktop) */}
        {showCloseButton && (
          <button
            onClick={onClose}
            className="text-muted-foreground hover:bg-muted absolute top-2 right-2 hidden items-center justify-center rounded-full p-2 md:flex"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        {/* Header */}
        {(title || description) && (
          <div className="flex flex-col gap-2 px-6 pt-4 pb-3 md:pr-14">
            {title && (
              <h2 className="text-foreground text-xl leading-7 font-semibold tracking-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-muted-foreground text-sm leading-4">{description}</p>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>

        {/* Actions */}
        {(primaryAction || secondaryAction) && (
          <div className="flex flex-col-reverse gap-3 px-6 py-5 md:flex-row md:justify-end md:pt-3 md:pb-6">
            {secondaryAction && (
              <Button
                variant={secondaryAction.variant || 'outline'}
                onClick={secondaryAction.onClick}
                disabled={secondaryAction.disabled}
                className="w-full md:w-auto"
              >
                {secondaryAction.label}
              </Button>
            )}
            {primaryAction && (
              <Button
                variant={primaryAction.variant || 'default'}
                onClick={primaryAction.onClick}
                disabled={primaryAction.disabled || primaryAction.loading}
                className="w-full md:w-auto"
              >
                {primaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
