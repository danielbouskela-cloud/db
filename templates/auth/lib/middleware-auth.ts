/**
 * Auth Middleware Utilities
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/lib/supabase/middleware-auth.ts
 * 2. Update your middleware.ts to use these utilities
 * 3. Configure PROTECTED_ROUTES and PUBLIC_ONLY_ROUTES for your app
 *
 * Example middleware.ts usage:
 * ```ts
 * import { updateSession } from '@/lib/supabase/middleware';
 * import { protectRoutes } from '@/lib/supabase/middleware-auth';
 *
 * export async function middleware(request: NextRequest) {
 *   // First, refresh the session
 *   const response = await updateSession(request);
 *
 *   // Then, protect routes (optional)
 *   return await protectRoutes(request, response);
 * }
 * ```
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// ============================================
// CONFIGURATION
// ============================================

/**
 * Routes that require authentication
 * Users will be redirected to LOGIN_REDIRECT if not authenticated
 */
export const PROTECTED_ROUTES = [
  '/dashboard',
  '/profile',
  '/settings',
  // Add more protected routes here
];

/**
 * Routes only accessible to unauthenticated users
 * Authenticated users will be redirected to AUTH_REDIRECT
 */
export const PUBLIC_ONLY_ROUTES = [
  '/login',
  '/signup',
  '/forgot-password',
];

/**
 * Where to redirect unauthenticated users
 */
export const LOGIN_REDIRECT = '/login';

/**
 * Where to redirect authenticated users (from public-only pages)
 */
export const AUTH_REDIRECT = '/dashboard';

// ============================================
// MIDDLEWARE HELPER
// ============================================

/**
 * Protect routes based on authentication status
 * Call this after updateSession in your middleware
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
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isPublicOnlyRoute = PUBLIC_ONLY_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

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
    // Save the intended destination for redirect after login
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Public-only route but authenticated -> redirect to dashboard
  if (isPublicOnlyRoute && user) {
    return NextResponse.redirect(new URL(AUTH_REDIRECT, request.url));
  }

  return response;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if a path is a protected route
 */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

/**
 * Check if a path is public-only
 */
export function isPublicOnlyPath(pathname: string): boolean {
  return PUBLIC_ONLY_ROUTES.some((route) => pathname.startsWith(route));
}


