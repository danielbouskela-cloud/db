'use server';

/**
 * Auth Server Actions
 *
 * Handles authentication with Cayena OAuth API.
 * Token is stored server-side to protect sensitive credentials.
 */

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { logger } from '@/lib/logger';

// ============================================
// CONSTANTS
// ============================================

const AUTH_API_URL = 'https://api-prod.cayena.io/authorization-server-web/oauth/token';
const AUTH_TOKEN_KEY = 'cayena_access_token';
const AUTH_USER_KEY = 'cayena_user';

// ============================================
// TYPES
// ============================================

interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  jti?: string;
}

interface UserProfile {
  email: string;
  displayName: string | null;
}

// ============================================
// LOGIN
// ============================================

/**
 * Login with email and password using Cayena OAuth API
 * Called from client, credentials stay on server
 */
export async function loginWithCayena(
  credentials: LoginCredentials
): Promise<ActionResult<UserProfile>> {
  try {
    const authToken = process.env.CAYENA_AUTH_TOKEN;

    if (!authToken) {
      logger.error({ context: 'loginWithCayena' }, 'CAYENA_AUTH_TOKEN not configured');
      return { success: false, error: 'Erro de configuração do servidor' };
    }

    const formData = new FormData();
    formData.append('grant_type', 'password');
    formData.append('username', credentials.email);
    formData.append('password', credentials.password);
    formData.append('scope', 'web');

    const response = await fetch(AUTH_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 400 || response.status === 401) {
        return { success: false, error: 'Email ou senha inválidos' };
      }
      logger.error(
        { context: 'loginWithCayena', status: response.status },
        'Cayena API error'
      );
      return { success: false, error: 'Erro ao fazer login. Tente novamente.' };
    }

    const data: AuthTokenResponse = await response.json();

    // Create user profile
    const user: UserProfile = {
      email: credentials.email,
      displayName: credentials.email.split('@')[0],
    };

    // Store in cookies for server-side auth checks
    const cookieStore = await cookies();
    const maxAge = data.expires_in || 86400; // Default 1 day

    cookieStore.set(AUTH_TOKEN_KEY, data.access_token, {
      httpOnly: false, // Client needs to read it for sessionStorage sync
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge,
      path: '/',
    });

    cookieStore.set(AUTH_USER_KEY, JSON.stringify(user), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge,
      path: '/',
    });

    return { success: true, data: user };
  } catch (error) {
    logger.error({ error, context: 'loginWithCayena' }, 'Unexpected error during login');
    return { success: false, error: 'Erro de conexão. Verifique sua internet.' };
  }
}

// ============================================
// GET CURRENT USER (Server-side)
// ============================================

/**
 * Get the currently authenticated user from cookies (server-side)
 * Returns null if not authenticated
 */
export async function getCurrentUser(): Promise<ActionResult<UserProfile | null>> {
  try {
    const cookieStore = await cookies();
    const userCookie = cookieStore.get(AUTH_USER_KEY)?.value;

    if (!userCookie) {
      return { success: true, data: null };
    }

    const user = JSON.parse(userCookie) as UserProfile;
    return { success: true, data: user };
  } catch {
    return { success: true, data: null };
  }
}

// ============================================
// SIGN OUT (Server-side)
// ============================================

/**
 * Sign out by clearing auth cookies (server-side)
 */
export async function signOut(): Promise<ActionResult<null>> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_TOKEN_KEY);
    cookieStore.delete(AUTH_USER_KEY);
    return { success: true, data: null };
  } catch {
    return { success: false, error: 'Erro ao sair' };
  }
}

/**
 * Sign out and redirect to login page
 */
export async function signOutAndRedirect(): Promise<never> {
  await signOut();
  redirect('/login');
}
