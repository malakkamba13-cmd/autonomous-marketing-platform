import { NextResponse } from "next/server";
import { auth } from "@amp/auth";
import { prisma } from "@amp/database";
import { z } from "zod";

const schema = z.object({
  websiteUrl: z.string().url(),
  businessName: z.string().min(1),
  industry: z.string().min(1),
  goals: z.array(z.string()).min(1),
  serviceAreas: z.array(z.string()).min(1),
  monthlyOffers: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 422 });
  }
  const { websiteUrl, businessName, industry, goals, serviceAreas, monthlyOffers } =
    parsed.data;

  // Create (or reuse) a Brand Brain tied to the active organization.
  const brandBrain = await prisma.brandBrain.create({
    data: {
      organizationId: session.user.organizationId,
      name: businessName,
      websiteUrl,
      industry,
      status: "DRAFT",
      services: goals.map((g) => ({ name: g, confidence: 0.5 })),
      serviceAreas: serviceAreas.map((a) => ({ value: a, confidence: 0.5 })),
      confidenceScores: { goals, monthlyOffers },
    },
  });

  // Record onboarding answers as a strategy seed note in org settings.
  await prisma.organization.update({
    where: { id: session.user.organizationId },
    data: {
      settings: {
        onboarding: { goals, serviceAreas, monthlyOffers, completedAt: new Date().toISOString() },
      },
    },
  });

  return NextResponse.json({ ok: true, brandBrainId: brandBrain.id });
}
