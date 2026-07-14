import { prisma } from "@amp/database";
import { PROMPTS } from "@amp/ai";

/**
 * Prompt versioning registry (Phase 11).
 *
 * Reads the active `PromptVersion` rows from the database, falling back to the
 * canonical defaults in @amp/ai when none is active. This lets operators
 * iterate on prompts without code changes.
 */

export async function getActivePrompt(purpose: string): Promise<{
  content: string;
  model: string;
  temperature: number;
  version: number;
} | null> {
  const active = await prisma.promptVersion.findFirst({
    where: { purpose, isActive: true },
    orderBy: { version: "desc" },
  });
  if (active) {
    return {
      content: active.content,
      model: active.model,
      temperature: active.temperature,
      version: active.version,
    };
  }
  const fallback = (PROMPTS as Record<string, { system: string; model: string; temperature: number }>)[purpose];
  if (!fallback) return null;
  return {
    content: fallback.system,
    model: fallback.model,
    temperature: fallback.temperature,
    version: 0,
  };
}

export async function publishPrompt(params: {
  name: string;
  purpose: string;
  content: string;
  model: string;
  temperature: number;
  organizationId?: string;
}): Promise<void> {
  const last = await prisma.promptVersion.findFirst({
    where: { name: params.name },
    orderBy: { version: "desc" },
  });
  const version = (last?.version ?? 0) + 1;
  await prisma.$transaction([
    prisma.promptVersion.updateMany({
      where: { name: params.name, isActive: true },
      data: { isActive: false },
    }),
    prisma.promptVersion.create({
      data: {
        organizationId: params.organizationId,
        name: params.name,
        purpose: params.purpose,
        version,
        content: params.content,
        model: params.model,
        temperature: params.temperature,
        isActive: true,
      },
    }),
  ]);
}
