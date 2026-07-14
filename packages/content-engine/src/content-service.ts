import { prisma } from "@amp/database";
import { completeJson, PROMPTS } from "@amp/ai";
import { z } from "zod";
import type { ContentType, Platform } from "@prisma/client";

/**
 * Content Engine (Phase 4).
 *
 * Generates platform-native content (Facebook, Instagram, LinkedIn, X,
 * Google Business, blogs, SEO pages, video scripts, carousels) grounded in
 * the Brand Brain. Each generation is versioned and stored on `Content`.
 */

const contentSchema = z.object({
  body: z.string(),
  caption: z.string().optional(),
  hashtags: z.array(z.string()).optional(),
  imagePrompts: z.array(z.string()).optional(),
  videoScript: z.string().optional(),
  carouselSlides: z.array(z.string()).optional(),
});

export class ContentService {
  async generate(params: {
    organizationId: string;
    brandBrainId: string;
    platform: Platform;
    type: ContentType;
    topic: string;
    calendarEventId?: string;
  }): Promise<string> {
    const brand = await prisma.brandBrain.findUnique({
      where: { id: params.brandBrainId },
    });
    if (!brand) throw new Error("BrandBrain not found");

    const prompt = PROMPTS.content;
    const result = await completeJson(
      {
        system: `${prompt.system}\nBrand voice: ${brand.voiceTone ?? "professional"}\nBrand: ${brand.name}`,
        prompt: `Platform: ${params.platform}\nFormat: ${params.type}\nTopic: ${params.topic}`,
        temperature: prompt.temperature,
      },
      (raw) => contentSchema.parse(JSON.parse(raw)),
    );

    const content = await prisma.content.create({
      data: {
        organizationId: params.organizationId,
        brandBrainId: params.brandBrainId,
        calendarEventId: params.calendarEventId,
        title: `${params.platform} — ${params.topic}`.slice(0, 200),
        type: params.type,
        platform: params.platform,
        status: "READY",
        body: result.body,
        caption: result.caption,
        hashtags: result.hashtags ?? [],
        imagePrompts: result.imagePrompts,
        videoScript: result.videoScript,
        carouselSlides: result.carouselSlides,
      },
    });
    return content.id;
  }

  async approve(contentId: string): Promise<void> {
    await prisma.content.update({
      where: { id: contentId },
      data: { status: "APPROVED" },
    });
  }
}

export const contentService = new ContentService();
