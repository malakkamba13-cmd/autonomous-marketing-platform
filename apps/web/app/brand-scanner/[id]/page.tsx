"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface BrandBrainView {
  id: string;
  name: string;
  status: string;
  websiteUrl?: string | null;
  businessName?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  industry?: string | null;
  services: { name: string; description?: string }[];
  serviceAreas: string[];
  reviews: { text: string; rating?: number }[];
  socialLinks: { platform: string; url: string }[];
  logoUrl?: string | null;
  brandColors?: { primary?: string; secondary?: string; accent?: string } | null;
  confidenceScores?: Record<string, number> | null;
}

async function fetchBrand(id: string): Promise<BrandBrainView> {
  const res = await fetch(`/api/brand-brain/${id}`);
  if (!res.ok) throw new Error("Failed to load brand");
  return res.json();
}

export default function BrandScannerPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [brand, setBrand] = useState<BrandBrainView | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [edited, setEdited] = useState(false);

  async function load() {
    try {
      const data = await fetchBrand(params.id);
      setBrand(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // Poll while scanning.
    const interval = setInterval(async () => {
      const data = await fetchBrand(params.id);
      setBrand(data);
      if (data.status === "COMPLETED" || data.status === "FAILED") {
        clearInterval(interval);
        setScanning(false);
      }
    }, 2000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function startScan() {
    setScanning(true);
    await fetch(`/api/brand-scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brandBrainId: params.id, url: brand?.websiteUrl }),
    }).catch(() => {});
  }

  async function saveField(field: string, value: string) {
    await fetch(`/api/brand-brain/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field, value }),
    });
    setEdited(false);
    load();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Loading brand…</p>
      </main>
    );
  }
  if (!brand) return null;

  const overall = brand.confidenceScores?.overall ?? 0;

  return (
    <main className="mx-auto max-w-4xl p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{brand.name}</h1>
          <p className="text-sm text-slate-500">
            Brand Scanner · status: {brand.status}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={startScan}
            disabled={scanning}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {scanning ? "Scanning…" : "Re-scan website"}
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Continue
          </button>
        </div>
      </div>

      {scanning && (
        <div className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Crawling your website and extracting business facts. This runs in the
          background.
        </div>
      )}

      <ConfidenceBar score={overall} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FieldCard
          label="Business Name"
          value={brand.businessName ?? ""}
          confidence={brand.confidenceScores?.businessName}
          onSave={(v) => saveField("businessName", v)}
        />
        <FieldCard
          label="Phone"
          value={brand.phone ?? ""}
          confidence={brand.confidenceScores?.phone}
          onSave={(v) => saveField("phone", v)}
        />
        <FieldCard
          label="Email"
          value={brand.email ?? ""}
          confidence={brand.confidenceScores?.email}
          onSave={(v) => saveField("email", v)}
        />
        <FieldCard
          label="Address"
          value={brand.address ?? ""}
          onSave={(v) => saveField("address", v)}
        />
        <FieldCard
          label="Industry"
          value={brand.industry ?? ""}
          onSave={(v) => saveField("industry", v)}
        />
      </div>

      {brand.logoUrl && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-700">Logo</h2>
          <img
            src={brand.logoUrl}
            alt="Brand logo"
            className="mt-2 h-20 w-20 rounded border border-slate-200 object-contain"
          />
        </div>
      )}

      {brand.brandColors?.primary && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-slate-700">Brand Colors</h2>
          <div className="mt-2 flex gap-2">
            {[brand.brandColors.primary, brand.brandColors.secondary, brand.brandColors.accent]
              .filter(Boolean)
              .map((c, i) => (
                <div
                  key={i}
                  className="h-10 w-10 rounded border border-slate-200"
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
          </div>
        </div>
      )}

      <Section title="Services" items={brand.services.map((s) => s.name)} />
      <Section title="Service Areas" items={brand.serviceAreas} />
      <Section
        title="Social Links"
        items={brand.socialLinks.map((s) => `${s.platform}: ${s.url}`)}
      />
      <Section
        title="Reviews"
        items={brand.reviews.map((r) => r.text)}
      />
    </main>
  );
}

function ConfidenceBar({ score }: { score: number }) {
  const pct = Math.round((score ?? 0) * 100);
  const tone = pct >= 80 ? "bg-green-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="mt-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">Brand confidence</span>
        <span className="text-slate-500">{pct}%</span>
      </div>
      <div className="mt-1 h-2 w-full rounded-full bg-slate-100">
        <div className={`h-2 rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function FieldCard({
  label,
  value,
  confidence,
  onSave,
}: {
  label: string;
  value: string;
  confidence?: number;
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </span>
        {confidence !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              confidence >= 0.8
                ? "bg-green-100 text-green-700"
                : confidence >= 0.5
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {Math.round(confidence * 100)}%
          </span>
        )}
      </div>
      {editing ? (
        <div className="mt-2 flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
          />
          <button
            onClick={() => {
              onSave(draft);
              setEditing(false);
            }}
            className="rounded-md bg-brand-600 px-3 py-1 text-xs text-white"
          >
            Save
          </button>
        </div>
      ) : (
        <button
          onClick={() => {
            setDraft(value);
            setEditing(true);
          }}
          className="mt-1 block w-full text-left text-sm text-slate-800 hover:underline"
        >
          {value || "— click to add —"}
        </button>
      )}
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-slate-700">{title}</h2>
      <ul className="mt-2 space-y-1">
        {items.map((item, i) => (
          <li key={i} className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
