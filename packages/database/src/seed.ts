import { prisma } from "./client";
import { hashSync } from "bcryptjs";

/**
 * Idempotent seed: creates a demo organization, owner user, and a sample
 * Brand Brain so developers can explore the UI immediately after `pnpm db:seed`.
 */
async function main() {
  const email = "demo@autonomousmarketing.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Seed already applied. Skipping.");
    return;
  }

  const org = await prisma.organization.create({
    data: {
      name: "Demo Business",
      slug: "demo-business",
      plan: "FREE",
      planStatus: "TRIALING",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  const passwordHash = hashSync("demo12345", 12);
  const user = await prisma.user.create({
    data: {
      email,
      name: "Demo Owner",
      passwordHash,
      memberships: {
        create: { organizationId: org.id, role: "OWNER", status: "ACTIVE" },
      },
    },
  });

  await prisma.brandBrain.create({
    data: {
      organizationId: org.id,
      name: "Demo Business",
      websiteUrl: "https://example.com",
      industry: "Professional Services",
      status: "DRAFT",
    },
  });

  console.log(`Seeded demo org ${org.id} and user ${user.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
