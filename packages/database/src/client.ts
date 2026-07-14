import { PrismaClient } from "@prisma/client";

/**
 * Singleton Prisma client with connection pooling and soft-delete helpers.
 * Uses a global singleton in development to avoid exhausting connections
 * across hot-reloads.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export type PrismaTransaction = Parameters<
  Parameters<PrismaClient["$transaction"]>[0]
>[0];

/**
 * Executes a function within a transaction and returns its result.
 */
export async function withTransaction<T>(
  fn: (tx: PrismaClient) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => fn(tx as unknown as PrismaClient));
}

export { PrismaClient };
export default prisma;
