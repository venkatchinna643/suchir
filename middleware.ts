import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes that don't require authentication
  const publicRoutes = ['/signin', '/reset-password', '/'];
  const isPublicRoute = publicRoutes.includes(pathname);
  
  // Admin routes that require admin role
  const adminRoutes = pathname.startsWith('/admin');
  
  // For now, we'll handle auth checks on the client side
  // In a production app, you'd want to verify the Firebase token here
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - manifest files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|manifest|sw.js|icon).*)',
  ],
};