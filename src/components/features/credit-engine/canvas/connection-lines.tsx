'use client';

import * as React from 'react';
import type { EditorNode, EditorConnection } from '../workflow-editor';

interface ConnectionLinesProps {
  connections: EditorConnection[];
  nodes: EditorNode[];
  connectingFrom: {
    nodeId: string;
    handle: 'true' | 'false' | null;
    x: number;
    y: number;
  } | null;
  mousePos: { x: number; y: number };
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

// Calculate node height based on type and config
function getNodeHeight(node: EditorNode): number {
  let height = 52; // Base height (py-3 = 12px*2 + content)

  if (node.type === 'bureau' && node.config?.bureauId) {
    height += 20; // Bureau name text
  }

  if (node.type === 'decision' && node.config?.decisionType === 'approved') {
    if (node.config.limit || node.config.paymentTerm) {
      height += 40; // Config preview
    }
  }

  return height;
}

export function ConnectionLines({
  connections,
  nodes,
  connectingFrom,
  mousePos,
  canvasRef,
}: ConnectionLinesProps) {
  const [tempLineEnd, setTempLineEnd] = React.useState({ x: 0, y: 0 });

  // Update temp line end position
  React.useEffect(() => {
    if (connectingFrom && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setTempLineEnd({
        x: mousePos.x - rect.left,
        y: mousePos.y - rect.top,
      });
    }
  }, [connectingFrom, mousePos, canvasRef]);

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node?.position || { x: 0, y: 0 };
  };

  const getOutputPosition = (
    nodeId: string,
    handle: 'true' | 'false' | null
  ): { x: number; y: number } => {
    const pos = getNodePosition(nodeId);
    const node = nodes.find((n) => n.id === nodeId);

    if (!node) return { x: pos.x + 180, y: pos.y + 30 };

    const nodeHeight = getNodeHeight(node);

    // Output is on the right side
    const x = pos.x + 180; // Node width
    let y = pos.y + nodeHeight / 2; // Center vertically

    if (node.type === 'logic' && handle) {
      // Logic nodes have true/false handles at 1/4 and 3/4 height
      y = handle === 'true' ? pos.y + nodeHeight * 0.25 : pos.y + nodeHeight * 0.75;
    }

    return { x, y };
  };

  const getInputPosition = (nodeId: string): { x: number; y: number } => {
    const pos = getNodePosition(nodeId);
    const node = nodes.find((n) => n.id === nodeId);

    if (!node) return { x: pos.x, y: pos.y + 30 };

    const nodeHeight = getNodeHeight(node);
    // Input is on the left side, centered vertically
    return { x: pos.x, y: pos.y + nodeHeight / 2 };
  };

  const createPath = (start: { x: number; y: number }, end: { x: number; y: number }) => {
    const dx = end.x - start.x;
    const controlOffset = Math.max(Math.abs(dx) * 0.5, 50);
    return `M ${start.x} ${start.y} C ${start.x + controlOffset} ${start.y}, ${end.x - controlOffset} ${end.y}, ${end.x} ${end.y}`;
  };

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <defs>
        {/* Default arrow - sleek filled design */}
        <marker
          id="arrowhead"
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 0 2 L 10 6 L 0 10 L 3 6 Z" fill="#1a1a1a" />
        </marker>

        {/* Green arrow for true branch */}
        <marker
          id="arrowhead-green"
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 0 2 L 10 6 L 0 10 L 3 6 Z" fill="#3a9029" />
        </marker>

        {/* Red arrow for false branch */}
        <marker
          id="arrowhead-red"
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 0 2 L 10 6 L 0 10 L 3 6 Z" fill="#dc2626" />
        </marker>

        {/* Dragging preview arrow - muted */}
        <marker
          id="arrowhead-preview"
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M 0 2 L 10 6 L 0 10 L 3 6 Z" fill="#64748b" opacity="0.8" />
        </marker>
      </defs>

      {/* Existing connections */}
      {connections.map((conn) => {
        const start = getOutputPosition(conn.sourceNodeId, conn.sourceHandle);
        const end = getInputPosition(conn.targetNodeId);

        // Use hex colors directly - SVG strokes don't properly resolve CSS variables
        let strokeColor = '#1a1a1a';
        let markerId = 'url(#arrowhead)';

        if (conn.sourceHandle === 'true') {
          strokeColor = '#3a9029'; // badge-success-solid-bg
          markerId = 'url(#arrowhead-green)';
        } else if (conn.sourceHandle === 'false') {
          strokeColor = '#dc2626'; // badge-critical-solid-bg
          markerId = 'url(#arrowhead-red)';
        }

        return (
          <path
            key={conn.id}
            d={createPath(start, end)}
            stroke={strokeColor}
            strokeWidth="2"
            fill="none"
            markerEnd={markerId}
            data-testid={`connection-${conn.id}`}
          />
        );
      })}

      {/* Temporary line while creating connection - with arrow preview */}
      {connectingFrom && (
        <path
          d={createPath({ x: connectingFrom.x, y: connectingFrom.y }, tempLineEnd)}
          stroke="#64748b"
          strokeWidth="2"
          strokeDasharray="6,4"
          fill="none"
          markerEnd="url(#arrowhead-preview)"
          opacity="0.8"
        />
      )}
    </svg>
  );
}
