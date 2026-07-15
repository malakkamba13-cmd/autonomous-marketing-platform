import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * Next.js middleware enforcing authentication and route protection.
 *
 * Public routes (login, signup, api/auth/*, static assets, health) bypass
 * auth. Everything else requires a valid session token, otherwise the
 * request is redirected to /login with a `callbackUrl`.
 *
 * Runs on the Edge Runtime, so it must stay free of Node-only imports
 * (no prisma, bcrypt, fs, node:crypto). getToken from next-auth/jwt is
 * Edge-safe (jose + @panva/hkdf).
 */

const PUBLIC_PATHS = [
  "/",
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

  // Auth.js v5 reads the JWT secret from AUTH_SECRET (or the legacy
  // NEXTAUTH_SECRET). Resolve from either so the Edge middleware does not
  // 500 with `MissingSecret` when only one name is present in the environment.
  // Env vars are read via process.env (statically referenced so Next inlines
  // them for the Edge runtime) — never via the Zod getEnv() validator, which
  // requires the full schema (DATABASE_URL, etc.) and is unavailable here.
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;

  // The session cookie is issued as `__Secure-authjs.session-token` over HTTPS
  // and `authjs.session-token` over HTTP. The `salt` must equal the cookie
  // name Auth.js used when encrypting the token (it feeds the key derivation),
  // so match it to the request protocol (v5 cookie naming).
  const secure = req.nextUrl.protocol === "https:";
  const cookieName = secure
    ? "__Secure-authjs.session-token"
    : "authjs.session-token";
  let token: unknown;
  try {
    token = await getToken({
      req,
      secret,
      secureCookie: secure,
      salt: cookieName,
    });
  } catch (err) {
    // Safe diagnostic only: never log secret values. Surface the error type
    // and whether a secret env var is present so the real cause is observable.
    console.error("[middleware] getToken failed", {
      error: err instanceof Error ? err.name : String(err),
      hasNEXTAUTH_SECRET: Boolean(process.env.NEXTAUTH_SECRET),
      hasAUTH_SECRET: Boolean(process.env.AUTH_SECRET),
    });
    throw err;
  }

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
