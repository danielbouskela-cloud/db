/**
 * Auth Middleware Utilities for OMS
 *
 * Protects routes based on authentication status.
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// ============================================
// CONFIGURATION
// ============================================

/**
 * Routes that require authentication
 * All routes under (protected) group
 */
export const PROTECTED_ROUTES = ['/pedidos', '/clientes', '/vendedores', '/produtos', '/usuarios'];

/**
 * Routes only accessible to unauthenticated users
 */
export const PUBLIC_ONLY_ROUTES = ['/login'];

/**
 * Where to redirect unauthenticated users
 */
export const LOGIN_REDIRECT = '/login';

/**
 * Where to redirect authenticated users (from login page)
 */
export const AUTH_REDIRECT = '/pedidos';

// ============================================
// MIDDLEWARE HELPER
// ============================================

/**
 * Protect routes based on authentication status
 */
export async function protectRoutes(
  request: NextRequest,
  response: NextResponse
): Promise<NextResponse> {
  const pathname = request.nextUrl.pathname;

  // Skip if Supabase is not configured
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return response;
  }

  // Check if path matches protected or public-only routes
  const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
  const isPublicOnlyRoute = PUBLIC_ONLY_ROUTES.some((route) => pathname.startsWith(route));

  // If route doesn't need protection, skip
  if (!isProtectedRoute && !isPublicOnlyRoute) {
    return response;
  }

  // Create Supabase client to check auth
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protected route but not authenticated -> redirect to login
  if (isProtectedRoute && !user) {
    const loginUrl = new URL(LOGIN_REDIRECT, request.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Public-only route but authenticated -> redirect to main page
  if (isPublicOnlyRoute && user) {
    return NextResponse.redirect(new URL(AUTH_REDIRECT, request.url));
  }

  return response;
}
