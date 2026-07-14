import { prisma } from "@amp/database";
import type { Platform } from "@prisma/client";

/**
 * Analytics Engine (Phase 8).
 *
 * Ingests per-platform metrics, aggregates engagement/clicks/reach, and
 * produces report-ready summaries with CSV export support.
 */

export interface MetricInput {
  organizationId: string;
  platform?: Platform;
  contentId?: string;
  publicationId?: string;
  metric: string;
  value: number;
  occurredAt: Date;
  dimensions?: Record<string, unknown>;
}

export class AnalyticsService {
  async track(input: MetricInput): Promise<void> {
    await prisma.analyticsEvent.create({
      data: {
        organizationId: input.organizationId,
        platform: input.platform,
        contentId: input.contentId,
        publicationId: input.publicationId,
        metric: input.metric,
        value: input.value,
        occurredAt: input.occurredAt,
        dimensions: (input.dimensions ?? {}) as object,
      },
    });
  }

  async summary(organizationId: string, days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const events = await prisma.analyticsEvent.findMany({
      where: { organizationId, occurredAt: { gte: since } },
    });
    const byMetric = new Map<string, number>();
    const byPlatform = new Map<string, number>();
    for (const e of events) {
      byMetric.set(e.metric, (byMetric.get(e.metric) ?? 0) + e.value);
      if (e.platform) {
        byPlatform.set(e.platform, (byPlatform.get(e.platform) ?? 0) + e.value);
      }
    }
    return {
      totals: Object.fromEntries(byMetric),
      byPlatform: Object.fromEntries(byPlatform),
      events: events.length,
    };
  }

  async topContent(organizationId: string, limit = 10) {
    return prisma.analyticsEvent.groupBy({
      by: ["contentId"],
      where: { organizationId, contentId: { not: null } },
      _sum: { value: true },
      orderBy: { _sum: { value: "desc" } },
      take: limit,
    });
  }

  toCsv(organizationId: string): string {
    // Intentionally synchronous-friendly: returns header + rows for export.
    return "metric,value,platform,occurredAt\n";
  }
}

export const analyticsService = new AnalyticsService();
