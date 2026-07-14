import { redirect } from "next/navigation";
import { auth } from "@amp/auth";
import { prisma } from "@amp/database";

type Stat = { label: string; value: string; hint?: string };

function readOverallConfidence(cs: unknown): number {
  if (cs && typeof cs === "object" && !Array.isArray(cs)) {
    const overall = (cs as Record<string, unknown>).overall;
    return typeof overall === "number" ? overall : 0;
  }
  return 0;
}

function toneForScore(score: number): string {
  if (score >= 0.8) return "bg-emerald-100 text-emerald-700";
  if (score >= 0.5) return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

function barForScore(score: number): string {
  if (score >= 0.8) return "bg-emerald-500";
  if (score >= 0.5) return "bg-amber-500";
  return "bg-rose-500";
}

function statusBadgeClass(status: string): string {
  const s = status.toUpperCase();
  if (["COMPLETED", "ACTIVE", "PUBLISHED", "APPROVED", "PAID"].includes(s)) {
    return "bg-emerald-100 text-emerald-700";
  }
  if (["RUNNING", "PROCESSING", "SCHEDULED", "QUEUED", "TRIALING", "PENDING"].includes(s)) {
    return "bg-sky-100 text-sky-700";
  }
  if (["FAILED", "REJECTED", "CANCELED", "PAST_DUE", "UNCOLLECTIBLE"].includes(s)) {
    return "bg-rose-100 text-rose-700";
  }
  if (["DRAFT", "PAUSED", "ARCHIVED", "CHANGES_REQUESTED"].includes(s)) {
    return "bg-slate-100 text-slate-600";
  }
  return "bg-slate-100 text-slate-600";
}

function formatNumber(n: number): string {
  return n.toLocaleString();
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const orgId = session.user.organizationId;

  const [org, brandBrains, strategies, activeStrategies, contentCount, published, reachAgg, upcomingEvents, recentContent, contentByBrand] =
    await Promise.all([
      prisma.organization.findUnique({ where: { id: orgId } }),
      prisma.brandBrain.findMany({
        where: { organizationId: orgId, deletedAt: null },
        orderBy: { updatedAt: "desc" },
        take: 6,
      }),
      prisma.strategy.count({ where: { organizationId: orgId, deletedAt: null } }),
      prisma.strategy.count({ where: { organizationId: orgId, status: "ACTIVE", deletedAt: null } }),
      prisma.content.count({ where: { organizationId: orgId, deletedAt: null } }),
      prisma.publication.count({ where: { organizationId: orgId, status: "PUBLISHED" } }),
      prisma.analyticsEvent.aggregate({
        _sum: { value: true },
        where: { organizationId: orgId, metric: "impressions" },
      }),
      prisma.calendarEvent.count({
        where: { organizationId: orgId, startDate: { gte: new Date() }, deletedAt: null },
      }),
      prisma.content.findMany({
        where: { organizationId: orgId, deletedAt: null },
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { id: true, title: true, type: true, platform: true, status: true },
      }),
      prisma.content.groupBy({
        by: ["brandBrainId"],
        where: { organizationId: orgId, deletedAt: null, brandBrainId: { not: null } },
        _count: { _all: true },
      }),
    ]);

  const contentCountByBrand = new Map<string, number>();
  for (const row of contentByBrand) {
    if (row.brandBrainId) contentCountByBrand.set(row.brandBrainId, row._count._all);
  }

  const reach = Math.round(reachAgg._sum.value ?? 0);

  const stats: Stat[] = [
    { label: "Brand Brains", value: formatNumber(brandBrains.length), hint: "scanned businesses" },
    { label: "Active Strategies", value: formatNumber(activeStrategies), hint: `${strategies} total` },
    { label: "Content Pieces", value: formatNumber(contentCount), hint: `${published} published` },
    { label: "Total Reach", value: formatNumber(reach), hint: "impressions" },
    { label: "Upcoming Events", value: formatNumber(upcomingEvents), hint: "on calendar" },
  ];

  return (
    <main className="mx-auto max-w-6xl p-8">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{org?.name ?? "Dashboard"}</h1>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-medium text-slate-700">{session.user.role}</span> · Plan:{" "}
            <span className="font-medium text-slate-700">{org?.plan ?? "—"}</span>
          </p>
        </div>
        <a
          href="/onboarding"
          className="inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
        >
          + New brand
        </a>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
            {s.hint && <p className="mt-1 text-xs text-slate-400">{s.hint}</p>}
          </div>
        ))}
      </section>

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">Brand Brains</h2>
          {brandBrains.length > 0 && (
            <a href="/onboarding" className="text-sm font-medium text-brand-600 hover:underline">
              Add brand
            </a>
          )}
        </div>

        {brandBrains.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="text-sm text-slate-500">No brands yet.</p>
            <a
              href="/onboarding"
              className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline"
            >
              Run the Brand Scanner
            </a>{" "}
            <span className="text-sm text-slate-400">to get started.</span>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brandBrains.map((b) => {
              const overall = readOverallConfidence(b.confidenceScores);
              const pct = Math.round(overall * 100);
              const count = contentCountByBrand.get(b.id) ?? 0;
              return (
                <li key={b.id}>
                  <a
                    href={`/brand-scanner/${b.id}`}
                    className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{b.name}</p>
                        <p className="truncate text-xs text-slate-500">{b.websiteUrl ?? "no URL"}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass(
                          b.status,
                        )}`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-500">Brand confidence</span>
                        <span className="text-slate-400">{pct}%</span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-2 rounded-full ${barForScore(overall)}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {count} content {count === 1 ? "piece" : "pieces"}
                      </span>
                      <span className="font-medium text-brand-600">View →</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-slate-800">Recent Content</h2>
        {recentContent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No content generated yet.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {recentContent.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-400">
                    {c.type.replace(/_/g, " ")} · {c.platform.replace(/_/g, " ")}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusBadgeClass(
                    c.status,
                  )}`}
                >
                  {c.status.replace(/_/g, " ").toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
