import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: @amp/auth and @amp/database are intentionally NOT here —
  // they're listed in serverExternalPackages below, and a package
  // can't be in both. Externalizing them keeps Prisma (and
  // its engine DLL) out of the server bundle.
  transpilePackages: [
    "@amp/config",
    "@amp/ui",
    "@amp/shared",
    "@amp/brand-brain",
    "@amp/crawler",
  ],
  // Keep Prisma (and its engine DLL) + bcrypt out of the server bundle.
  // If Next bundles @prisma/client, the query-engine binary isn't
  // co-located with the bundle at runtime and every DB call throws
  // PrismaClientInitializationError — so signup and other DB routes 500.
  // The route imports prisma via the @amp/database (and @amp/auth)
  // workspace packages, so those must be externalized too — not just
  // @prisma/client — or their inlined Prisma copy still breaks.
  serverExternalPackages: [
    "@amp/database",
    "@amp/auth",
    "@prisma/client",
    "prisma",
    "bcryptjs",
  ],
  typedRoutes: true,
};

export default nextConfig;
