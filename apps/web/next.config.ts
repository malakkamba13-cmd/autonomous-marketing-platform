import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@amp/auth",
    "@amp/config",
    "@amp/database",
    "@amp/ui",
    "@amp/shared",
    "@amp/brand-brain",
    "@amp/crawler",
  ],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
