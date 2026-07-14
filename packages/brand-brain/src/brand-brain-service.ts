import { prisma } from "@amp/database";
import { logger } from "@amp/config";
import { WebsiteCrawler, buildBrandScanResult } from "@amp/crawler";
import { overallConfidence } from "./confidence";
import type { BrandScanResult } from "@amp/shared";

/**
 * Brand Brain service.
 *
 * Orchestrates the crawler + extractors to produce a source-attributed,
 * editable business profile stored in the `BrandBrain` table. Supports
 * incremental edits that are recorded in `BrandBrainEdit` for the AI learning
 * loop (Phase 11).
 */

export class BrandBrainService {
  /** Runs a full scan for a brand brain record. */
  async scan(brandBrainId: string, url: string): Promise<BrandScanResult> {
    const brand = await prisma.brandBrain.findUnique({
      where: { id: brandBrainId },
      select: { organizationId: true },
    });
    if (!brand) throw new Error("BrandBrain not found");
    const organizationId = brand.organizationId;

    await prisma.brandBrain.update({
      where: { id: brandBrainId },
      data: { status: "RUNNING", updatedAt: new Date() },
    });
    await prisma.scanJob.create({
      data: {
        brandBrainId,
        organizationId,
        url,
        status: "RUNNING",
        startedAt: new Date(),
        currentStep: "crawling",
      },
    });

    try {
      const crawler = new WebsiteCrawler({ maxPages: 20 });
      const pages = await crawler.crawlBrandPages(url);
      const result = buildBrandScanResult(pages);

      const confidence = overallConfidence(result);
      await prisma.brandBrain.update({
        where: { id: brandBrainId },
        data: {
          websiteUrl: url,
          businessName: result.businessName?.value,
          phone: result.phone?.value,
          email: result.email?.value,
          address: result.address?.value,
          services: result.services as object,
          serviceAreas: result.serviceAreas as object,
          reviews: result.reviews as object,
          socialLinks: result.socialLinks as object,
          logoUrl: result.logoUrl?.value,
          brandColors: result.brandColors as object,
          typography: result.typography as object,
          voiceTone: result.voiceTone?.value,
          confidenceScores: this.scoreMap(result, confidence),
          status: "COMPLETED",
          updatedAt: new Date(),
        },
      });
      logger.info("brand scan completed", { brandBrainId, pages: pages.length, confidence });
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "unknown error";
      await prisma.brandBrain.update({
        where: { id: brandBrainId },
        data: { status: "FAILED", updatedAt: new Date() },
      });
      logger.error("brand scan failed", { brandBrainId, error: message });
      throw err;
    }
  }

  /** Applies a manual/AI edit and records it for the learning loop. */
  async editField(params: {
    brandBrainId: string;
    userId: string;
    field: string;
    newValue: unknown;
    source?: "MANUAL" | "AI" | "IMPORT";
    confidence?: number;
  }): Promise<void> {
    const existing = await prisma.brandBrain.findUnique({
      where: { id: params.brandBrainId },
    });
    if (!existing) throw new Error("BrandBrain not found");
    const oldValue = (existing as unknown as Record<string, unknown>)[params.field];

    await prisma.$transaction([
      prisma.brandBrain.update({
        where: { id: params.brandBrainId },
        data: {
          [params.field]: params.newValue,
          version: { increment: 1 },
          updatedAt: new Date(),
        } as Record<string, unknown>,
      }),
      prisma.brandBrainEdit.create({
        data: {
          brandBrainId: params.brandBrainId,
          userId: params.userId,
          field: params.field,
          oldValue: oldValue as object,
          newValue: params.newValue as object,
          source: params.source ?? "MANUAL",
          confidence: params.confidence ?? 1,
        },
      }),
    ]);
  }

  private scoreMap(result: BrandScanResult, overall: number) {
    return {
      overall,
      businessName: result.businessName?.confidence,
      phone: result.phone?.confidence,
      email: result.email?.confidence,
      logoUrl: result.logoUrl?.confidence,
      brandColors: result.brandColors?.confidence,
    };
  }
}

export const brandBrainService = new BrandBrainService();
