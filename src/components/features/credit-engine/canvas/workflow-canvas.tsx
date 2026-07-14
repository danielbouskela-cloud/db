'use client';

import * as React from 'react';
import { WorkflowNodeComponent } from './workflow-node';
import { ConnectionLines } from './connection-lines';
import type { EditorNode, EditorConnection } from '../workflow-editor';
import type { Tables } from '@/lib/supabase/database.types';

type Bureau = Tables<'bureaus'>;

interface WorkflowCanvasProps {
  nodes: EditorNode[];
  connections: EditorConnection[];
  selectedNodeId: string | null;
  bureaus: Bureau[];
  onNodeSelect: (node: EditorNode | null) => void;
  onNodeMove: (nodeId: string, position: { x: number; y: number }) => void;
  onNodeDelete: (nodeId: string) => void;
  onNodeAdd: (type: EditorNode['type'], position: { x: number; y: number }) => void;
  onConnectionAdd: (
    sourceNodeId: string,
    targetNodeId: string,
    sourceHandle: 'true' | 'false' | null
  ) => void;
  onConnectionDelete: (connectionId: string) => void;
}

export function WorkflowCanvas({
  nodes,
  connections,
  selectedNodeId,
  bureaus,
  onNodeSelect,
  onNodeMove,
  onNodeDelete,
  onNodeAdd,
  onConnectionAdd,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onConnectionDelete,
}: WorkflowCanvasProps) {
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const [draggingNode, setDraggingNode] = React.useState<{
    id: string;
    startX: number;
    startY: number;
    nodeStartX: number;
    nodeStartY: number;
  } | null>(null);
  const [connectingFrom, setConnectingFrom] = React.useState<{
    nodeId: string;
    handle: 'true' | 'false' | null;
    x: number;
    y: number;
  } | null>(null);
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  // Handle drag over for dropping new nodes
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Handle drop for new nodes from palette
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const nodeType = e.dataTransfer.getData('nodeType') as EditorNode['type'];
    if (!nodeType || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const position = {
      x: e.clientX - rect.left - 90, // Center the node
      y: e.clientY - rect.top - 30,
    };

    onNodeAdd(nodeType, position);
  };

  // Handle node drag start
  const handleNodeDragStart = (
    nodeId: string,
    e: React.MouseEvent,
    nodePosition: { x: number; y: number }
  ) => {
    e.preventDefault();
    setDraggingNode({
      id: nodeId,
      startX: e.clientX,
      startY: e.clientY,
      nodeStartX: nodePosition.x,
      nodeStartY: nodePosition.y,
    });
  };

  // Handle mouse move for dragging
  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });

    if (draggingNode) {
      const dx = e.clientX - draggingNode.startX;
      const dy = e.clientY - draggingNode.startY;
      onNodeMove(draggingNode.id, {
        x: draggingNode.nodeStartX + dx,
        y: draggingNode.nodeStartY + dy,
      });
    }
  };

  // Handle mouse up to end dragging
  const handleMouseUp = () => {
    if (draggingNode) {
      setDraggingNode(null);
    }
    if (connectingFrom) {
      setConnectingFrom(null);
    }
  };

  // Handle connection start from output handle
  const handleConnectionStart = (
    nodeId: string,
    handle: 'true' | 'false' | null,
    handlePosition: { x: number; y: number }
  ) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setConnectingFrom({
      nodeId,
      handle,
      x: handlePosition.x - rect.left,
      y: handlePosition.y - rect.top,
    });
  };

  // Handle connection end on input handle
  const handleConnectionEnd = (targetNodeId: string) => {
    if (connectingFrom && connectingFrom.nodeId !== targetNodeId) {
      onConnectionAdd(connectingFrom.nodeId, targetNodeId, connectingFrom.handle);
    }
    setConnectingFrom(null);
  };

  // Handle click on canvas to deselect
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onNodeSelect(null);
    }
  };

  // Handle keyboard delete (Delete key only, not Backspace)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' && selectedNodeId) {
        const node = nodes.find((n) => n.id === selectedNodeId);
        if (node && node.type !== 'start') {
          onNodeDelete(selectedNodeId);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, nodes, onNodeDelete]);

  return (
    <div
      ref={canvasRef}
      role="application"
      aria-label="Canvas do workflow"
      tabIndex={0}
      className="bg-muted/30 relative h-full w-full overflow-auto"
      style={{
        backgroundImage: `radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onNodeSelect(null);
        }
      }}
      data-testid="workflow-canvas"
    >
      {/* Connection Lines */}
      <ConnectionLines
        connections={connections}
        nodes={nodes}
        connectingFrom={connectingFrom}
        mousePos={mousePos}
        canvasRef={canvasRef}
      />

      {/* Nodes */}
      {nodes.map((node) => (
        <WorkflowNodeComponent
          key={node.id}
          node={node}
          isSelected={node.id === selectedNodeId}
          bureau={bureaus.find((b) => b.id === node.config?.bureauId)}
          connections={connections}
          onClick={() => onNodeSelect(node)}
          onDragStart={(e) => handleNodeDragStart(node.id, e, node.position)}
          onConnectionStart={handleConnectionStart}
          onConnectionEnd={handleConnectionEnd}
        />
      ))}
    </div>
  );
}
