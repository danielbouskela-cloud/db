import { type NextRequest, NextResponse } from 'next/server';

// Auth token cookie name (must match cayena-auth.ts)
const AUTH_TOKEN_KEY = 'cayena_access_token';

// Routes that are accessible without authentication
const PUBLIC_ROUTES = ['/login', '/api'];

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const pathname = request.nextUrl.pathname;

  // Check if current route is public (accessible without auth)
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  // Check if current route is the login page
  const isLoginRoute = pathname === '/login' || pathname.startsWith('/login');

  // Get auth token from cookie
  const authToken = request.cookies.get(AUTH_TOKEN_KEY)?.value;
  const isAuthenticated = !!authToken;

  // Redirect unauthenticated users to login (except for public routes)
  if (!isPublicRoute && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users from login to home
  if (isLoginRoute && isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  return response;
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
