import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@amp/auth";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteNav />
      <Hero />
      <TrustStrip />
      <Features />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <Faq />
      <CtaBand />
      <SiteFooter />
    </div>
  );
}

/* ── Nav ─────────────────────────────────────────────────────────────── */
function SiteNav() {
  const links = [
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "#faq", label: "FAQ" },
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-canvas/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-ink-muted transition hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-medium text-ink transition hover:bg-muted"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="amp-btn-gradient rounded-xl px-4 py-2 text-sm font-semibold shadow-glow transition"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  );
}

/* ── Hero ────────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="amp-aurora">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs font-medium text-ink-muted shadow-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
            Autonomous marketing, on autopilot
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            Your marketing team,{" "}
            <span className="amp-gradient-text">reimagined by AI</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-muted">
            AMP learns your business, builds a Brand Brain, plans a monthly
            strategy, generates on-brand content, and publishes it automatically
            across every channel.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="amp-btn-gradient rounded-xl px-6 py-3 text-sm font-semibold shadow-glow transition"
            >
              Start free trial
            </Link>
            <Link
              href="#features"
              className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-medium text-ink transition hover:shadow-soft"
            >
              See how it works
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-6 text-sm text-ink-muted">
            <div>
              <p className="text-2xl font-bold text-ink">14-day</p>
              <p className="text-xs">free trial</p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="text-2xl font-bold text-ink">5 min</p>
              <p className="text-xs">to first scan</p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="text-2xl font-bold text-ink">No card</p>
              <p className="text-xs">required</p>
            </div>
          </div>
        </div>

        <HeroPreview />
      </div>
    </section>
  );
}

function HeroPreview() {
  return (
    <div className="animate-fade-up [animation-delay:120ms]">
      <div className="amp-glass rounded-3xl p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="rounded-full bg-brand-500/10 px-2.5 py-1 text-xs font-medium text-brand-600">
            Live
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { l: "Brand Brains", v: "12", t: "from-brand-400 to-brand-600" },
            { l: "Published", v: "348", t: "from-accent-400 to-accent-600" },
            { l: "Reach", v: "92k", t: "from-brand-400 to-accent-500" },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-line bg-surface p-3">
              <div
                className={`mb-2 h-1.5 w-8 rounded-full bg-gradient-to-r ${s.t}`}
              />
              <p className="text-xl font-bold text-ink">{s.v}</p>
              <p className="text-[11px] text-ink-muted">{s.l}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-2 rounded-2xl border border-line bg-surface p-3">
          {["Drafting Q3 launch post", "Scheduling to LinkedIn", "Optimizing headline"].map(
            (t, i) => (
              <div key={t} className="flex items-center gap-2.5 text-xs text-ink-muted">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full ${
                    i === 0
                      ? "bg-brand-500 text-white"
                      : "border border-line text-ink-muted"
                  }`}
                >
                  {i === 0 ? "✓" : i + 1}
                </span>
                {t}
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Trust strip ─────────────────────────────────────────────────────── */
function TrustStrip() {
  return (
    <section className="border-y border-line bg-muted/50 py-8">
      <div className="mx-auto max-w-6xl px-5 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-muted">
          Trusted by modern marketing teams shipping faster with AI
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm font-semibold text-ink-muted/80">
          {["Northwind", "Lumen", "Brightside", "Cobalt", "Atlas", "Verdant"].map(
            (n) => (
              <span key={n}>{n}</span>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Features ────────────────────────────────────────────────────────── */
const FEATURES = [
  {
    title: "Brand Brain",
    body: "Drop in a website URL. AMP scans your business and builds a living Brand Brain — voice, audience, and positioning.",
    icon: "brain",
  },
  {
    title: "Strategy planning",
    body: "Monthly strategies generated from your goals and seasonality, then refined with your approval before anything ships.",
    icon: "map",
  },
  {
    title: "Content generation",
    body: "On-brand posts, ads, and emails drafted in your voice across formats — never generic AI sludge.",
    icon: "spark",
  },
  {
    title: "Auto-publish",
    body: "Approved content publishes to the right channel at the right time, on a schedule you control.",
    icon: "send",
  },
  {
    title: "Analytics & learning",
    body: "Performance feeds back into the Brand Brain so every cycle outperforms the last.",
    icon: "chart",
  },
  {
    title: "Human approvals",
    body: "Keep the final say. Nothing goes live without your sign-off — autonomy with guardrails.",
    icon: "shield",
  },
];

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="What AMP does"
        title="A full marketing loop, automated"
        subtitle="From first scan to published post and measured results — AMP runs the workflow end to end."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="group rounded-3xl border border-line bg-surface p-6 shadow-soft transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-glow">
              <FeatureIcon name={f.icon} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── How it works ────────────────────────────────────────────────────── */
const STEPS = [
  {
    n: "01",
    title: "Connect your brand",
    body: "Paste your website. AMP builds a Brand Brain in minutes — no setup marathon.",
  },
  {
    n: "02",
    title: "Approve the plan",
    body: "Review a monthly strategy and content calendar. Tweak or green-light in a click.",
  },
  {
    n: "03",
    title: "Let it run",
    body: "AMP generates, schedules, and publishes — then learns from what performs.",
  },
];

function HowItWorks() {
  return (
    <section className="border-y border-line bg-muted/40 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps to autopilot"
          subtitle="No agencies, no sprawling toolchains. Just your brand and an AI that ships."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="relative rounded-3xl border border-line bg-surface p-7 shadow-soft">
              <span className="amp-gradient-text text-3xl font-bold">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Pricing ─────────────────────────────────────────────────────────── */
const TIERS = [
  {
    name: "Starter",
    price: "$0",
    cadence: "/mo",
    blurb: "For solo founders testing the waters.",
    features: ["1 Brand Brain", "20 pieces / mo", "2 channels", "Email support"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Growth",
    price: "$49",
    cadence: "/mo",
    blurb: "For teams scaling content reliably.",
    features: [
      "5 Brand Brains",
      "200 pieces / mo",
      "Unlimited channels",
      "Approvals & scheduling",
      "Priority support",
    ],
    cta: "Start free trial",
    featured: true,
  },
  {
    name: "Scale",
    price: "$149",
    cadence: "/mo",
    blurb: "For orgs running many brands.",
    features: [
      "Unlimited Brand Brains",
      "Unlimited pieces",
      "Custom channels & API",
      "Roles & SSO",
      "Dedicated success",
    ],
    cta: "Talk to sales",
    featured: false,
  },
];

function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="Pricing"
        title="Simple plans that scale with you"
        subtitle="Start free. Upgrade when AMP is clearly paying for itself."
      />
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {TIERS.map((t) => {
          const card = (
            <div className="flex h-full flex-col rounded-3xl border border-line bg-surface p-7 shadow-soft">
              <h3 className="text-lg font-semibold text-ink">{t.name}</h3>
              <p className="mt-1 text-sm text-ink-muted">{t.blurb}</p>
              <div className="mt-5 flex items-end gap-1">
                <span className="text-4xl font-bold tracking-tight text-ink">
                  {t.price}
                </span>
                <span className="pb-1 text-sm text-ink-muted">{t.cadence}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-muted">
                {t.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`mt-7 rounded-xl px-4 py-2.5 text-center text-sm font-semibold transition ${
                  t.featured
                    ? "amp-btn-gradient shadow-glow"
                    : "border border-line bg-surface text-ink hover:shadow-soft"
                }`}
              >
                {t.cta}
              </Link>
            </div>
          );
          return t.featured ? (
            <div key={t.name} className="relative rounded-3xl bg-gradient-to-br from-brand-500 to-accent-500 p-px shadow-glow">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-500 to-accent-500 px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
              {card}
            </div>
          ) : (
            <div key={t.name}>{card}</div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Testimonials ────────────────────────────────────────────────────── */
const QUOTES = [
  {
    q: "We replaced three tools and a freelancer. AMP ships our weekly content while I sleep — and it actually sounds like us.",
    name: "Maya R.",
    role: "Head of Growth, Lumen",
  },
  {
    q: "The Brand Brain nailed our tone on the first pass. Approvals take me five minutes a week instead of a full day.",
    name: "Devon K.",
    role: "Founder, Brightside",
  },
  {
    q: "Our reach doubled in a quarter. The learning loop is real — every cycle is sharper than the last.",
    name: "Priya S.",
    role: "CMO, Cobalt",
  },
];

function Testimonials() {
  return (
    <section className="border-y border-line bg-muted/40 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="Loved by teams"
          title="Marketers get their time back"
          subtitle="Real results from teams running AMP in production."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {QUOTES.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-3xl border border-line bg-surface p-7 shadow-soft"
            >
              <div className="amp-gradient-text text-3xl font-bold leading-none">
                &ldquo;
              </div>
              <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-ink">
                {t.q}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-sm font-semibold text-white">
                  {t.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{t.name}</span>
                  <span className="block text-xs text-ink-muted">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── FAQ ─────────────────────────────────────────────────────────────── */
const FAQS = [
  {
    q: "Do I lose control of my brand?",
    a: "Never. AMP drafts everything from your Brand Brain, but nothing publishes without your approval. You stay in the loop.",
  },
  {
    q: "How long until I see content?",
    a: "Connect a website and AMP builds your Brand Brain in about five minutes, then proposes a strategy you can approve immediately.",
  },
  {
    q: "Which channels are supported?",
    a: "Growth and Scale plans publish to unlimited channels including social, email, and your blog. Starter covers two channels.",
  },
  {
    q: "Is my data kept private?",
    a: "Your Brand Brain and content live in your own workspace. We never train shared models on your proprietary business data.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Plans are month-to-month with no lock-in, and you can export your content whenever you like.",
  },
];

function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="FAQ"
        title="Questions, answered"
        subtitle="Still curious? Reach out and a human will help."
      />
      <div className="mt-10 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
        {FAQS.map((f) => (
          <details key={f.q} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink">
              {f.q}
              <span className="ml-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ── CTA band ────────────────────────────────────────────────────────── */
function CtaBand() {
  return (
    <section className="px-5 pb-20 lg:pb-24">
      <div className="amp-aurora mx-auto max-w-6xl rounded-3xl px-8 py-14 text-center shadow-card">
        <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Put your marketing on autopilot
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-ink-muted">
          Build your Brand Brain free in minutes. No card required — cancel
          anytime.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="amp-btn-gradient rounded-xl px-6 py-3 text-sm font-semibold shadow-glow transition"
          >
            Start free trial
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-line bg-surface px-6 py-3 text-sm font-medium text-ink transition hover:shadow-soft"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────────────────────── */
function SiteFooter() {
  return (
    <footer className="border-t border-line bg-muted/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-ink-muted">
            The autonomous marketing platform that learns your brand and ships
            for you.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          {[
            { h: "Product", items: ["Features", "Pricing", "Brand Brain", "Changelog"] },
            { h: "Company", items: ["About", "Blog", "Careers", "Contact"] },
            { h: "Legal", items: ["Privacy", "Terms", "Security", "Status"] },
          ].map((col) => (
            <div key={col.h}>
              <p className="font-semibold text-ink">{col.h}</p>
              <ul className="mt-3 space-y-2 text-ink-muted">
                {col.items.map((i) => (
                  <li key={i}>
                    <a href="#" className="transition hover:text-ink">
                      {i}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-5 text-xs text-ink-muted">
          © {new Date().getFullYear()} Autonomous Marketing Platform. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}

/* ── Shared bits ─────────────────────────────────────────────────────── */
function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-ink-muted">{subtitle}</p>}
    </div>
  );
}

function FeatureIcon({ name }: { name: string }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "brain":
      return (
        <svg {...common}>
          <path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 2 4 3 3 0 0 0 5 1V4a3 3 0 0 0-3-1z" />
          <path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-2 4 3 3 0 0 1-5 1" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2z" />
          <path d="M9 4v14M15 6v14" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M3 3v18h18M7 14l3-3 3 3 5-6" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
}
