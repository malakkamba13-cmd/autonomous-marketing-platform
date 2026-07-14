import type { FastifyInstance } from "fastify";
import { pingDatabase } from "@amp/database";
import { logger } from "@amp/config";

/**
 * Health check endpoint used by Docker HEALTHCHECK and load balancers.
 * Returns 200 when the database is reachable, 503 otherwise.
 */
export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get("/api/health", async (_req, reply) => {
    const db = await pingDatabase();
    const payload = {
      status: db.ok ? "ok" : "degraded",
      db: { ok: db.ok, latencyMs: db.latencyMs },
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
    if (db.ok) {
      reply.code(200).send(payload);
    } else {
      logger.error("health check failed", payload);
      reply.code(503).send(payload);
    }
  });
}
