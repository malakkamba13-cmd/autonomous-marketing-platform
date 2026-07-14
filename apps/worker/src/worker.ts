import { logger, getEnv } from "@amp/config";
import { prisma } from "@amp/database";
import { startPublishWorker, type PublishJobData } from "@amp/publisher";
import { getConnector } from "@amp/connectors";

/**
 * Background worker.
 *
 * Consumes the BullMQ publish queue. For each job it resolves the connector
 * and credentials, performs an idempotent publish, and records the outcome.
 * Retries are handled by BullMQ with exponential backoff (see queue.ts).
 */

logger.info("worker starting", { redis: getEnv().REDIS_URL });

const worker = startPublishWorker(async (job) => {
  const data = job.data as PublishJobData;
  const publication = await prisma.publication.findUnique({
    where: { idempotencyKey: data.idempotencyKey },
  });
  if (!publication) throw new Error("Publication record missing");

  if (publication.status === "PUBLISHED") {
    logger.debug("already published, skipping", { idempotencyKey: data.idempotencyKey });
    return;
  }

  await prisma.publication.update({
    where: { id: publication.id },
    data: { status: "PROCESSING", attempts: { increment: 1 } },
  });

  const connector = getConnector(data.platform as never);
  const content = await prisma.content.findUnique({ where: { id: data.contentId } });
  if (!connector || !content) {
    throw new Error("Connector or content not found");
  }

  const orgConnector = data.connectorId
    ? await prisma.connector.findUnique({ where: { id: data.connectorId } })
    : null;

  try {
    const result = await connector.publish(
      {
        title: content.title,
        body: content.body ?? "",
        caption: content.caption ?? undefined,
        hashtags: content.hashtags,
        mediaUrls: [],
      },
      (orgConnector?.credentials as Record<string, string>) ?? {},
    );
    await prisma.publication.update({
      where: { id: publication.id },
      data: {
        status: "PUBLISHED",
        externalId: result.externalId,
        publishedUrl: result.url,
        publishedAt: new Date(),
      },
    });
    logger.info("published", { platform: data.platform, externalId: result.externalId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown";
    await prisma.publication.update({
      where: { id: publication.id },
      data: { status: "FAILED", lastError: message },
    });
    throw err; // let BullMQ retry
  }
});

worker.on("completed", (job) =>
  logger.debug("job completed", { jobId: job.id }),
);

process.on("SIGTERM", async () => {
  logger.info("worker shutting down");
  await worker.close();
  process.exit(0);
});
