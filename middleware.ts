import { NextRequest, NextResponse } from "next/server";

// Public paths that don't need auth
const PUBLIC_PATHS = ["/", "/login", "/api/auth"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths and static assets
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(png|jpg|svg|ico|webp)$/)
  ) {
    return NextResponse.next();
  }

  // API routes handle their own auth via Bearer token
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // For page routes: let client-side auth handle redirect
  // (Firebase auth state is client-only; we rely on useAuth hook)
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
