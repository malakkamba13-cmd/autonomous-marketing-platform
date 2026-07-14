import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { getEnv } from "@amp/config/env";

/**
 * Next.js middleware enforcing authentication and route protection.
 *
 * Public routes (login, signup, api/auth/*, static assets, health) bypass
 * auth. Everything else requires a valid session token, otherwise the
 * request is redirected to /login with a `callbackUrl`.
 */

const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/verify-request",
  "/invite",
  "/health",
  "/api/auth",
  "/api/signup",
  "/api/health",
  "/_next",
  "/favicon.ico",
];

export async function authMiddleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (isPublic) return NextResponse.next();

  const token = await getToken({
    req,
    secret: getEnv().NEXTAUTH_SECRET,
    salt: "authjs.session-token",
  });

  if (!token) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
