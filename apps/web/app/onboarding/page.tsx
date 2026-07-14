"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  websiteUrl: z.string().url("Enter a valid URL (https://…)"),
  businessName: z.string().min(1, "Business name is required"),
  industry: z.string().min(1, "Select an industry"),
  goals: z.array(z.string()).min(1, "Pick at least one goal"),
  serviceAreas: z.array(z.string()).min(1, "Add at least one service area"),
  monthlyOffers: z.array(z.string()).optional(),
});

type FormValues = z.infer<typeof schema>;

const INDUSTRIES = [
  "Restaurant",
  "Retail",
  "Health & Wellness",
  "Home Services",
  "Professional Services",
  "Real Estate",
  "Beauty & Salon",
  "Fitness",
  "Education",
  "Technology",
  "Other",
];

const GOALS = [
  "More local customers",
  "Increase brand awareness",
  "Drive website traffic",
  "Get more reviews",
  "Promote offers & events",
  "Build authority",
];

const STEPS = ["Website", "Business", "Industry", "Goals", "Areas", "Offers"] as const;

export default function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { goals: [], serviceAreas: [], monthlyOffers: [] },
  });

  const websiteUrl = watch("websiteUrl");
  const businessName = watch("businessName");
  const industry = watch("industry");
  const goals = watch("goals");
  const serviceAreas = watch("serviceAreas");

  function toggleInArray(field: "goals" | "serviceAreas", value: string) {
    const current = (watch(field) as string[]) ?? [];
    if (current.includes(value)) {
      setValue(field, current.filter((v) => v !== value));
    } else {
      setValue(field, [...current, value]);
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    // Persist onboarding answers to the active organization + create a
    // Brand Brain, then kick off the scanner.
    const res = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      const { brandBrainId } = await res.json();
      router.push(`/brand-scanner/${brandBrainId}`);
    }
    setSubmitting(false);
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">Set up your brand</h1>
          <span className="text-sm text-slate-400">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-brand-600 transition-all"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 0 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              What is your website URL?
            </label>
            <input
              placeholder="https://yourbusiness.com"
              {...register("websiteUrl")}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.websiteUrl && (
              <p className="mt-1 text-xs text-red-600">{errors.websiteUrl.message}</p>
            )}
          </div>
        )}

        {step === 1 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              What is your business name?
            </label>
            <input
              {...register("businessName")}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.businessName && (
              <p className="mt-1 text-xs text-red-600">{errors.businessName.message}</p>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Which industry best describes you?
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {INDUSTRIES.map((ind) => (
                <button
                  type="button"
                  key={ind}
                  onClick={() => setValue("industry", ind)}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    industry === ind
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
            {errors.industry && (
              <p className="mt-1 text-xs text-red-600">{errors.industry.message}</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              What are your top goals? (select all that apply)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {GOALS.map((goal) => (
                <button
                  type="button"
                  key={goal}
                  onClick={() => toggleInArray("goals", goal)}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    goals.includes(goal)
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
            {errors.goals && (
              <p className="mt-1 text-xs text-red-600">{errors.goals.message}</p>
            )}
          </div>
        )}

        {step === 4 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Which areas do you serve? (Enter one per line)
            </label>
            <textarea
              rows={4}
              placeholder={"Downtown Springfield\nNorth County\nCity Center"}
              onChange={(e) =>
                setValue(
                  "serviceAreas",
                  e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                )
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.serviceAreas && (
              <p className="mt-1 text-xs text-red-600">{errors.serviceAreas.message}</p>
            )}
          </div>
        )}

        {step === 5 && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Monthly offers or promotions (optional)
            </label>
            <textarea
              rows={4}
              placeholder={"20% off first visit\nFree consultation\nSpring sale"}
              onChange={(e) =>
                setValue(
                  "monthlyOffers",
                  e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                )
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        )}

        <div className="flex justify-between pt-4">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {submitting ? "Scanning your brand…" : "Finish & Scan"}
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
