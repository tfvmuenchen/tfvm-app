import { NextResponse, type NextRequest } from 'next/server'

/**
 * Proxies October's own paths to the CMS. This replaces `rewrites()` in `next.config.ts`,
 * whose destinations are fixed at build time; here `CMS_ORIGIN` is read per request, so
 * one image works against any CMS address.
 */
export function middleware(request: NextRequest) {
  const cmsOrigin = process.env.CMS_ORIGIN ?? 'http://localhost:8080'
  const { pathname, search } = request.nextUrl

  return NextResponse.rewrite(new URL(`${pathname}${search}`, cmsOrigin))
}

export const config = {
  runtime: 'nodejs',
  matcher: [
    '/api/:path*',
    '/adm',
    '/adm/:path*',
    '/dynamic/:path*',
    '/public/:path*',
    '/storage/:path*',
  ],
}
