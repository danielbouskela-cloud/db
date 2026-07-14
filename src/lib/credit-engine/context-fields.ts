/**
 * Context Fields Definition
 * Single source of truth for all input context fields available in the credit API
 */

export interface ContextFieldDefinition {
  name: string;
  type: 'string' | 'number' | 'boolean';
  category: string;
  description?: string;
}

/**
 * All available context fields that can be passed to the credit API
 * These fields are available in workflow conditions as {{ $context.fieldName }}
 */
export const CONTEXT_FIELDS: ContextFieldDefinition[] = [
  // Basic
  { name: 'cnpj', type: 'string', category: 'Básico', description: 'CNPJ da empresa' },
  { name: 'raiz_cnpj', type: 'string', category: 'Básico', description: 'Raiz do CNPJ (8 primeiros dígitos)' },
  { name: 'requestedLimit', type: 'number', category: 'Básico', description: 'Limite solicitado em R$' },

  // Score & Model
  { name: 'diff_score_anterior', type: 'number', category: 'Score & Modelo', description: 'Diferença do score anterior' },
  { name: 'versao_modelo', type: 'string', category: 'Score & Modelo', description: 'Versão do modelo de análise' },
  { name: 'data_referencia', type: 'string', category: 'Score & Modelo', description: 'Data de referência da análise' },
  { name: 'rating_cayena', type: 'string', category: 'Score & Modelo', description: 'Rating Cayena (A, B, C, D, E)' },

  // Company Info
  { name: 'possui_mei', type: 'boolean', category: 'Info da Empresa', description: 'Se é MEI' },
  { name: 'situacao_cadastral', type: 'string', category: 'Info da Empresa', description: 'Situação cadastral (ATIVA, BAIXADA, etc)' },
  { name: 'cnae_cayena', type: 'string', category: 'Info da Empresa', description: 'CNAE principal classificado pela Cayena' },
  { name: 'cnae_food_service', type: 'boolean', category: 'Info da Empresa', description: 'Se CNAE é food service' },
  { name: 'owner_email', type: 'string', category: 'Info da Empresa', description: 'Email do proprietário' },
  { name: 'dominio_publico', type: 'boolean', category: 'Info da Empresa', description: 'Se email é domínio público' },
  { name: 'situacao_cobranca', type: 'string', category: 'Info da Empresa', description: 'Situação de cobrança atual' },

  // Credit Limits (Root CNPJ)
  { name: 'qnt_empresas_raiz', type: 'number', category: 'Limites (Raiz CNPJ)', description: 'Quantidade de empresas na raiz' },
  { name: 'soma_limite_raiz', type: 'number', category: 'Limites (Raiz CNPJ)', description: 'Soma dos limites da raiz em R$' },
  { name: 'limite_consumido_raiz', type: 'number', category: 'Limites (Raiz CNPJ)', description: 'Limite consumido da raiz em R$' },
  { name: 'limite_disponivel_raiz', type: 'number', category: 'Limites (Raiz CNPJ)', description: 'Limite disponível da raiz em R$' },

  // SCR Data (Overdue & Loss)
  { name: 'vencido_ate_30_dias', type: 'number', category: 'SCR (Vencidos)', description: 'Valor vencido até 30 dias em R$' },
  { name: 'vencido_acima_30_dias', type: 'number', category: 'SCR (Vencidos)', description: 'Valor vencido acima de 30 dias em R$' },
  { name: 'prejuizo', type: 'number', category: 'SCR (Vencidos)', description: 'Valor em prejuízo em R$' },

  // SCR Data (Credit Portfolio)
  { name: 'limite_curto_prazo', type: 'number', category: 'SCR (Carteira)', description: 'Limite de curto prazo em R$' },
  { name: 'capital_de_giro', type: 'number', category: 'SCR (Carteira)', description: 'Capital de giro em R$' },
  { name: 'c_garantida_antecipacao', type: 'number', category: 'SCR (Carteira)', description: 'Crédito garantido/antecipação em R$' },
];

/**
 * Get context fields formatted for the condition dropdown
 */
export function getContextFieldsForDropdown(): {
  name: string;
  type: string;
  nodeName: string;
  fullPath: string;
  displayName: string;
  category: string;
}[] {
  return CONTEXT_FIELDS.map((field) => ({
    name: field.name,
    type: field.type,
    nodeName: 'context',
    fullPath: `{{ $context.${field.name} }}`,
    displayName: `$context.${field.name}`,
    category: field.category,
  }));
}

/**
 * Get example context object for API documentation
 */
export function getExampleContext(): Record<string, string | number | boolean> {
  return {
    // Basic
    cnpj: '12.345.678/0001-99',
    raiz_cnpj: '12345678',
    requestedLimit: 50000,

    // Score & Model
    diff_score_anterior: 50,
    versao_modelo: 'v2.1',
    data_referencia: '2025-01-15',
    rating_cayena: 'B',

    // Company Info
    possui_mei: false,
    situacao_cadastral: 'ATIVA',
    cnae_cayena: '5611201',
    cnae_food_service: true,
    owner_email: 'contato@empresa.com.br',
    dominio_publico: false,
    situacao_cobranca: 'ADIMPLENTE',

    // Credit Limits (Root CNPJ)
    qnt_empresas_raiz: 1,
    soma_limite_raiz: 100000,
    limite_consumido_raiz: 25000,
    limite_disponivel_raiz: 75000,

    // SCR Data (Overdue & Loss)
    vencido_ate_30_dias: 0,
    vencido_acima_30_dias: 0,
    prejuizo: 0,

    // SCR Data (Credit Portfolio)
    limite_curto_prazo: 50000,
    capital_de_giro: 30000,
    c_garantida_antecipacao: 20000,
  };
}

/**
 * Get context fields grouped by category
 */
export function getContextFieldsByCategory(): Record<string, ContextFieldDefinition[]> {
  return CONTEXT_FIELDS.reduce(
    (acc, field) => {
      if (!acc[field.category]) {
        acc[field.category] = [];
      }
      acc[field.category].push(field);
      return acc;
    },
    {} as Record<string, ContextFieldDefinition[]>
  );
}

