import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Ambil token dari cookies
  const token = request.cookies.get('token')?.value;

  // 2. Cek apakah user sedang mengakses rute /dashboard (dan sub-rutenya)
  const isDashboardRoute = request.nextUrl.pathname.startsWith('/dashboard');

  // Token presence only protects routes from unauthenticated navigation;
  // the API remains responsible for validating whether a token is still active.
  if (isDashboardRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

// Menentukan di rute mana saja middleware ini dijalankan
export const config = {
  matcher: ['/dashboard/:path*'],
};