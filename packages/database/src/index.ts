export { prisma, withTransaction, PrismaClient } from "./client";
export type { PrismaTransaction } from "./client";

import { prisma } from "./client";

/**
 * Soft-delete helper. Every tenant-scoped model carries `deletedAt`.
 * Use this instead of `delete` for auditability and recovery.
 */
export async function softDelete(
  model: string,
  where: Record<string, unknown>,
): Promise<void> {
  const delegate = (prisma as unknown as Record<string, any>)[model];
  if (!delegate?.update) {
    throw new Error(`Model ${String(model)} does not support soft delete`);
  }
  await delegate.update({ where, data: { deletedAt: new Date() } });
}

/**
 * Returns a Prisma `where` clause fragment that excludes soft-deleted rows.
 */
export function notDeleted() {
  return { deletedAt: null };
}

/**
 * Health check used by the /health endpoint and Docker HEALTHCHECK.
 */
export async function pingDatabase(): Promise<{ ok: boolean; latencyMs: number }> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true, latencyMs: Date.now() - start };
  } catch {
    return { ok: false, latencyMs: Date.now() - start };
  }
}
