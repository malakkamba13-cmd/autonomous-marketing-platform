import type { Platform } from "@prisma/client";

/**
 * Connector interface implemented by every publishing integration
 * (WordPress, Facebook, Instagram, LinkedIn, Google Business Profile).
 *
 * Implementations must be idempotent: publishing the same external id twice
 * must not create duplicate posts.
 */
export interface PublishPayload {
  title?: string;
  body: string;
  caption?: string;
  hashtags?: string[];
  mediaUrls?: string[];
  link?: string;
}

export interface PublishResult {
  externalId: string;
  url?: string;
}

export interface Connector {
  readonly platform: Platform;
  publish(payload: PublishPayload, credentials: Record<string, string>): Promise<PublishResult>;
  refreshToken?(credentials: Record<string, string>): Promise<Record<string, string>>;
}

export abstract class BaseConnector implements Connector {
  abstract readonly platform: Platform;
  abstract publish(
    payload: PublishPayload,
    credentials: Record<string, string>,
  ): Promise<PublishResult>;

  protected joinHashtags(hashtags?: string[]): string {
    if (!hashtags?.length) return "";
    return hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  }
}
