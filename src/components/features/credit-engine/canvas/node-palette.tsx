'use client';

import * as React from 'react';
import { Database, Split, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tables } from '@/lib/supabase/database.types';

type Bureau = Tables<'bureaus'>;

interface NodePaletteProps {
  bureaus: Bureau[];
  onDragStart: (type: 'start' | 'bureau' | 'logic' | 'decision') => void;
}

const NODE_TYPES = [
  {
    type: 'start' as const,
    label: 'Início',
    icon: <Zap className="h-4 w-4" />,
    color: 'bg-badge-info-bg border-badge-info-solid-bg text-badge-info-solid-bg',
  },
  {
    type: 'bureau' as const,
    label: 'Consulta Bureau',
    icon: <Database className="h-4 w-4" />,
    color: 'bg-badge-magic-bg border-badge-magic-solid-bg text-badge-magic-solid-bg',
  },
  {
    type: 'logic' as const,
    label: 'Condição (If/Else)',
    icon: <Split className="h-4 w-4" />,
    color: 'bg-badge-caution-bg border-badge-caution-solid-bg text-badge-caution-solid-bg',
  },
  {
    type: 'decision' as const,
    label: 'Decisão Final',
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: 'bg-badge-success-bg border-badge-success-solid-bg text-badge-success-solid-bg',
  },
];

export function NodePalette({ bureaus, onDragStart }: NodePaletteProps) {
  const handleDragStart = (e: React.DragEvent, type: 'start' | 'bureau' | 'logic' | 'decision') => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.effectAllowed = 'copy';
    onDragStart(type);
  };

  return (
    <div className="space-y-6">
      {/* Node Types */}
      <div>
        <h3 className="text-foreground mb-3 text-sm font-semibold">Nós</h3>
        <div className="space-y-2">
          {NODE_TYPES.map((nodeType) => (
            <div
              key={nodeType.type}
              role="button"
              tabIndex={0}
              draggable
              onDragStart={(e) => handleDragStart(e, nodeType.type)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                }
              }}
              className={cn(
                'flex cursor-grab items-center gap-2 rounded-lg border-2 px-3 py-2 transition-all hover:shadow-md active:cursor-grabbing',
                nodeType.color
              )}
              data-testid={`palette-node-${nodeType.type}`}
              aria-label={`Arrastar nó ${nodeType.label}`}
            >
              {nodeType.icon}
              <span className="text-foreground text-sm font-medium">{nodeType.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bureaus */}
      <div>
        <h3 className="text-foreground mb-3 text-sm font-semibold">Bureaus Disponíveis</h3>
        <div className="space-y-2">
          {bureaus.map((bureau) => (
            <div key={bureau.id} className="border-border bg-card rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <Database className="text-badge-magic-solid-bg h-4 w-4" />
                <span className="text-foreground text-sm font-medium">{bureau.name}</span>
              </div>
              {bureau.description && (
                <p className="text-muted-foreground mt-1 text-xs">{bureau.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Help text */}
      <div className="border-border text-muted-foreground rounded-lg border border-dashed p-3 text-xs">
        <p className="font-medium">Dica:</p>
        <p className="mt-1">
          Arraste os nós para o canvas e conecte-os clicando nos pontos de conexão.
        </p>
      </div>
    </div>
  );
}

