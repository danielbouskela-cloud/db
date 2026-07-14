/**
 * Cayena Auth Client
 *
 * Client-side auth utilities.
 * Login is handled via server action to protect sensitive credentials.
 * Logout and token access are client-side.
 */

// ============================================
// CONSTANTS
// ============================================

export const AUTH_TOKEN_KEY = 'cayena_access_token';
export const AUTH_USER_KEY = 'cayena_user';

// ============================================
// TYPES
// ============================================

export interface AuthUser {
  email: string;
  displayName: string | null;
}

// ============================================
// STORAGE HELPERS
// ============================================

function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

// ============================================
// AUTH FUNCTIONS
// ============================================

/**
 * Logout - clears tokens from sessionStorage and cookies
 */
export function logout(): void {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_USER_KEY);
    deleteCookie(AUTH_TOKEN_KEY);
    deleteCookie(AUTH_USER_KEY);
  }
}

/**
 * Get current access token
 */
export function getAccessToken(): string | null {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem(AUTH_TOKEN_KEY) || getCookie(AUTH_TOKEN_KEY);
  }
  return null;
}

/**
 * Get current user from storage
 */
export function getCurrentUser(): AuthUser | null {
  if (typeof window !== 'undefined') {
    const userStr = sessionStorage.getItem(AUTH_USER_KEY) || getCookie(AUTH_USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

/**
 * Sync cookies to sessionStorage (call after login)
 * This ensures client-side reads are fast
 */
export function syncAuthToSession(): void {
  if (typeof window === 'undefined') return;

  const token = getCookie(AUTH_TOKEN_KEY);
  const user = getCookie(AUTH_USER_KEY);

  if (token) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  }
  if (user) {
    sessionStorage.setItem(AUTH_USER_KEY, user);
  }
}
