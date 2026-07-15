"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  organizationName: z.string().min(1, "Business name is required"),
});

type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    // Creates user + organization server-side, then signs in.
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setServerError(data.error ?? "Could not create account");
      return;
    }
    await signIn("credentials", {
      email: values.email,
      password: values.password,
      callbackUrl: "/onboarding",
    });
  }

  return (
    <main className="amp-aurora relative flex min-h-screen flex-col items-center justify-center p-6">
      <div className="absolute right-5 top-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md animate-fade-up">
        <div className="amp-glass rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Start your free trial — no card required.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink">Full name</label>
              <input
                {...register("name")}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30"
                placeholder="Jane Doe"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">
                Business name
              </label>
              <input
                {...register("organizationName")}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30"
                placeholder="Acme Co."
              />
              {errors.organizationName && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.organizationName.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Email</label>
              <input
                type="email"
                {...register("email")}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30"
                placeholder="you@company.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Password</label>
              <input
                type="password"
                {...register("password")}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30"
                placeholder="At least 8 characters"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
              )}
            </div>
            {serverError && (
              <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-500">
                {serverError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="amp-btn-gradient w-full rounded-xl px-4 py-2.5 text-sm font-semibold shadow-glow transition disabled:opacity-60"
            >
              {isSubmitting ? "Creating…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-brand-600 hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
