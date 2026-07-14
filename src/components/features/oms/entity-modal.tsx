'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FullModal } from './full-modal';
import { SearchableSelect } from './searchable-select';

interface Field {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'number';
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
}

interface EntityModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Record<string, string>) => void;
  fields: Field[];
  initialData?: Record<string, string>;
  isEditing?: boolean;
}

export function EntityModal({
  title,
  isOpen,
  onClose,
  onSave,
  fields,
  initialData = {},
  isEditing = false,
}: EntityModalProps) {
  const [formData, setFormData] = React.useState<Record<string, string>>(initialData);

  React.useEffect(() => {
    setFormData(initialData);
  }, [initialData, isOpen]);

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <FullModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <h2 className="text-foreground text-lg font-semibold">
          {isEditing ? `Editar ${title}` : `Novo ${title}`}
        </h2>
      }
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="entity-form">
            {isEditing ? 'Salvar' : 'Criar'}
          </Button>
        </div>
      }
      className="md:max-w-xl lg:max-w-xl"
    >
      <form id="entity-form" onSubmit={handleSubmit} className="space-y-4 p-6">
        {fields.map((field) => (
          <div key={field.name}>
            <Label htmlFor={field.name} className="mb-1.5 block">
              {field.label}
              {field.required && <span className="text-badge-critical-text ml-1">*</span>}
            </Label>

            {field.type === 'select' ? (
              <SearchableSelect
                options={field.options || []}
                value={formData[field.name] || ''}
                onChange={(value) => handleChange(field.name, value)}
                placeholder="Selecione..."
                searchPlaceholder={`Buscar ${field.label.toLowerCase()}...`}
              />
            ) : (
              <input
                id={field.name}
                type={field.type}
                value={formData[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                required={field.required}
                className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-10 w-full rounded-md border px-3 text-sm focus:ring-2 focus:outline-none"
              />
            )}
          </div>
        ))}
      </form>
    </FullModal>
  );
}
