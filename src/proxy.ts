import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  // Block access to dev-only routes in production
  if (process.env.NODE_ENV === 'production') {
    const devOnlyRoutes = ['/design-system', '/mockups'];
    const isDevOnlyRoute = devOnlyRoutes.some((route) =>
      request.nextUrl.pathname.startsWith(route)
    );

    if (isDevOnlyRoute) {
      return NextResponse.rewrite(new URL('/404', request.url));
    }
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
