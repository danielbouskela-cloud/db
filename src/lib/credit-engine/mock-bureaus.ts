/**
 * Mock Bureau Responses
 * Returns simulated responses for bureau API calls
 */

import type { BureauResponse } from './types';

/**
 * Mock responses for each bureau
 * In production, these would be actual API calls to bureau services
 */
const BUREAU_MOCK_RESPONSES: Record<string, BureauResponse> = {
  // Cayena Agregado (aggregated bureau - mirrors real API structure)
  cayena_agregado: {
    cnpj: '30034027000166',
    scoreCayena: 900,
    ratingCayena: 'B',
    scoreBoaVista: 697,
    ratingBoaVista: 'B',
    scoreQuod: -1,
    ratingQuod: 'NA',
    suggestedLimit: 2000,
    suggestedTerm: '7-14 dias',
    hasTriggers: false,
    hasNegativeTriggers: false,
    triggersCount: 0,
    negativeTriggersCount: 0,
    serasaScore: 200,
    serasaDefaultRate: '00499',
    serasaHasNegative: true,
    serasaNegativeCount: 1,
    serasaNegativeBalance: 534.82,
    companyName: '30 034 027 ZAQUEU SANTANA MATOS ME',
    companyStatus: 'SITUACAO DO CNPJ EM 10/05/2025: ATIVA',
    companyCity: 'SAO BERNARDO DO CAMPO',
    companyState: 'SP',
    foundationDate: '2018-03-26',
  },
  serasa: {
    score: 720,
    hasRestrictions: false,
    restrictionCount: 0,
    lastUpdate: '2025-01-15',
    riskLevel: 'baixo',
  },
  spc: {
    status: 'regular',
    protestCount: 0,
    debts: 0,
    paymentHistory: 'bom',
  },
  boavista: {
    score: 680,
    creditLimit: 5000,
    behaviorScore: 85,
    segment: 'prime',
  },
  quod: {
    positiveScore: 820,
    paymentPunctuality: 95,
    accountsInGoodStanding: 8,
    averagePaymentDelay: 2,
  },
  receita: {
    situacao: 'ATIVA',
    capitalSocial: 100000,
    dataAbertura: '2020-05-10',
    atividadePrincipal: 'Comércio varejista',
    naturezaJuridica: 'Sociedade Empresária Limitada',
  },
};

/**
 * Alternative mock responses for testing different scenarios
 * Can be used to test negative paths (denied decisions)
 */
export const ALTERNATIVE_BUREAU_RESPONSES: Record<string, BureauResponse> = {
  serasa_low_score: {
    score: 350,
    hasRestrictions: true,
    restrictionCount: 3,
    lastUpdate: '2025-01-15',
    riskLevel: 'alto',
  },
  serasa_medium_score: {
    score: 550,
    hasRestrictions: false,
    restrictionCount: 0,
    lastUpdate: '2025-01-15',
    riskLevel: 'medio',
  },
  spc_with_debts: {
    status: 'irregular',
    protestCount: 2,
    debts: 5000,
    paymentHistory: 'ruim',
  },
  receita_inactive: {
    situacao: 'BAIXADA',
    capitalSocial: 100000,
    dataAbertura: '2015-05-10',
    atividadePrincipal: 'Comércio varejista',
    naturezaJuridica: 'Sociedade Empresária Limitada',
  },
};

/**
 * Get mock response for a bureau
 * @param bureauId - The bureau identifier (e.g., 'serasa', 'spc')
 * @param alternativeKey - Optional key to get alternative response for testing
 * @returns Mock bureau response or empty object if bureau not found
 */
export function getMockBureauResponse(bureauId: string, alternativeKey?: string): BureauResponse {
  // Check for alternative response first
  if (alternativeKey && ALTERNATIVE_BUREAU_RESPONSES[alternativeKey]) {
    return { ...ALTERNATIVE_BUREAU_RESPONSES[alternativeKey] };
  }

  // Return default mock response or empty object if not found
  const mockResponse = BUREAU_MOCK_RESPONSES[bureauId];
  return mockResponse ? { ...mockResponse } : {};
}

/**
 * Get all available bureau IDs
 */
export function getAvailableBureauIds(): string[] {
  return Object.keys(BUREAU_MOCK_RESPONSES);
}

/**
 * Check if a bureau ID is valid
 */
export function isValidBureauId(bureauId: string): boolean {
  return bureauId in BUREAU_MOCK_RESPONSES;
}
