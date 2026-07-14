import { NextResponse } from "next/server";
import { prisma } from "@amp/database";
import { z } from "zod";
import { slugify } from "@amp/shared";
import { hashPassword } from "@/lib/password";
import { getEnv } from "@amp/config";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  organizationName: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 422 },
    );
  }
  const { name, email, password, organizationName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const trialEnds = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const orgSlug = `${slugify(organizationName)}-${Date.now().toString(36)}`;

  await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: organizationName,
        slug: orgSlug,
        plan: "FREE",
        planStatus: "TRIALING",
        trialEndsAt: trialEnds,
      },
    });
    await tx.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        passwordHash,
        memberships: {
          create: { organizationId: org.id, role: "OWNER", status: "ACTIVE" },
        },
      },
    });
  });

  return NextResponse.json(
    { ok: true, webUrl: getEnv().WEB_URL },
    { status: 201 },
  );
}
