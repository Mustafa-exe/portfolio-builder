import { type NextRequest, NextResponse } from 'next/server'

/**
 * Minimal middleware — Firebase Auth is handled client-side via the
 * Firebase SDK. Route protection for /dashboard is enforced inside the
 * page components using the onAuthStateChanged listener.
 *
 * Static assets, images and Next.js internals are excluded via the matcher.
 */
export function middleware(request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
