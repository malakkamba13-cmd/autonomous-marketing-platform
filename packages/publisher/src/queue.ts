import { Queue, Worker, type Job } from "bullmq";
import { getEnv, logger } from "@amp/config";
import { Redis } from "ioredis";

/**
 * BullMQ setup for background publishing. Idempotency keys prevent double
 * publishes when a job is retried. Connection uses ioredis pointed at the
 * Redis service from docker-compose.
 */

export const PUBLISH_QUEUE = "publish";

function redisConnection() {
  const env = getEnv();
  return new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    password: env.REDIS_PASSWORD,
  });
}

export function createPublishQueue(): Queue {
  return new Queue(PUBLISH_QUEUE, { connection: redisConnection() });
}

export interface PublishJobData {
  organizationId: string;
  contentId: string;
  connectorId?: string;
  platform: string;
  idempotencyKey: string;
  scheduledFor?: string;
}

/** Registers a worker that runs the provided handler for each publish job. */
export function startPublishWorker(
  handler: (job: Job<PublishJobData>) => Promise<void>,
): Worker {
  const worker = new Worker<PublishJobData>(PUBLISH_QUEUE, handler, {
    connection: redisConnection(),
    concurrency: 4,
  });
  worker.on("failed", (job, err) => {
    logger.error("publish job failed", {
      jobId: job?.id,
      error: err.message,
    });
  });
  return worker;
}
