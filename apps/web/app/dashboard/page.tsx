import { redirect } from "next/navigation";
import { auth } from "@amp/auth";
import { prisma } from "@amp/database";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [brandBrains, strategies, org] = await Promise.all([
    prisma.brandBrain.findMany({
      where: { organizationId: session.user.organizationId, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.strategy.count({
      where: { organizationId: session.user.organizationId, deletedAt: null },
    }),
    prisma.organization.findUnique({
      where: { id: session.user.organizationId },
    }),
  ]);

  return (
    <main className="mx-auto max-w-5xl p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {org?.name ?? "Dashboard"}
          </h1>
          <p className="text-sm text-slate-500">
            Role: {session.user.role} · Plan: {org?.plan}
          </p>
        </div>
        <a
          href="/onboarding"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New brand
        </a>
      </header>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-800">Brand Brains</h2>
        {brandBrains.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No brands yet.{" "}
            <a href="/onboarding" className="text-brand-600 hover:underline">
              Run the Brand Scanner
            </a>{" "}
            to get started.
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {brandBrains.map((b) => (
              <li key={b.id}>
                <a
                  href={`/brand-scanner/${b.id}`}
                  className="block rounded-lg border border-slate-200 p-4 hover:bg-slate-50"
                >
                  <p className="font-medium text-slate-900">{b.name}</p>
                  <p className="text-xs text-slate-500">
                    {b.status} · {b.websiteUrl ?? "no URL"}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-6 text-sm text-slate-400">
        {strategies} active strateg{strategies === 1 ? "y" : "ies"} generated.
      </p>
    </main>
  );
}
