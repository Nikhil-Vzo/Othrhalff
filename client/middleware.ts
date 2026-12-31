import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { compatibilitySlug } from './src/seo/compatibility';

export function middleware(request: NextRequest) {
  // Preserve shared links when only the canonical slug is pre-rendered.
  const path = request.nextUrl.pathname;
  const pair = path.match(/^\/compatibility\/([ie][ns][tf][jp])-and-([ie][ns][tf][jp])$/i);
  if (pair) {
    const canonical = '/compatibility/' + compatibilitySlug(pair[1], pair[2]);
    if (path !== canonical) {
      const url = request.nextUrl.clone();
      url.pathname = canonical;
      return NextResponse.redirect(url, 308);
    }
  }

  if (path !== path.toLowerCase() && (
    /^\/(campus|tea)\/[a-zA-Z0-9-]+$/.test(path) || /^\/vibe\/[ie][ns][tf][jp]$/i.test(path)
  )) {
    const url = request.nextUrl.clone();
    url.pathname = path.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  // Legacy shared quiz links used uppercase codes in the query string.
  if (request.nextUrl.pathname === '/vibe') {
    const code = request.nextUrl.searchParams.get('type')?.toLowerCase();
    if (code && /^[ie][ns][tf][jp]$/.test(code)) {
      const url = request.nextUrl.clone();
      url.pathname = '/vibe/' + code;
      url.searchParams.delete('type');
      return NextResponse.redirect(url, 308);
    }
  }

  // Never enforce maintenance mode on local development
  const isLocalhost = request.nextUrl.hostname === 'localhost' || request.nextUrl.hostname === '127.0.0.1';
  if (isLocalhost) {
    return NextResponse.next();
  }

  const maintenanceMode = process.env.MAINTENANCE_MODE === 'true' || process.env.NEXT_PUBLIC_MAINTENANCE_MODE === 'true';

  if (maintenanceMode) {
    const { pathname } = request.nextUrl;

    // Allow internal Next.js resources, static assets, API endpoints, and the maintenance page itself
    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.startsWith('/static') ||
      pathname === '/maintenance' ||
      pathname.includes('.') // matches favicon.ico, images, fonts, etc.
    ) {
      return NextResponse.next();
    }

    // Redirect to /maintenance
    const url = request.nextUrl.clone();
    url.pathname = '/maintenance';
    return NextResponse.redirect(url);
  }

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
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
