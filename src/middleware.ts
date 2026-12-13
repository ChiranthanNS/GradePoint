/**
 * Security Middleware
 * Developed by: Wisdom Greatness
 * 
 * NOTE: This middleware is NOT compatible with Cloudflare Pages static export.
 * Security headers are handled via public/_headers file for Cloudflare deployment.
 * This file is kept for local development and other hosting platforms.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Skip middleware when building for static export
  if (process.env.NEXT_PUBLIC_BUILD_MODE === 'static') {
    return NextResponse.next();
  }

  const response = NextResponse.next();

  // Add security headers
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Add custom header with developer info
  response.headers.set('X-Developed-By', 'Wisdom Greatness');
  response.headers.set('X-Application', 'GradePoint VVCE Calculator');

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
