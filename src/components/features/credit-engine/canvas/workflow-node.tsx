'use client';

import * as React from 'react';
import {
  Zap,
  Database,
  Split,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  GripVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EditorNode, EditorConnection } from '../workflow-editor';
import type { Tables } from '@/lib/supabase/database.types';

type Bureau = Tables<'bureaus'>;

interface WorkflowNodeComponentProps {
  node: EditorNode;
  isSelected: boolean;
  bureau?: Bureau;
  connections: EditorConnection[];
  onClick: () => void;
  onDragStart: (e: React.MouseEvent) => void;
  onConnectionStart: (
    nodeId: string,
    handle: 'true' | 'false' | null,
    handlePosition: { x: number; y: number }
  ) => void;
  onConnectionEnd: (targetNodeId: string) => void;
}

export function WorkflowNodeComponent({
  node,
  isSelected,
  bureau,
  connections,
  onClick,
  onDragStart,
  onConnectionStart,
  onConnectionEnd,
}: WorkflowNodeComponentProps) {
  const nodeRef = React.useRef<HTMLDivElement>(null);

  // Check if handles are connected
  const hasInputConnection = connections.some((c) => c.targetNodeId === node.id);
  const hasOutputConnection = connections.some(
    (c) => c.sourceNodeId === node.id && !c.sourceHandle
  );
  const hasTrueOutputConnection = connections.some(
    (c) => c.sourceNodeId === node.id && c.sourceHandle === 'true'
  );
  const hasFalseOutputConnection = connections.some(
    (c) => c.sourceNodeId === node.id && c.sourceHandle === 'false'
  );

  const getNodeStyles = () => {
    switch (node.type) {
      case 'start':
        return 'bg-badge-info-bg border-badge-info-solid-bg';
      case 'bureau':
        return 'bg-badge-magic-bg border-badge-magic-solid-bg';
      case 'logic':
        return 'bg-badge-caution-bg border-badge-caution-solid-bg';
      case 'decision': {
        const decisionType = node.config?.decisionType as string;
        if (decisionType === 'approved') return 'bg-badge-success-bg border-badge-success-solid-bg';
        if (decisionType === 'denied') return 'bg-badge-critical-bg border-badge-critical-solid-bg';
        return 'bg-badge-warning-bg border-badge-warning-solid-bg';
      }
      default:
        return 'bg-card border-border';
    }
  };

  const getNodeIcon = () => {
    switch (node.type) {
      case 'start':
        return <Zap className="text-badge-info-solid-bg h-4 w-4" />;
      case 'bureau':
        return <Database className="text-badge-magic-solid-bg h-4 w-4" />;
      case 'logic':
        return <Split className="text-badge-caution-solid-bg h-4 w-4" />;
      case 'decision': {
        const decisionType = node.config?.decisionType as string;
        if (decisionType === 'approved')
          return <CheckCircle2 className="text-badge-success-solid-bg h-4 w-4" />;
        if (decisionType === 'denied')
          return <XCircle className="text-badge-critical-solid-bg h-4 w-4" />;
        return <ShieldCheck className="text-badge-warning-solid-bg h-4 w-4" />;
      }
      default:
        return null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  const handleOutputHandleMouseDown = (e: React.MouseEvent, handle: 'true' | 'false' | null) => {
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    onConnectionStart(node.id, handle, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const handleInputHandleMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    onConnectionEnd(node.id);
  };

  return (
    <div
      ref={nodeRef}
      role="button"
      tabIndex={0}
      className={cn(
        'absolute cursor-pointer rounded-lg border-2 px-4 py-3 shadow-sm transition-all select-none',
        getNodeStyles(),
        isSelected && 'ring-btn-primary-bg ring-2 ring-offset-2'
      )}
      style={{
        left: node.position.x,
        top: node.position.y,
        minWidth: 180,
      }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      onMouseDown={onDragStart}
      data-testid={`workflow-node-${node.id}`}
    >
      <div className="flex items-center gap-2">
        <GripVertical className="text-muted-foreground h-4 w-4 cursor-move" />
        {getNodeIcon()}
        <span className="text-foreground text-sm font-medium">{node.label}</span>
      </div>

      {/* Bureau name */}
      {node.type === 'bureau' && bureau && (
        <div className="text-muted-foreground mt-1 text-xs">{bureau.name}</div>
      )}

      {/* Decision config preview */}
      {node.type === 'decision' && node.config?.decisionType === 'approved' && (
        <div className="text-muted-foreground mt-2 space-y-1 text-xs">
          {typeof node.config.limit === 'number' && node.config.limit > 0 && (
            <div>Limite: R$ {node.config.limit.toLocaleString('pt-BR')}</div>
          )}
          {typeof node.config.paymentTerm === 'number' && (
            <div>Prazo: {node.config.paymentTerm} dias</div>
          )}
        </div>
      )}

      {/* Output handle (right side) - hidden if already connected */}
      {node.type !== 'decision' && node.type !== 'logic' && !hasOutputConnection && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Conectar saída"
          className="border-border bg-card hover:border-btn-primary-bg hover:bg-btn-primary-bg/20 absolute top-1/2 -right-2 h-4 w-4 -translate-y-1/2 cursor-crosshair rounded-full border-2"
          onMouseDown={(e) => handleOutputHandleMouseDown(e, null)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleOutputHandleMouseDown(e as unknown as React.MouseEvent, null); }}
          data-testid={`node-output-${node.id}`}
        />
      )}

      {/* Logic node: true/false handles - hidden if already connected */}
      {node.type === 'logic' && (
        <>
          {!hasTrueOutputConnection && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Conectar saída verdadeira"
              className="border-badge-success-solid-bg bg-badge-success-bg hover:bg-badge-success-solid-bg absolute top-1/4 -right-2 h-3 w-3 -translate-y-1/2 cursor-crosshair rounded-full border-2"
              onMouseDown={(e) => handleOutputHandleMouseDown(e, 'true')}
              onKeyDown={(e) => { if (e.key === 'Enter') handleOutputHandleMouseDown(e as unknown as React.MouseEvent, 'true'); }}
              data-testid={`node-output-true-${node.id}`}
              title="Verdadeiro"
            />
          )}
          {!hasFalseOutputConnection && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Conectar saída falsa"
              className="border-badge-critical-solid-bg bg-badge-critical-bg hover:bg-badge-critical-solid-bg absolute top-3/4 -right-2 h-3 w-3 -translate-y-1/2 cursor-crosshair rounded-full border-2"
              onMouseDown={(e) => handleOutputHandleMouseDown(e, 'false')}
              onKeyDown={(e) => { if (e.key === 'Enter') handleOutputHandleMouseDown(e as unknown as React.MouseEvent, 'false'); }}
              data-testid={`node-output-false-${node.id}`}
              title="Falso"
            />
          )}
        </>
      )}

      {/* Input handle (left side) - hidden if already connected */}
      {node.type !== 'start' && !hasInputConnection && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Conectar entrada"
          className="border-border bg-card hover:border-btn-primary-bg hover:bg-btn-primary-bg/20 absolute top-1/2 -left-2 h-4 w-4 -translate-y-1/2 cursor-crosshair rounded-full border-2"
          onMouseUp={handleInputHandleMouseUp}
          onKeyDown={(e) => { if (e.key === 'Enter') handleInputHandleMouseUp(e as unknown as React.MouseEvent); }}
          data-testid={`node-input-${node.id}`}
        />
      )}
    </div>
  );
}
