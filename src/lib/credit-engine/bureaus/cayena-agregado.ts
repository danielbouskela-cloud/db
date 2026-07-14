/**
 * Cayena Agregado Bureau Client
 * Integrates with Cayena's credit aggregation API
 *
 * API: POST https://fintech-api-data.cayena.io/credit_generic_onboard
 */

import { logger } from '@/lib/logger';
import type { BureauResponse } from '../types';

// API Configuration
const CAYENA_API_URL = 'https://fintech-api-data.cayena.io/credit_generic_onboard';

/**
 * Raw API response types from Cayena Agregado
 */
interface CayenaResult {
  document_number: string;
  score_boa_vista: number;
  rating_boa_vista: string;
  rating_cayena: string;
  score_cayena: number;
  score_quod: number;
  rating_quod: string;
}

interface CayenaAnalysisResult {
  document_number: string;
  limit: number;
  term: string;
  triggers: string[];
  negative_triggers: string[];
}

interface SerasaScore {
  score: number;
  billing: boolean;
  message: string;
  scoreModel: string;
  defaultRate: string;
}

interface SerasaNegativeSummary {
  count: number;
  balance: number;
  lastOccurrence?: string;
  firstOccurrence?: string;
}

interface SerasaNegativeData {
  check: { summary: SerasaNegativeSummary };
  pefin: { summary: SerasaNegativeSummary };
  refin: { summary: SerasaNegativeSummary };
  notary: { summary: SerasaNegativeSummary };
  collectionRecords: { summary: SerasaNegativeSummary };
}

interface SerasaRegistration {
  address: { city: string; state: string };
  companyName: string;
  foundationDate: string;
  companyDocument: string;
  statusRegistration: string;
}

interface SerasaReport {
  facts: {
    inquiryCompanyResponse?: {
      results: unknown[];
      quantity: {
        actual: number;
        bankActual: number;
      };
    };
  };
  score: SerasaScore;
  partner?: { PartnerResponse: { results: unknown[] } };
  director?: { DirectorResponse: { results: unknown[] } };
  reportName: string;
  negativeData: SerasaNegativeData;
  registration: SerasaRegistration;
}

interface CayenaApiResponse {
  results: CayenaResult[];
  analysis: {
    results: CayenaAnalysisResult[];
  };
  serasa?: {
    reports: SerasaReport[];
  };
  boa_vista?: number;
  quod_response_pj?: unknown[];
}

/**
 * Flattened response structure for workflow conditions
 * This makes it easier to reference values in conditions like:
 * {{ $cayena_agregado.scoreCayena }}
 */
export interface CayenaAgregadoResponse extends BureauResponse {
  // Document info
  cnpj: string;

  // Cayena scores
  scoreCayena: number;
  ratingCayena: string;

  // Boa Vista scores
  scoreBoaVista: number;
  ratingBoaVista: string;

  // Quod scores
  scoreQuod: number;
  ratingQuod: string;

  // Credit analysis
  suggestedLimit: number;
  suggestedTerm: string;
  hasTriggers: boolean;
  hasNegativeTriggers: boolean;
  triggersCount: number;
  negativeTriggersCount: number;

  // Serasa data (if available)
  serasaScore: number;
  serasaDefaultRate: string;
  serasaHasNegative: boolean;
  serasaNegativeCount: number;
  serasaNegativeBalance: number;

  // Company info
  companyName: string;
  companyStatus: string;
  companyCity: string;
  companyState: string;
  foundationDate: string;

  // Raw data for advanced conditions
  _raw: unknown;
}

/**
 * Get the Cayena API key from environment variables
 */
function getApiKey(): string {
  const apiKey = process.env.CAYENA_DATA_API_KEY;
  if (!apiKey) {
    throw new Error('CAYENA_AGREGADO_API_KEY environment variable is not set');
  }
  return apiKey;
}

/**
 * Call the Cayena Agregado API
 *
 * @param cnpj - The CNPJ to query (with or without formatting)
 * @returns Flattened bureau response for workflow conditions
 */
export async function callCayenaAgregado(cnpj: string): Promise<CayenaAgregadoResponse> {
  // Clean CNPJ (remove formatting)
  const cleanCnpj = cnpj.replace(/\D/g, '');

  if (cleanCnpj.length !== 14) {
    throw new Error(`Invalid CNPJ: must have 14 digits, got ${cleanCnpj.length}`);
  }

  const startTime = performance.now();

  try {
    const response = await fetch(CAYENA_API_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': getApiKey(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        cnpjs: [cleanCnpj],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(
        { status: response.status, error: errorText },
        'Cayena Agregado API error'
      );
      throw new Error(`Cayena API returned status ${response.status}: ${errorText}`);
    }

    const data: CayenaApiResponse = await response.json();
    const durationMs = Math.round(performance.now() - startTime);

    logger.info(
      { cnpj: cleanCnpj, durationMs },
      'Cayena Agregado API call completed'
    );

    // Flatten the response for easy access in conditions
    return flattenCayenaResponse(cleanCnpj, data);
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error(
      { cnpj: cleanCnpj, error: errorMessage, durationMs },
      'Cayena Agregado API call failed'
    );

    throw error;
  }
}

/**
 * Flatten the complex Cayena API response into a simple structure
 * for easy access in workflow conditions
 */
function flattenCayenaResponse(cnpj: string, data: CayenaApiResponse): CayenaAgregadoResponse {
  // Get main result (first CNPJ)
  const result = data.results?.[0];
  const analysis = data.analysis?.results?.[0];
  const serasaReport = data.serasa?.reports?.[0];

  // Calculate Serasa negative totals
  const negativeData = serasaReport?.negativeData;
  const serasaNegativeCount =
    (negativeData?.check?.summary?.count || 0) +
    (negativeData?.pefin?.summary?.count || 0) +
    (negativeData?.refin?.summary?.count || 0) +
    (negativeData?.notary?.summary?.count || 0) +
    (negativeData?.collectionRecords?.summary?.count || 0);

  const serasaNegativeBalance =
    (negativeData?.check?.summary?.balance || 0) +
    (negativeData?.pefin?.summary?.balance || 0) +
    (negativeData?.refin?.summary?.balance || 0) +
    (negativeData?.notary?.summary?.balance || 0) +
    (negativeData?.collectionRecords?.summary?.balance || 0);

  return {
    // Document info
    cnpj,

    // Cayena scores
    scoreCayena: result?.score_cayena ?? 0,
    ratingCayena: result?.rating_cayena ?? 'NA',

    // Boa Vista scores
    scoreBoaVista: result?.score_boa_vista ?? data.boa_vista ?? 0,
    ratingBoaVista: result?.rating_boa_vista ?? 'NA',

    // Quod scores
    scoreQuod: result?.score_quod ?? 0,
    ratingQuod: result?.rating_quod ?? 'NA',

    // Credit analysis
    suggestedLimit: analysis?.limit ?? 0,
    suggestedTerm: analysis?.term ?? '',
    hasTriggers: (analysis?.triggers?.length ?? 0) > 0,
    hasNegativeTriggers: (analysis?.negative_triggers?.length ?? 0) > 0,
    triggersCount: analysis?.triggers?.length ?? 0,
    negativeTriggersCount: analysis?.negative_triggers?.length ?? 0,

    // Serasa data
    serasaScore: serasaReport?.score?.score ?? 0,
    serasaDefaultRate: serasaReport?.score?.defaultRate ?? '',
    serasaHasNegative: serasaNegativeCount > 0,
    serasaNegativeCount,
    serasaNegativeBalance,

    // Company info from Serasa registration
    companyName: serasaReport?.registration?.companyName ?? '',
    companyStatus: serasaReport?.registration?.statusRegistration ?? '',
    companyCity: serasaReport?.registration?.address?.city ?? '',
    companyState: serasaReport?.registration?.address?.state ?? '',
    foundationDate: serasaReport?.registration?.foundationDate ?? '',

    // Raw data for advanced conditions
    _raw: data,
  };
}

