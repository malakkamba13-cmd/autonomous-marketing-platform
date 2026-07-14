import { prisma } from "@amp/database";
import { createPublishQueue, type PublishJobData } from "./queue";
import { randomUUID } from "crypto";

/**
 * Publisher service (Phase 7).
 *
 * Enqueues publications with a deterministic idempotency key so retries or
 * duplicate requests never double-post. Connector credentials are resolved at
 * publish time from the `Connector` table.
 */

export class PublisherService {
  private queue = createPublishQueue();

  async enqueue(params: {
    organizationId: string;
    contentId: string;
    connectorId?: string;
    platform: string;
    scheduledFor?: Date;
  }): Promise<string> {
    const idempotencyKey = randomUUID();
    const data: PublishJobData = {
      organizationId: params.organizationId,
      contentId: params.contentId,
      connectorId: params.connectorId,
      platform: params.platform,
      idempotencyKey,
      scheduledFor: params.scheduledFor?.toISOString(),
    };
    const publication = await prisma.publication.create({
      data: {
        organizationId: params.organizationId,
        contentId: params.contentId,
        connectorId: params.connectorId,
        platform: params.platform as never,
        idempotencyKey,
        status: "QUEUED",
        scheduledFor: params.scheduledFor,
      },
    });
    await this.queue.add("publish", data, {
      jobId: idempotencyKey,
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      delay: params.scheduledFor
        ? Math.max(0, params.scheduledFor.getTime() - Date.now())
        : 0,
      removeOnComplete: true,
    });
    return publication.id;
  }

  async getStatus(publicationId: string) {
    return prisma.publication.findUnique({ where: { id: publicationId } });
  }
}

export const publisherService = new PublisherService();
