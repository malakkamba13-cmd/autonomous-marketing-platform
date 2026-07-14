import { NextResponse } from "next/server";
import { auth } from "@amp/auth";
import { prisma } from "@amp/database";
import { z } from "zod";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const brand = await prisma.brandBrain.findFirst({
    where: { id, organizationId: session.user.organizationId, deletedAt: null },
  });
  if (!brand) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(brand);
}

const editSchema = z.object({
  field: z.string().min(1),
  value: z.union([z.string(), z.null()]),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = editSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 422 });
  }
  // Delegate to the Brand Brain service so the edit is recorded for learning.
  const { brandBrainService } = await import("@amp/brand-brain");
  try {
    await brandBrainService.editField({
      brandBrainId: id,
      userId: session.user.id,
      field: parsed.data.field,
      newValue: parsed.data.value,
      source: "MANUAL",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 400 },
    );
  }
}
