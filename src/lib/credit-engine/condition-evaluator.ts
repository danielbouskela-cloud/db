/**
 * Condition Evaluator
 * Evaluates conditions for logic nodes in the workflow
 */

import type { Condition, ConditionLogic, DataType, ExecutionContext, Operator } from './types';
import { extractVariableValue, interpolateVariables } from './variable-interpolator';

/**
 * Parse a value based on its expected data type
 */
function parseValue(value: unknown, dataType: DataType): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  switch (dataType) {
    case 'number':
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? 0 : parsed;
      }
      return 0;

    case 'boolean':
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        return value.toLowerCase() === 'true' || value === '1';
      }
      return Boolean(value);

    case 'list':
      if (Array.isArray(value)) return value;
      if (typeof value === 'string') {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [value];
        } catch {
          // Split by comma if not valid JSON
          return value.split(',').map((s) => s.trim());
        }
      }
      return [value];

    case 'string':
    default:
      return String(value);
  }
}

/**
 * Evaluate a single operator against field and comparison values
 */
function evaluateOperator(
  operator: Operator,
  fieldValue: unknown,
  comparisonValue: unknown,
  dataType: DataType
): boolean {
  const parsedField = parseValue(fieldValue, dataType);
  const parsedComparison = parseValue(comparisonValue, dataType);

  switch (operator) {
    case 'equals':
      return parsedField === parsedComparison;

    case 'not_equals':
      return parsedField !== parsedComparison;

    case 'contains':
      if (dataType === 'list' && Array.isArray(parsedField)) {
        return parsedField.includes(parsedComparison);
      }
      return String(parsedField).includes(String(parsedComparison));

    case 'not_contains':
      if (dataType === 'list' && Array.isArray(parsedField)) {
        return !parsedField.includes(parsedComparison);
      }
      return !String(parsedField).includes(String(parsedComparison));

    case 'regex':
      try {
        const regex = new RegExp(String(parsedComparison));
        return regex.test(String(parsedField));
      } catch {
        return false;
      }

    case 'greater_than':
      return Number(parsedField) > Number(parsedComparison);

    case 'less_than':
      return Number(parsedField) < Number(parsedComparison);

    case 'greater_or_equal':
      return Number(parsedField) >= Number(parsedComparison);

    case 'less_or_equal':
      return Number(parsedField) <= Number(parsedComparison);

    case 'in_list':
      if (Array.isArray(parsedComparison)) {
        return parsedComparison.includes(parsedField);
      }
      // Parse comparison as comma-separated list
      const list = String(parsedComparison)
        .split(',')
        .map((s) => s.trim());
      return list.includes(String(parsedField));

    case 'not_in_list':
      if (Array.isArray(parsedComparison)) {
        return !parsedComparison.includes(parsedField);
      }
      const notList = String(parsedComparison)
        .split(',')
        .map((s) => s.trim());
      return !notList.includes(String(parsedField));

    case 'is_empty':
      if (parsedField === null || parsedField === undefined) return true;
      if (typeof parsedField === 'string') return parsedField.trim() === '';
      if (Array.isArray(parsedField)) return parsedField.length === 0;
      return false;

    case 'is_not_empty':
      if (parsedField === null || parsedField === undefined) return false;
      if (typeof parsedField === 'string') return parsedField.trim() !== '';
      if (Array.isArray(parsedField)) return parsedField.length > 0;
      return true;

    default:
      return false;
  }
}

/**
 * Evaluate a single condition
 * @param condition - The condition to evaluate
 * @param context - The execution context with variables
 * @returns Whether the condition is true
 */
export function evaluateCondition(condition: Condition, context: ExecutionContext): boolean {
  // Get the field value by interpolating the field reference
  const fieldValue = extractVariableValue(condition.field, context);

  // Get the comparison value, also interpolating if it contains variables
  const comparisonValue = extractVariableValue(
    interpolateVariables(condition.value, context),
    context
  );

  return evaluateOperator(condition.operator, fieldValue, comparisonValue, condition.dataType);
}

/**
 * Evaluate all conditions with specified logic (AND or OR)
 * @param conditions - Array of conditions to evaluate
 * @param context - The execution context
 * @param logic - How to combine conditions: 'and' (all must be true) or 'or' (any must be true)
 * @returns Whether the combined conditions evaluate to true
 */
export function evaluateConditions(
  conditions: Condition[],
  context: ExecutionContext,
  logic: ConditionLogic = 'and'
): boolean {
  if (!conditions || conditions.length === 0) {
    return true; // No conditions = always true
  }

  if (logic === 'or') {
    return conditions.some((condition) => evaluateCondition(condition, context));
  }

  return conditions.every((condition) => evaluateCondition(condition, context));
}

/**
 * Format a condition for display/logging
 */
export function formatCondition(condition: Condition): string {
  const operatorMap: Record<Operator, string> = {
    equals: '==',
    not_equals: '!=',
    contains: 'contains',
    not_contains: 'not contains',
    regex: '~=',
    greater_than: '>',
    less_than: '<',
    greater_or_equal: '>=',
    less_or_equal: '<=',
    in_list: 'in',
    not_in_list: 'not in',
    is_empty: 'is empty',
    is_not_empty: 'is not empty',
  };

  const op = operatorMap[condition.operator] || condition.operator;

  if (condition.operator === 'is_empty' || condition.operator === 'is_not_empty') {
    return `${condition.field} ${op}`;
  }

  return `${condition.field} ${op} ${condition.value}`;
}

/**
 * Format multiple conditions for display
 */
export function formatConditions(conditions: Condition[], logic: ConditionLogic = 'and'): string {
  const separator = logic === 'or' ? ' OR ' : ' AND ';
  return conditions.map(formatCondition).join(separator);
}
