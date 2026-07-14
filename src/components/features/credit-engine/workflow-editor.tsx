'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Play, Code, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { WorkflowCanvas } from './canvas/workflow-canvas';
import { NodePalette } from './canvas/node-palette';
import { NodeConfigPanel } from './canvas/node-config-panel';
import { TestWorkflowModal } from './test-workflow-modal';
import { ApiDocumentationModal } from './api-documentation-modal';
import { ExecutionHistoryModal } from './execution-history-modal';
import { saveWorkflowNodes } from '@/actions/workflow-nodes';
import { getExecutionCount } from '@/actions/workflow-executions';
import type { Tables } from '@/lib/supabase/database.types';

type Workflow = Tables<'workflows'>;
type WorkflowNode = Tables<'workflow_nodes'>;
type WorkflowConnection = Tables<'workflow_connections'>;
type Bureau = Tables<'bureaus'>;

// Internal node type with position as numbers
export interface EditorNode {
  id: string;
  type: 'start' | 'bureau' | 'logic' | 'decision';
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
  isNew?: boolean;
}

export interface EditorConnection {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceHandle: 'true' | 'false' | null;
  isNew?: boolean;
}

interface WorkflowEditorProps {
  workflow: Workflow;
  initialNodes: WorkflowNode[];
  initialConnections: WorkflowConnection[];
  bureaus: Bureau[];
}

// Convert DB node to editor node
function toEditorNode(node: WorkflowNode): EditorNode {
  return {
    id: node.id,
    type: node.type as EditorNode['type'],
    label: node.label,
    position: { x: node.position_x, y: node.position_y },
    config: (node.config as Record<string, unknown>) || {},
  };
}

// Convert DB connection to editor connection
function toEditorConnection(conn: WorkflowConnection): EditorConnection {
  return {
    id: conn.id,
    sourceNodeId: conn.source_node_id,
    targetNodeId: conn.target_node_id,
    sourceHandle: conn.source_handle as EditorConnection['sourceHandle'],
  };
}

export function WorkflowEditor({
  workflow,
  initialNodes,
  initialConnections,
  bureaus,
}: WorkflowEditorProps) {
  const router = useRouter();
  const [nodes, setNodes] = React.useState<EditorNode[]>(initialNodes.map(toEditorNode));
  const [connections, setConnections] = React.useState<EditorConnection[]>(
    initialConnections.map(toEditorConnection)
  );
  const [selectedNode, setSelectedNode] = React.useState<EditorNode | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [hasChanges, setHasChanges] = React.useState(false);
  const [deletedNodeIds, setDeletedNodeIds] = React.useState<string[]>([]);
  const [deletedConnectionIds, setDeletedConnectionIds] = React.useState<string[]>([]);
  const [isTestModalOpen, setIsTestModalOpen] = React.useState(false);
  const [isApiModalOpen, setIsApiModalOpen] = React.useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = React.useState(false);
  const [executionCount, setExecutionCount] = React.useState<number>(0);

  // Track changes
  React.useEffect(() => {
    setHasChanges(true);
  }, [nodes, connections]);

  // Fetch execution count for badge
  React.useEffect(() => {
    async function fetchCount() {
      const result = await getExecutionCount(workflow.id);
      if (result.success) {
        setExecutionCount(result.data);
      }
    }
    fetchCount();
  }, [workflow.id]);

  const handleBack = () => {
    if (hasChanges) {
      // TODO: Show confirmation dialog
    }
    router.push('/');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await saveWorkflowNodes({
        workflowId: workflow.id,
        nodes: nodes.map((n) => ({
          id: n.isNew ? undefined : n.id,
          tempId: n.isNew ? n.id : undefined,
          type: n.type,
          label: n.label,
          positionX: n.position.x,
          positionY: n.position.y,
          config: n.config,
        })),
        connections: connections.map((c) => ({
          id: c.isNew ? undefined : c.id,
          sourceNodeId: c.sourceNodeId,
          targetNodeId: c.targetNodeId,
          sourceHandle: c.sourceHandle,
        })),
        deletedNodeIds,
        deletedConnectionIds,
      });

      if (result.success) {
        // Update local state with saved data
        setNodes(result.data.nodes.map(toEditorNode));
        setConnections(result.data.connections.map(toEditorConnection));
        setDeletedNodeIds([]);
        setDeletedConnectionIds([]);
        setHasChanges(false);
        router.refresh();
      } else {
        // TODO: Show error toast
        // Error is already logged server-side
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNode = (type: EditorNode['type'], position: { x: number; y: number }) => {
    const newNode: EditorNode = {
      id: `temp-${Date.now()}`,
      type,
      label: getDefaultLabel(type),
      position,
      config: getDefaultConfig(type),
      isNew: true,
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNode(newNode);
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<EditorNode>) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, ...updates } : n)));
    if (selectedNode?.id === nodeId) {
      setSelectedNode((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const handleDeleteNode = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    // Track for deletion if not a new node
    if (!node.isNew) {
      setDeletedNodeIds((prev) => [...prev, nodeId]);
    }

    // Remove connections involving this node
    const connectionsToRemove = connections.filter(
      (c) => c.sourceNodeId === nodeId || c.targetNodeId === nodeId
    );
    connectionsToRemove.forEach((c) => {
      if (!c.isNew) {
        setDeletedConnectionIds((prev) => [...prev, c.id]);
      }
    });

    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setConnections((prev) =>
      prev.filter((c) => c.sourceNodeId !== nodeId && c.targetNodeId !== nodeId)
    );

    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  };

  const handleAddConnection = (
    sourceNodeId: string,
    targetNodeId: string,
    sourceHandle: 'true' | 'false' | null
  ) => {
    // Check if connection already exists
    const exists = connections.some(
      (c) =>
        c.sourceNodeId === sourceNodeId &&
        c.targetNodeId === targetNodeId &&
        c.sourceHandle === sourceHandle
    );
    if (exists) return;

    const newConnection: EditorConnection = {
      id: `temp-conn-${Date.now()}`,
      sourceNodeId,
      targetNodeId,
      sourceHandle,
      isNew: true,
    };
    setConnections((prev) => [...prev, newConnection]);
  };

  const handleDeleteConnection = (connectionId: string) => {
    const connection = connections.find((c) => c.id === connectionId);
    if (!connection) return;

    if (!connection.isNew) {
      setDeletedConnectionIds((prev) => [...prev, connectionId]);
    }

    setConnections((prev) => prev.filter((c) => c.id !== connectionId));
  };

  const getStatusVariant = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'caution';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: Workflow['status']) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'draft':
        return 'Rascunho';
      default:
        return 'Inativo';
    }
  };

  return (
    <div className="bg-background flex h-screen flex-col">
      {/* Header */}
      <header className="border-border bg-card flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack} data-testid="back-btn">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div className="bg-border h-6 w-px" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-foreground font-semibold">{workflow.name}</h1>
              <Badge variant={getStatusVariant(workflow.status)} strong={false}>
                {getStatusLabel(workflow.status)}
              </Badge>
            </div>
            {workflow.description && (
              <p className="text-muted-foreground text-sm">{workflow.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            data-testid="execution-history-btn"
            onClick={() => setIsHistoryModalOpen(true)}
            title="Histórico de Execuções"
          >
            <Clock className="h-4 w-4" />
            {executionCount > 0 && (
              <span className="bg-muted text-muted-foreground ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-medium">
                {executionCount > 999 ? '999+' : executionCount}
              </span>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            data-testid="test-workflow-btn"
            onClick={() => setIsTestModalOpen(true)}
          >
            <Play className="mr-2 h-4 w-4" />
            Testar
          </Button>
          <Button
            variant="outline"
            size="sm"
            data-testid="view-api-btn"
            onClick={() => setIsApiModalOpen(true)}
          >
            <Code className="mr-2 h-4 w-4" />
            Ver API
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving || !hasChanges}
            data-testid="save-workflow-btn"
          >
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </header>

      {/* Main Editor Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Node Palette */}
        <aside className="border-border bg-card w-64 overflow-y-auto border-r p-4">
          <NodePalette bureaus={bureaus} onDragStart={() => {}} />
        </aside>

        {/* Canvas */}
        <main className="flex-1 overflow-hidden">
          <WorkflowCanvas
            nodes={nodes}
            connections={connections}
            selectedNodeId={selectedNode?.id || null}
            bureaus={bureaus}
            onNodeSelect={setSelectedNode}
            onNodeMove={(nodeId, position) => handleUpdateNode(nodeId, { position })}
            onNodeDelete={handleDeleteNode}
            onNodeAdd={handleAddNode}
            onConnectionAdd={handleAddConnection}
            onConnectionDelete={handleDeleteConnection}
          />
        </main>

        {/* Right Sidebar - Node Config */}
        {selectedNode && selectedNode.type !== 'start' && (
          <aside className="border-border bg-card w-80 overflow-y-auto border-l p-4">
            <NodeConfigPanel
              node={selectedNode}
              bureaus={bureaus}
              availableNodes={nodes.filter((n) => n.type === 'bureau')}
              onUpdate={(updates) => handleUpdateNode(selectedNode.id, updates)}
              onDelete={() => handleDeleteNode(selectedNode.id)}
              onClose={() => setSelectedNode(null)}
            />
          </aside>
        )}
      </div>

      {/* Test Workflow Modal */}
      <TestWorkflowModal
        workflowId={workflow.id}
        workflowName={workflow.name}
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
      />

      {/* API Documentation Modal */}
      <ApiDocumentationModal
        workflow={workflow}
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
      />

      {/* Execution History Modal */}
      <ExecutionHistoryModal
        workflowId={workflow.id}
        workflowName={workflow.name}
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
      />
    </div>
  );
}

function getDefaultLabel(type: EditorNode['type']): string {
  switch (type) {
    case 'start':
      return 'Início';
    case 'bureau':
      return 'Consulta Bureau';
    case 'logic':
      return 'Condição';
    case 'decision':
      return 'Decisão';
  }
}

function getDefaultConfig(type: EditorNode['type']): Record<string, unknown> {
  switch (type) {
    case 'bureau':
      return { bureauId: '' };
    case 'logic':
      return { conditions: [] };
    case 'decision':
      return { decisionType: 'approved', paymentMethods: [], limit: 0, paymentTerm: 30 };
    default:
      return {};
  }
}
