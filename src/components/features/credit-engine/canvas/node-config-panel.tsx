'use client';

import * as React from 'react';
import { X, Plus, Trash2, ChevronDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Modal } from '@/components/ui/modal';
import type { EditorNode } from '../workflow-editor';
import type { Tables } from '@/lib/supabase/database.types';
import { getContextFieldsForDropdown } from '@/lib/credit-engine/context-fields';

type Bureau = Tables<'bureaus'>;

interface Condition {
  id: string;
  field: string;
  dataType: 'string' | 'number' | 'boolean' | 'list';
  operator: string;
  value: string;
}

interface NodeConfigPanelProps {
  node: EditorNode;
  bureaus: Bureau[];
  availableNodes: EditorNode[];
  onUpdate: (updates: Partial<EditorNode>) => void;
  onDelete: () => void;
  onClose: () => void;
}

const OPERATORS_BY_TYPE: Record<string, { value: string; label: string }[]> = {
  string: [
    { value: 'equals', label: 'é igual a' },
    { value: 'not_equals', label: 'é diferente de' },
    { value: 'contains', label: 'contém' },
    { value: 'not_contains', label: 'não contém' },
    { value: 'is_empty', label: 'está vazio' },
    { value: 'is_not_empty', label: 'não está vazio' },
  ],
  number: [
    { value: 'equals', label: 'é igual a' },
    { value: 'not_equals', label: 'é diferente de' },
    { value: 'greater_than', label: 'é maior que' },
    { value: 'less_than', label: 'é menor que' },
    { value: 'greater_or_equal', label: 'é maior ou igual a' },
    { value: 'less_or_equal', label: 'é menor ou igual a' },
  ],
  boolean: [
    { value: 'equals', label: 'é igual a' },
    { value: 'not_equals', label: 'é diferente de' },
  ],
  list: [
    { value: 'contains', label: 'contém' },
    { value: 'not_contains', label: 'não contém' },
    { value: 'is_empty', label: 'está vazia' },
    { value: 'is_not_empty', label: 'não está vazia' },
  ],
};

const PAYMENT_METHODS = [
  { id: 'pix', label: 'PIX' },
  { id: 'boleto', label: 'Boleto' },
  { id: 'credit_card', label: 'Cartão de Crédito' },
  { id: 'debit_card', label: 'Cartão de Débito' },
];

export function NodeConfigPanel({
  node,
  bureaus,
  availableNodes,
  onUpdate,
  onDelete,
  onClose,
}: NodeConfigPanelProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);

  // Get available fields from bureaus
  const availableFields = React.useMemo(() => {
    // Start with context fields from single source of truth
    const fields: {
      name: string;
      type: string;
      nodeName: string;
      fullPath: string;
      displayName: string;
      category: string;
    }[] = [...getContextFieldsForDropdown()];

    // Add fields from bureau nodes
    availableNodes.forEach((n) => {
      const bureauId = n.config?.bureauId as string;
      if (bureauId) {
        const bureau = bureaus.find((b) => b.id === bureauId);
        if (bureau) {
          const responseFields = bureau.response_fields as Array<{ name: string; type: string }>;
          responseFields.forEach((field) => {
            fields.push({
              name: field.name,
              type: field.type,
              nodeName: bureauId,
              fullPath: `{{ $${bureauId}.${field.name} }}`,
              displayName: `$${bureauId}.${field.name}`,
              category: bureau.name,
            });
          });
        }
      }
    });

    return fields;
  }, [availableNodes, bureaus]);

  const handleLabelChange = (label: string) => {
    onUpdate({ label });
  };

  const handleConfigChange = (configUpdates: Record<string, unknown>) => {
    onUpdate({
      config: { ...node.config, ...configUpdates },
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-foreground font-semibold">Configurar Nó</h3>
        <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Label */}
      <div className="space-y-2">
        <Label htmlFor="node-label">Nome do Nó</Label>
        <input
          id="node-label"
          type="text"
          value={node.label}
          onChange={(e) => handleLabelChange(e.target.value)}
          className="border-border bg-card text-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border px-3 text-sm focus:ring-1 focus:outline-none"
          data-testid="node-label-input"
        />
      </div>

      {/* Type-specific config */}
      {node.type === 'bureau' && (
        <BureauConfig
          bureauId={node.config?.bureauId as string}
          bureaus={bureaus}
          onChange={(bureauId) => handleConfigChange({ bureauId })}
        />
      )}

      {node.type === 'logic' && (
        <LogicConfig
          conditions={(node.config?.conditions as Condition[]) || []}
          conditionLogic={(node.config?.conditionLogic as ConditionLogic) || 'and'}
          availableFields={availableFields}
          onChange={(updates) => handleConfigChange(updates)}
        />
      )}

      {node.type === 'decision' && (
        <DecisionConfig
          decisionType={(node.config?.decisionType as string) || 'approved'}
          paymentMethods={(node.config?.paymentMethods as string[]) || []}
          limit={(node.config?.limit as number) || 0}
          paymentTerm={(node.config?.paymentTerm as number) || 30}
          onChange={handleConfigChange}
        />
      )}

      {/* Delete Node */}
      <div className="border-border mt-6 border-t pt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsDeleteModalOpen(true)}
          className="text-badge-critical-solid-bg hover:bg-badge-critical-bg hover:text-badge-critical-solid-bg w-full"
          data-testid="delete-node-btn"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Excluir Nó
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Excluir Nó"
        description={`Tem certeza que deseja excluir "${node.label}"? As conexões relacionadas também serão removidas.`}
        primaryAction={{
          label: 'Excluir',
          onClick: () => {
            onDelete();
            setIsDeleteModalOpen(false);
          },
          variant: 'destructive',
        }}
        secondaryAction={{
          label: 'Cancelar',
          onClick: () => setIsDeleteModalOpen(false),
        }}
      />
    </div>
  );
}

// Bureau Config
function BureauConfig({
  bureauId,
  bureaus,
  onChange,
}: {
  bureauId: string;
  bureaus: Bureau[];
  onChange: (bureauId: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="bureau-select">Bureau</Label>
      <select
        id="bureau-select"
        value={bureauId || ''}
        onChange={(e) => onChange(e.target.value)}
        className="border-border bg-card text-foreground focus:border-btn-primary-bg focus:ring-btn-primary-bg h-10 w-full rounded-lg border px-3 text-sm focus:ring-1 focus:outline-none"
        data-testid="bureau-select"
      >
        <option value="">Selecione um bureau</option>
        {bureaus.map((bureau) => (
          <option key={bureau.id} value={bureau.id}>
            {bureau.name}
          </option>
        ))}
      </select>
      {bureauId && (
        <p className="text-muted-foreground text-xs">
          {bureaus.find((b) => b.id === bureauId)?.description}
        </p>
      )}
    </div>
  );
}

// Searchable Field Select
function SearchableFieldSelect({
  value,
  fields,
  onChange,
  testId,
}: {
  value: string;
  fields: {
    name: string;
    type: string;
    nodeName: string;
    fullPath: string;
    displayName: string;
    category: string;
  }[];
  onChange: (fullPath: string) => void;
  testId?: string;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Get display name for selected value
  const selectedField = fields.find((f) => f.fullPath === value);
  const displayValue = selectedField ? `${selectedField.displayName} (${selectedField.type})` : '';

  // Filter fields by search
  const filteredFields = React.useMemo(() => {
    if (!search) return fields;
    const searchLower = search.toLowerCase();
    return fields.filter(
      (f) =>
        f.displayName.toLowerCase().includes(searchLower) ||
        f.name.toLowerCase().includes(searchLower) ||
        f.category.toLowerCase().includes(searchLower)
    );
  }, [fields, search]);

  // Group filtered fields by category
  const groupedFields = React.useMemo(() => {
    return filteredFields.reduce(
      (acc, field) => {
        if (!acc[field.category]) {
          acc[field.category] = [];
        }
        acc[field.category].push(field);
        return acc;
      },
      {} as Record<
        string,
        { name: string; type: string; nodeName: string; fullPath: string; displayName: string; category: string }[]
      >
    );
  }, [filteredFields]);

  // Close on outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (fullPath: string) => {
    onChange(fullPath);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="border-border bg-card text-foreground flex h-9 w-full items-center justify-between rounded border px-2 text-left text-sm"
        data-testid={testId}
      >
        <span className={value ? '' : 'text-muted-foreground'}>
          {displayValue || 'Selecione um campo'}
        </span>
        <ChevronDown className="text-muted-foreground h-4 w-4 shrink-0" />
      </button>

      {isOpen && (
        <div className="border-border bg-card absolute z-50 mt-1 w-full rounded-lg border shadow-lg">
          {/* Search input */}
          <div className="border-border flex items-center gap-2 border-b px-2 py-2">
            <Search className="text-muted-foreground h-4 w-4 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar campo..."
              className="bg-transparent text-foreground placeholder:text-muted-foreground h-6 w-full text-sm focus:outline-none"
            />
          </div>

          {/* Options list */}
          <div className="max-h-60 overflow-y-auto p-1">
            {filteredFields.length === 0 ? (
              <div className="text-muted-foreground px-2 py-4 text-center text-sm">
                Nenhum campo encontrado
              </div>
            ) : (
              Object.entries(groupedFields).map(([category, categoryFields]) => (
                <div key={category}>
                  <div className="text-muted-foreground px-2 py-1 text-xs font-semibold uppercase tracking-wider">
                    {category}
                  </div>
                  {categoryFields.map((field) => (
                    <button
                      key={field.fullPath}
                      type="button"
                      onClick={() => handleSelect(field.fullPath)}
                      className={`hover:bg-muted flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm ${
                        field.fullPath === value ? 'bg-muted' : ''
                      }`}
                    >
                      <span className="text-foreground font-mono text-xs">{field.displayName}</span>
                      <span className="text-muted-foreground ml-2 text-xs">({field.type})</span>
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type ConditionLogic = 'and' | 'or';

// Logic Config
function LogicConfig({
  conditions,
  conditionLogic,
  availableFields,
  onChange,
}: {
  conditions: Condition[];
  conditionLogic: ConditionLogic;
  availableFields: {
    name: string;
    type: string;
    nodeName: string;
    fullPath: string;
    displayName: string;
    category: string;
  }[];
  onChange: (updates: { conditions?: Condition[]; conditionLogic?: ConditionLogic }) => void;
}) {
  const addCondition = () => {
    const newCondition: Condition = {
      id: `cond-${Date.now()}`,
      field: '',
      dataType: 'string',
      operator: 'equals',
      value: '',
    };
    onChange({ conditions: [...conditions, newCondition] });
  };

  const updateCondition = (id: string, updates: Partial<Condition>) => {
    onChange({ conditions: conditions.map((c) => (c.id === id ? { ...c, ...updates } : c)) });
  };

  const removeCondition = (id: string) => {
    onChange({ conditions: conditions.filter((c) => c.id !== id) });
  };

  const handleFieldChange = (id: string, fullPath: string) => {
    const field = availableFields.find((f) => f.fullPath === fullPath);
    if (field) {
      updateCondition(id, {
        field: fullPath,
        dataType: field.type as Condition['dataType'],
        operator: OPERATORS_BY_TYPE[field.type]?.[0]?.value || 'equals',
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>Condições</Label>
        <Button variant="outline" size="sm" onClick={addCondition} data-testid="add-condition-btn">
          <Plus className="mr-1 h-3 w-3" />
          Adicionar
        </Button>
      </div>

      {/* AND/OR Toggle - only show when multiple conditions */}
      {conditions.length > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs">Combinar com:</span>
          <div 
            className="border-border bg-muted/50 inline-flex h-8 rounded-lg border p-1"
            data-testid="condition-logic-toggle"
          >
            <button
              type="button"
              onClick={() => onChange({ conditionLogic: 'and' })}
              className={`cursor-pointer rounded-md px-3 text-xs font-medium transition-all ${
                conditionLogic === 'and'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              E (todas)
            </button>
            <button
              type="button"
              onClick={() => onChange({ conditionLogic: 'or' })}
              className={`cursor-pointer rounded-md px-3 text-xs font-medium transition-all ${
                conditionLogic === 'or'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              OU (qualquer)
            </button>
          </div>
        </div>
      )}

      {conditions.length === 0 && (
        <p className="text-muted-foreground text-xs">
          Adicione condições para definir quando este caminho é seguido.
        </p>
      )}

      {conditions.map((condition, index) => (
        <div
          key={condition.id}
          className="border-border bg-muted/30 space-y-2 rounded-lg border p-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-xs font-medium">Condição {index + 1}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => removeCondition(condition.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>

          {/* Field select */}
          <SearchableFieldSelect
            value={condition.field}
            fields={availableFields}
            onChange={(fullPath) => handleFieldChange(condition.id, fullPath)}
            testId={`condition-field-${index}`}
          />

          {/* Only show operator and value when a field is selected */}
          {condition.field && (
            <>
              {/* Operator select */}
              <select
                value={condition.operator}
                onChange={(e) => updateCondition(condition.id, { operator: e.target.value })}
                className="border-border bg-card h-9 w-full rounded border px-2 text-sm"
                data-testid={`condition-operator-${index}`}
              >
                {(OPERATORS_BY_TYPE[condition.dataType] || []).map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>

              {/* Value input */}
              {!['is_empty', 'is_not_empty'].includes(condition.operator) && (
                condition.dataType === 'boolean' ? (
                  <div 
                    className="border-border bg-muted/50 inline-flex h-9 rounded-lg border p-1"
                    data-testid={`condition-value-${index}`}
                  >
                    <button
                      type="button"
                      onClick={() => updateCondition(condition.id, { value: 'true' })}
                      className={`cursor-pointer rounded-md px-4 text-sm font-medium transition-all ${
                        condition.value === 'true'
                          ? 'bg-card text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      True
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCondition(condition.id, { value: 'false' })}
                      className={`cursor-pointer rounded-md px-4 text-sm font-medium transition-all ${
                        condition.value === 'false'
                          ? 'bg-card text-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      False
                    </button>
                  </div>
                ) : (
                  <input
                    type={condition.dataType === 'number' ? 'number' : 'text'}
                    value={condition.value}
                    onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                    placeholder="Valor"
                    className="border-border bg-card h-9 w-full rounded border px-2 text-sm"
                    data-testid={`condition-value-${index}`}
                  />
                )
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

// Decision Config
function DecisionConfig({
  decisionType,
  paymentMethods,
  limit,
  paymentTerm,
  onChange,
}: {
  decisionType: string;
  paymentMethods: string[];
  limit: number;
  paymentTerm: number;
  onChange: (updates: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Decision Type */}
      <div className="space-y-2">
        <Label>Tipo de Decisão</Label>
        <select
          value={decisionType}
          onChange={(e) => onChange({ decisionType: e.target.value })}
          className="border-border bg-card h-10 w-full rounded-lg border px-3 text-sm"
          data-testid="decision-type-select"
        >
          <option value="approved">Aprovado</option>
          <option value="denied">Negado</option>
          <option value="manual_review">Análise Manual</option>
        </select>
      </div>

      {/* Approval config */}
      {decisionType === 'approved' && (
        <>
          {/* Payment Methods */}
          <div className="space-y-2">
            <Label>Métodos de Pagamento</Label>
            <div className="space-y-2">
              {PAYMENT_METHODS.map((method) => (
                <label key={method.id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={paymentMethods.includes(method.id)}
                    onCheckedChange={(checked) => {
                      const newMethods = checked
                        ? [...paymentMethods, method.id]
                        : paymentMethods.filter((m) => m !== method.id);
                      onChange({ paymentMethods: newMethods });
                    }}
                  />
                  {method.label}
                </label>
              ))}
            </div>
          </div>

          {/* Limit */}
          <div className="space-y-2">
            <Label htmlFor="limit">Limite (R$)</Label>
            <input
              id="limit"
              type="number"
              value={limit || ''}
              onChange={(e) => onChange({ limit: Number(e.target.value) })}
              placeholder="0"
              className="border-border bg-card h-10 w-full rounded-lg border px-3 text-sm"
              data-testid="decision-limit-input"
            />
          </div>

          {/* Payment Term */}
          <div className="space-y-2">
            <Label htmlFor="paymentTerm">Prazo de Pagamento (dias)</Label>
            <input
              id="paymentTerm"
              type="number"
              value={paymentTerm || ''}
              onChange={(e) => onChange({ paymentTerm: Number(e.target.value) })}
              placeholder="30"
              className="border-border bg-card h-10 w-full rounded-lg border px-3 text-sm"
              data-testid="decision-term-input"
            />
          </div>
        </>
      )}
    </div>
  );
}
