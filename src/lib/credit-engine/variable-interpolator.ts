/**
 * Variable Interpolator
 * Handles {{ $nodeName.field }} syntax for variable substitution
 */

import type { ExecutionContext } from './types';

// Regex to match {{ $variableName.field }} or {{ $variableName.field.subfield }}
const VARIABLE_PATTERN = /\{\{\s*\$([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z0-9_.]+)\s*\}\}/g;

// Single variable pattern for extracting one variable
const SINGLE_VARIABLE_PATTERN = /^\{\{\s*\$([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z0-9_.]+)\s*\}\}$/;

/**
 * Get a nested value from an object using dot notation
 * @param obj - The object to get the value from
 * @param path - Dot-separated path (e.g., 'field.subfield')
 * @returns The value at the path or undefined
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }
    if (typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return current;
}

/**
 * Interpolate variables in a string template
 * Replaces {{ $source.field }} with actual values from context
 *
 * @param template - String containing variable placeholders
 * @param context - Execution context with $context and bureau data
 * @returns String with variables replaced by their values
 *
 * @example
 * const context = { $context: { cnpj: '123' }, $serasa: { score: 720 } };
 * interpolateVariables('Score is {{ $serasa.score }}', context);
 * // Returns: 'Score is 720'
 */
export function interpolateVariables(template: string, context: ExecutionContext): string {
  return template.replace(VARIABLE_PATTERN, (match, source, field) => {
    const sourceKey = `$${source}` as keyof ExecutionContext;
    const sourceData = context[sourceKey];

    if (!sourceData || typeof sourceData !== 'object') {
      return match; // Return original if source not found
    }

    const value = getNestedValue(sourceData as Record<string, unknown>, field);

    if (value === undefined) {
      return match; // Return original if field not found
    }

    // Convert value to string
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  });
}

/**
 * Extract the value of a single variable reference
 * Used for condition evaluation where we need the actual value
 *
 * @param template - String containing a single variable placeholder
 * @param context - Execution context
 * @returns The actual value or the original string if not a variable
 *
 * @example
 * const context = { $context: { limit: 50000 }, $serasa: { score: 720 } };
 * extractVariableValue('{{ $serasa.score }}', context);
 * // Returns: 720 (number)
 */
export function extractVariableValue(template: string, context: ExecutionContext): unknown {
  const match = template.match(SINGLE_VARIABLE_PATTERN);

  if (!match) {
    return template; // Not a variable, return as-is
  }

  const [, source, field] = match;
  const sourceKey = `$${source}` as keyof ExecutionContext;
  const sourceData = context[sourceKey];

  if (!sourceData || typeof sourceData !== 'object') {
    return template;
  }

  const value = getNestedValue(sourceData as Record<string, unknown>, field);
  return value !== undefined ? value : template;
}

/**
 * Check if a string contains variable placeholders
 */
export function containsVariables(template: string): boolean {
  VARIABLE_PATTERN.lastIndex = 0; // Reset regex state
  return VARIABLE_PATTERN.test(template);
}

/**
 * Extract all variable references from a template
 * @returns Array of { source, field } objects
 */
export function extractVariableReferences(template: string): { source: string; field: string }[] {
  const references: { source: string; field: string }[] = [];
  let match;

  // Reset regex state
  VARIABLE_PATTERN.lastIndex = 0;

  while ((match = VARIABLE_PATTERN.exec(template)) !== null) {
    references.push({
      source: `$${match[1]}`,
      field: match[2],
    });
  }

  return references;
}

/**
 * Validate that all variables in a template exist in the context
 * Used for pre-execution validation
 */
export function validateVariables(
  template: string,
  context: ExecutionContext
): { valid: boolean; missingVariables: string[] } {
  const references = extractVariableReferences(template);
  const missingVariables: string[] = [];

  for (const ref of references) {
    const sourceKey = ref.source as keyof ExecutionContext;
    const sourceData = context[sourceKey];

    if (!sourceData || typeof sourceData !== 'object') {
      missingVariables.push(`${ref.source}.${ref.field}`);
      continue;
    }

    const value = getNestedValue(sourceData as Record<string, unknown>, ref.field);
    if (value === undefined) {
      missingVariables.push(`${ref.source}.${ref.field}`);
    }
  }

  return {
    valid: missingVariables.length === 0,
    missingVariables,
  };
}
