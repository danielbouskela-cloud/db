/**
 * Supabase Service Role Client
 *
 * This client bypasses RLS and should ONLY be used in:
 * - Server-side API routes that need elevated access
 * - Background jobs
 *
 * NEVER expose the service role key to the client.
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

let serviceRoleClient: ReturnType<typeof createClient<Database>> | null = null;

export function getServiceRoleClient() {
  if (serviceRoleClient) {
    return serviceRoleClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required'
    );
  }

  serviceRoleClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return serviceRoleClient;
}
