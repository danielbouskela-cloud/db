'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FullModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function FullModal({ isOpen, onClose, title, children, footer, className }: FullModalProps) {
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

  if (!mounted || !isOpen) return null;

  const content = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        className={cn(
          'bg-background text-foreground ring-border relative z-50 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl shadow-lg ring-1',
          'animate-in fade-in zoom-in-95 duration-200',
          'md:max-w-4xl lg:max-w-5xl xl:max-w-6xl',
          className
        )}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        {title && (
          <div className="border-border flex shrink-0 items-center justify-between border-b px-6 py-4">
            <div className="flex-1">{title}</div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:bg-muted hover:text-foreground -mr-2 flex h-8 w-8 items-center justify-center rounded-full transition-colors"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Content - scrollable */}
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* Footer */}
        {footer && <div className="border-border shrink-0 border-t px-6 py-4">{footer}</div>}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
