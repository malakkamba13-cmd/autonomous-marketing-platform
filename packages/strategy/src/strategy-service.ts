import { prisma } from "@amp/database";
import { completeJson } from "@amp/ai";
import { PROMPTS } from "@amp/ai";
import { z } from "zod";

/**
 * Strategy Engine (Phase 3).
 *
 * Generates a 30-day marketing strategy from a Brand Brain using the AI
 * package, then persists it. Pure orchestration; the prompt lives in @amp/ai.
 */

const strategySchema = z.object({
  campaigns: z.array(z.object({ name: z.string(), objective: z.string(), channels: z.array(z.string()) })),
  contentPillars: z.array(z.object({ name: z.string(), description: z.string(), cadence: z.string() })),
  keywords: z.array(z.object({ term: z.string(), intent: z.string() })),
  funnels: z.array(z.object({ stage: z.string(), contentTypes: z.array(z.string()) })),
  seasonalCampaigns: z.array(z.object({ name: z.string(), theme: z.string() })),
  servicePriorities: z.array(z.object({ service: z.string(), priority: z.number() })),
});

export type GeneratedStrategy = z.infer<typeof strategySchema>;

export class StrategyService {
  async generate(organizationId: string, brandBrainId: string): Promise<string> {
    const brand = await prisma.brandBrain.findUnique({ where: { id: brandBrainId } });
    if (!brand) throw new Error("BrandBrain not found");

    const prompt = PROMPTS.strategy;
    const result = await completeJson(
      {
        system: prompt.system,
        prompt: `Brand Brain:\n${JSON.stringify({
          name: brand.name,
          industry: brand.industry,
          services: brand.services,
          voiceTone: brand.voiceTone,
          description: brand.description,
        })}\n\nGenerate the 30-day strategy.`,
        temperature: prompt.temperature,
      },
      (raw) => strategySchema.parse(JSON.parse(raw)),
    );

    const start = new Date();
    const end = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const strategy = await prisma.strategy.create({
      data: {
        organizationId,
        brandBrainId,
        name: `${brand.name} — 30 Day Strategy`,
        status: "DRAFT",
        startDate: start,
        endDate: end,
        campaigns: result.campaigns,
        contentPillars: result.contentPillars,
        keywords: result.keywords,
        funnels: result.funnels,
        seasonalCampaigns: result.seasonalCampaigns,
        servicePriorities: result.servicePriorities,
      },
    });
    return strategy.id;
  }

  async list(organizationId: string) {
    return prisma.strategy.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  }
}

export const strategyService = new StrategyService();
