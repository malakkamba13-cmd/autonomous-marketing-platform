import Fastify from "fastify";
import cors from "@fastify/cors";
import { getEnv, logger } from "@amp/config";
import { pingDatabase } from "@amp/database";
import { auth } from "@amp/auth";

/**
 * API server.
 *
 * Hosts REST endpoints for the platform. Authentication is delegated to
 * Auth.js via the `auth()` handler mounted at /api/auth. Health and brand
 * scan endpoints demonstrate the multi-tenant, RBAC-aware service layer.
 */

const app = Fastify({ logger: false });

await app.register(cors, { origin: true, credentials: true });

// Auth.js handler (NextAuth is framework-agnostic for its route handler).
app.all("/api/auth/*", async (request, reply) => {
  const { handlers } = await import("@amp/auth");
  const url = new URL(request.url, `http://${request.headers.host}`);
  const method = request.method;
  const req = new Request(url.toString(), {
    method,
    headers: request.headers as unknown as HeadersInit,
    body: method === "GET" ? undefined : (request.body as BodyInit),
  });
  const res = await handlers[method.toLowerCase() as "get" | "post"](req);
  reply.status(res.status);
  res.headers.forEach((v, k) => reply.header(k, v));
  const body = await res.text();
  return reply.send(body);
});

app.get("/api/health", async () => {
  const db = await pingDatabase();
  return {
    status: db.ok ? "ok" : "degraded",
    db,
    time: new Date().toISOString(),
  };
});

// Protected example: requires a valid session.
app.get("/api/me", async (request, reply) => {
  const session = await auth();
  if (!session?.user) {
    reply.code(401);
    return { error: "Unauthorized" };
  }
  return {
    id: session.user.id,
    role: session.user.role,
    organizationId: session.user.organizationId,
    email: session.user.email,
  };
});

// Brand scan trigger (Phase 2). Validates input and enqueues a scan.
app.post<{ Body: { url: string; brandBrainId?: string } }>(
  "/api/brand-scan",
  async (request, reply) => {
    const session = await auth();
    if (!session?.user) {
      reply.code(401);
      return { error: "Unauthorized" };
    }
    const url = request.body?.url;
    if (!url || !/^https?:\/\//.test(url)) {
      reply.code(422);
      return { error: "Valid URL is required" };
    }
    const { brandBrainService } = await import("@amp/brand-brain");
    let brandBrainId = request.body.brandBrainId;
    if (!brandBrainId) {
      const created = await (
        await import("@amp/database")
      ).prisma.brandBrain.create({
        data: {
          organizationId: session.user.organizationId,
          name: "New Brand",
          status: "DRAFT",
        },
      });
      brandBrainId = created.id;
    }
    // Fire and forget; client polls status.
    brandBrainService
      .scan(brandBrainId, url)
      .catch((err) => logger.error("scan failed", { error: String(err) }));
    return { brandBrainId, status: "RUNNING" };
  },
);

const port = getEnv().PORT;
app.listen({ port, host: "0.0.0.0" }).then(() => {
  logger.info(`API listening on :${port}`);
});
