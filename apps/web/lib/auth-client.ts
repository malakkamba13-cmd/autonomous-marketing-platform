"use client";

import { useSession } from "next-auth/react";

/**
 * Client-side session hook wrapper. Re-exported for ergonomic imports.
 */
export function useAuthSession() {
  return useSession();
}

export { signIn, signOut } from "next-auth/react";
