/**
 * Bureau Registry
 * Central registry for all bureau integrations
 *
 * This module provides a unified interface for calling different credit bureaus.
 * Each bureau has its own client implementation that handles API calls and
 * response transformation.
 */

import { logger } from '@/lib/logger';
import type { BureauResponse } from '../types';
import { getMockBureauResponse } from '../mock-bureaus';
import { callCayenaAgregado } from './cayena-agregado';

/**
 * Bureau client function signature
 * Takes input context (e.g., CNPJ) and returns bureau response
 */
type BureauClient = (context: Record<string, unknown>) => Promise<BureauResponse>;

/**
 * Registry of real bureau clients
 * Key is the bureau ID (matches database)
 */
const BUREAU_CLIENTS: Record<string, BureauClient> = {
  cayena_agregado: async (context) => {
    // Get CNPJ from context - check multiple possible field names
    const cnpj =
      context.cnpj ||
      context.CNPJ ||
      context.document ||
      context.documentNumber ||
      context.document_number;

    if (!cnpj || typeof cnpj !== 'string') {
      throw new Error('CNPJ is required in context for Cayena Agregado bureau');
    }

    return callCayenaAgregado(cnpj);
  },
};

/**
 * Check if a bureau has a real client implementation
 */
export function hasRealBureauClient(bureauId: string): boolean {
  return bureauId in BUREAU_CLIENTS;
}

/**
 * Get list of bureaus with real implementations
 */
export function getRealBureauIds(): string[] {
  return Object.keys(BUREAU_CLIENTS);
}

/**
 * Call a bureau and get the response
 *
 * For bureaus with real implementations, calls the actual API.
 * For bureaus without implementations, returns mock data.
 *
 * @param bureauId - The bureau identifier (e.g., 'cayena_agregado', 'serasa')
 * @param context - The execution context with input data (e.g., CNPJ)
 * @param useMock - Force use of mock data even for real bureaus (for testing)
 * @returns Bureau response data
 */
export async function callBureau(
  bureauId: string,
  context: Record<string, unknown>,
  useMock = false
): Promise<BureauResponse> {
  const startTime = performance.now();

  try {
    // Use mock if explicitly requested or if no real client exists
    if (useMock || !hasRealBureauClient(bureauId)) {
      logger.debug({ bureauId, useMock }, 'Using mock bureau response');
      return getMockBureauResponse(bureauId);
    }

    // Call the real bureau client
    logger.info({ bureauId }, 'Calling real bureau API');
    const client = BUREAU_CLIENTS[bureauId];
    const response = await client(context);

    const durationMs = Math.round(performance.now() - startTime);
    logger.info({ bureauId, durationMs }, 'Bureau API call completed');

    return response;
  } catch (error) {
    const durationMs = Math.round(performance.now() - startTime);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error(
      { bureauId, error: errorMessage, durationMs },
      'Bureau API call failed'
    );

    // Re-throw the error - the engine will handle it
    throw error;
  }
}

// Re-export individual bureau clients for direct use
export { callCayenaAgregado } from './cayena-agregado';
export type { CayenaAgregadoResponse } from './cayena-agregado';

