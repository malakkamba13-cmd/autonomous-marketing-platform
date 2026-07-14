# Autonomous Marketing Platform

An original, multi-tenant SaaS that learns a business from its website, builds a
**Brand Brain**, plans a monthly marketing strategy, generates platform-native
content, routes it for approval, publishes automatically, and measures results.

> This is a from-scratch implementation built to the product brief. All branding,
> UI copy, and code are original.

---

## Architecture

Monorepo (pnpm workspaces + Turbo) with strict separation between UI, business
logic, and infrastructure.

```
apps/
  web/        Next.js 15 app (onboarding wizard, brand scanner, dashboard)
  api/        Fastify REST API (auth handler, health, brand-scan trigger)
  worker/     BullMQ consumer (idempotent publishing)
packages/
  config/     Zod-validated env + structured logger
  database/   Prisma client, multi-tenant helpers, migrations, seed
  auth/       Auth.js v5 (credentials + Google), RBAC, middleware, guards
  crawler/    Website crawler + fact extractors
  brand-brain/ Brand Brain service + confidence scoring + edit history
  ai/         OpenAI client + prompt registry
  strategy/   Strategy engine (30-day plans)
  content-engine/ Content generation per platform
  publisher/  BullMQ queue + publisher service
  analytics/  Metrics ingestion + reporting
  prompts/    Database-backed prompt versioning
  connectors/ Publishing connector interface + registry
  ui/         Shared UI primitives (cn, button, badge, confidence tones)
  shared/     Common types, utils, error classes
infrastructure/   Terraform + Docker assets
docker/        Postgres / Redis / MinIO / Mailpit
docs/          Architecture & runbooks
scripts/       CLI helpers
tests/         E2E / Integration / Unit
.github/       CI workflows
```

## Tech Stack

Next.js 15 · TypeScript · React · Tailwind · Prisma · PostgreSQL · Redis ·
BullMQ · OpenAI · Auth.js v5 · Zod · React Hook Form · Stripe · UploadThing ·
Playwright · Docker.

## Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.example .env
# fill DATABASE_URL, NEXTAUTH_SECRET, OPENAI_API_KEY, Google OAuth creds

# 3. Start infrastructure (Postgres, Redis, MinIO, Mailpit)
docker compose -f docker-compose.yml up -d

# 4. Generate Prisma client + run migrations + seed
pnpm --filter @amp/database prisma generate
pnpm --filter @amp/database prisma migrate dev
pnpm --filter @amp/database db:seed

# 5. Run apps
pnpm dev        # web on :3000, api on :4000, worker consumes the queue
```

Web UI: http://localhost:3000 · Mailpit UI: http://localhost:8025 ·
MinIO Console: http://localhost:9001

## Phase 1 — Infrastructure (complete)

- ✅ Monorepo with pnpm workspaces + Turbo pipeline
- ✅ Prisma schema (multi-tenant, soft deletes, UUIDs, RBAC, audit logs)
- ✅ Shared database client with `withTransaction` + `softDelete`
- ✅ Initial migration `0001_init`
- ✅ Auth.js v5 (email/password + Google OAuth), JWT sessions
- ✅ Organizations, Memberships, Invitations
- ✅ RBAC (`Role` × `Permission`, per-membership overrides)
- ✅ Zod environment validation (`@amp/config`)
- ✅ Docker Compose: PostgreSQL, Redis, MinIO, Mailpit
- ✅ ESLint (flat config) + Prettier + TypeScript project references
- ✅ `.env.example`, `README.md`
- ✅ GitHub Actions CI (lint → typecheck → build)
- ✅ Health endpoint (`GET /api/health`) with DB ping
- ✅ Structured logging (`@amp/config/logger`)

## Phase 2 — Onboarding & Brand Scanner (complete)

- ✅ Multi-step onboarding wizard (URL → name → industry → goals → areas → offers)
- ✅ Auth: email/password, Google OAuth, orgs, invitations, RBAC, sessions,
      middleware, protected routes, role guards
- ✅ AI Brand Scanner: crawls homepage/about/services/locations/testimonials/
      contact, extracts business name, phone, email, address, services, service
      areas, reviews, FAQs, social links, logo, brand colors, typography, voice
- ✅ Confidence scores + source URLs stored per field
- ✅ Editable Brand Brain (manual edits recorded for the AI learning loop)

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run all apps in parallel |
| `pnpm build` | Build all packages/apps (Turbo) |
| `pnpm lint` | Lint all workspaces |
| `pnpm typecheck` | Type-check all workspaces |
| `pnpm --filter @amp/database prisma generate` | Generate Prisma client |
| `pnpm --filter @amp/database prisma migrate dev` | Apply migrations |
| `pnpm --filter @amp/database db:seed` | Seed demo org + user |

## Security

- Multi-tenant isolation enforced via `organizationId` on every tenant-scoped
  model; all queries filter by the session's `organizationId`.
- Passwords hashed with bcrypt (cost 12).
- JWT sessions carry only `userId`, `role`, `organizationId`.
- Soft deletes preserve audit history; `AuditLog` records mutating actions.
- Environment validated at boot — misconfiguration fails fast.

## Roadmap

Phase 3 Strategy Engine · Phase 4 Content Engine · Phase 5 Calendar ·
Phase 6 Media Library · Phase 7 Publishing Connectors · Phase 8 Analytics ·
Phase 9 Billing · Phase 10 Admin · Phase 11 AI Learning · Phase 12 Production.
