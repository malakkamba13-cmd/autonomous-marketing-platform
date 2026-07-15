import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "@amp/database";
import { z } from "zod";
import type { Role } from "@prisma/client";

/**
 * Auth.js v5 (NextAuth) configuration.
 *
 * Strategies:
 *  - Credentials (email + password) for local accounts.
 *  - Google OAuth for social sign-in; first sign-in auto-provisions a user
 *    and a personal organization.
 *
 * The session callback attaches `userId`, `role`, and `organizationId` so
 * downstream code can enforce multi-tenant isolation and RBAC without extra
 * database round-trips.
 */

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: Role;
      organizationId: string;
    } & DefaultSession["user"];
  }
  interface User {
    role: Role;
    organizationId: string;
  }
}

export const authConfig = {
  trustHost: true,
  // Auth.js v5 reads the JWT secret from AUTH_SECRET (or the legacy
  // NEXTAUTH_SECRET). Accept both so the secret resolves regardless of which
  // name the environment exposes. NEXTAUTH_SECRET is the var set in Vercel
  // production; AUTH_SECRET is the Auth.js v5 default naming (safe fallback).
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: "jwt" as const },
  pages: {
    signIn: "/login",
    verifyRequest: "/verify-request",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
          include: {
            memberships: {
              where: { status: "ACTIVE" },
              orderBy: { joinedAt: "asc" },
              take: 1,
            },
          },
        });
        if (!user || !user.passwordHash) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        const membership = user.memberships[0];
        if (!membership) return null;

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          image: user.imageUrl ?? undefined,
          role: membership.role,
          organizationId: membership.organizationId,
        };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await provisionGoogleUser(user.email, user.name ?? undefined, user.image ?? undefined);
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
        token.organizationId = user.organizationId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.uid) {
        session.user.id = token.uid as string;
        session.user.role = token.role as Role;
        session.user.organizationId = token.organizationId as string;
      }
      return session;
    },
  },
} satisfies Parameters<typeof NextAuth>[0];

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

/**
 * Ensures a user created via Google OAuth has an account + personal org.
 */
async function provisionGoogleUser(
  email: string,
  name?: string,
  image?: string,
): Promise<void> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return;

  const slug = email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
  await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: `${name ?? email}'s Organization`,
        slug: `${slug}-${Date.now().toString(36)}`,
        plan: "FREE",
        planStatus: "TRIALING",
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });
    await tx.user.create({
      data: {
        email,
        name,
        imageUrl: image,
        emailVerifiedAt: new Date(),
        memberships: {
          create: { organizationId: org.id, role: "OWNER", status: "ACTIVE" },
        },
      },
    });
  });
}

// Lightweight password verification (bcrypt-compatible). Resolved lazily to
// avoid a hard dependency at module load time.
async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  const bcrypt = await import("bcryptjs").catch(() => null);
  if (!bcrypt) {
    // Fallback: constant-time compare against a precomputed env hash is not
    // available; require bcryptjs in the runtime. During dev without the dep
    // we fail closed (return false) to avoid accepting any password.
    return false;
  }
  return bcrypt.compare(plain, hash);
}

export type AuthSession = Awaited<ReturnType<typeof auth>>;
