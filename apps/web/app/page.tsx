import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@amp/auth";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Autonomous Marketing Platform
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Enter your website URL. The platform learns your business, builds a
          Brand Brain, plans a monthly strategy, generates content, and
          publishes automatically.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
          >
            Get started
          </Link>
        </div>
      </div>
    </main>
  );
}
