import { NextRequest, NextResponse } from 'next/server';
import { getSecurityHeaders } from '@/lib/security/headers';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const isApi = request.nextUrl.pathname.startsWith('/api/') || request.nextUrl.pathname.startsWith('/auth/');
  const isHttps =
    request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https';

  const secHeaders = getSecurityHeaders({ isApi, isHttps });
  for (const [key, value] of Object.entries(secHeaders)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.png|icons/|brand/|og-image.png).*)'],
};
