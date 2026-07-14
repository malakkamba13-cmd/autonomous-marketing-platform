import { NextResponse } from "next/server";
import { auth } from "@amp/auth";
import { prisma } from "@amp/database";
import { z } from "zod";
import { logger } from "@amp/config";

const schema = z.object({
  brandBrainId: z.string().min(1),
  url: z.string().url().optional(),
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
  const { brandBrainId, url } = parsed.data;

  const brand = await prisma.brandBrain.findFirst({
    where: { id: brandBrainId, organizationId: session.user.organizationId },
  });
  if (!brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const scanUrl = url ?? brand.websiteUrl;
  if (!scanUrl) {
    return NextResponse.json({ error: "No URL to scan" }, { status: 422 });
  }

  // Kick off the scan in the background; client polls /api/brand-brain/[id].
  const { brandBrainService } = await import("@amp/brand-brain");
  brandBrainService
    .scan(brandBrainId, scanUrl)
    .catch((err) => logger.error("scan failed", { error: String(err) }));

  return NextResponse.json({ ok: true, status: "RUNNING" });
}
