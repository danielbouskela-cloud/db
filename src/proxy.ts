import { updateSession } from '@/lib/supabase/middleware';
import { protectRoutes } from '@/lib/supabase/middleware-auth';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Routes that should only be accessible in development
 * These are blocked in production to prevent access to internal tools
 */
const DEV_ONLY_ROUTES = ['/design-system', '/mockups'];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Block development-only routes in production
  if (process.env.NODE_ENV === 'production') {
    const isDevOnlyRoute = DEV_ONLY_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isDevOnlyRoute) {
      return NextResponse.rewrite(new URL('/404', request.url));
    }
  }

  // Refresh Supabase session
  const response = await updateSession(request);

  // Protect routes based on authentication
  return await protectRoutes(request, response);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images in public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
