import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@amp/auth";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Orbi } from "@/components/Orbi";
import { FAQS } from "@/lib/faqs";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteNav />
      <Hero />
      <TrustStrip />
      <Marquee />
      <Services />
      <Stats />
      <Process />
      <Guarantees />
      <Testimonials />
      <Faq />
      <CtaBand />
      <SiteFooter />
      <Orbi />
    </div>
  );
}

/* ── Nav ─────────────────────────────────────────────────────────────── */
function SiteNav() {
  const links = [
    { href: "#services", label: "Services" },
    { href: "#process", label: "How it works" },
    { href: "#guarantees", label: "Warranty" },
    { href: "#faq", label: "FAQ" },
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-900/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-white/70 transition hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="amp-btn-gradient rounded-xl px-4 py-2 text-sm font-semibold shadow-glow transition"
          >
            Free estimate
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
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
            Licensed · Bonded · Insured
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Roofs built to{" "}
            <span className="bg-accent-500 px-2 py-0.5 text-white">
              outlast the weather
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">
            AMP Roofing installs, repairs, and replaces residential and commercial
            roofs across the metro — backed by a workmanship warranty that
            actually holds.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="amp-btn-gradient rounded-xl px-6 py-3 text-sm font-semibold shadow-glow transition"
            >
              Get a free estimate
            </Link>
            <Link
              href="#services"
              className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              See our services
            </Link>
          </div>
          <div className="mt-9 flex items-center gap-7">
            {[
              { v: "18", l: "years in business" },
              { v: "2,400+", l: "roofs completed" },
              { v: "25 yr", l: "workmanship warranty" },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-2xl font-bold text-white">{s.v}</p>
                <p className="text-xs text-white/55">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <HeroPhoto />
      </div>
    </section>
  );
}

/* Placeholder for a real crew / finished-roof photo. Swap the inner block
   for an <Image> once real photography is available. */
function HeroPhoto() {
  return (
    <div className="animate-fade-up [animation-delay:120ms]">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-brand-800 shadow-card">
        <div className="aspect-[4/3] w-full bg-gradient-to-br from-brand-700 to-brand-900" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 to-transparent" />
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 h-full w-full text-accent-500/80"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinejoin="round"
        >
          <path d="M40 200 L200 70 L360 200 Z" fill="currentColor" fillOpacity="0.12" />
          <path d="M40 200 L200 70 L360 200" />
          <path d="M70 200 L200 95 L330 200" strokeWidth="3" opacity="0.5" />
          <line x1="20" y1="200" x2="380" y2="200" />
        </svg>
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <span className="rounded-full bg-accent-500 px-3 py-1 text-xs font-semibold text-white shadow-glow">
            ★ 4.9 / 5 · 600+ reviews
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            Free 30-min inspection
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Trust strip ─────────────────────────────────────────────────────── */
function TrustStrip() {
  const certs = ["GAF Certified", "Owens Corning Preferred", "BBB A+", "CertainTeed"];
  return (
    <section className="border-y border-line bg-muted/50 py-8">
      <div className="mx-auto max-w-6xl px-5 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-muted">
          Certified installers &amp; rated by homeowners
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm font-semibold text-ink-muted/80">
          {certs.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Scrolling divider bar ──────────────────────────────────────────── */
const MARQUEE = [
  "Roof replacement",
  "Storm damage repair",
  "Gutter installation",
  "Serving Metro &amp; suburbs",
  "Insurance claim help",
  "Free estimates",
  "25-year warranty",
  "Licensed &amp; insured",
];

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="overflow-hidden border-y border-brand-900/60 bg-brand-900 py-3.5">
      <div className="amp-marquee">
        {items.map((t, i) => (
          <span
            key={i}
            className="flex items-center whitespace-nowrap px-6 text-sm font-semibold uppercase tracking-wide text-white/85"
          >
            {t}
            <span className="ml-6 text-accent-500">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Services ────────────────────────────────────────────────────────── */
const SERVICES = [
  {
    title: "Roof replacement",
    body: "Tear-off and full re-roof with architectural shingles or metal — done clean and on schedule.",
    icon: "roof",
  },
  {
    title: "Storm & leak repair",
    body: "Fast response for wind, hail, and active leaks. We stop the damage and document it for insurance.",
    icon: "droplet",
  },
  {
    title: "Gutters &amp; flashing",
    body: "Seamless gutters, downspouts, and flashing that keep water moving away from your foundation.",
    icon: "wrench",
  },
  {
    title: "Attic &amp; ventilation",
    body: "Proper ventilation and insulation that extend roof life and cut cooling costs.",
    icon: "home",
  },
  {
    title: "Skylights &amp; chimneys",
    body: "Leak-proof skylight swaps and chimney flashing rebuilt to last through every season.",
    icon: "sun",
  },
  {
    title: "Insurance claims",
    body: "We meet your adjuster, scope the damage, and handle the paperwork so you don't have to.",
    icon: "shield",
  },
];

function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="What we do"
        title="Roofing services, done right"
        subtitle="One crew, start to finish — no subcontractors, no surprises on the final invoice."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <div
            key={s.title}
            className="group rounded-3xl border border-line bg-surface p-6 shadow-soft transition hover:-translate-y-1 hover:border-accent-400 hover:shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500 text-white shadow-glow transition group-hover:scale-105">
              <ServiceIcon name={s.icon} />
            </div>
            <h3
              className="mt-4 text-lg font-semibold text-ink transition group-hover:text-accent-600"
              dangerouslySetInnerHTML={{ __html: s.title }}
            />
            <p
              className="mt-2 text-sm leading-relaxed text-ink-muted"
              dangerouslySetInnerHTML={{ __html: s.body }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Stats band ─────────────────────────────────────────────────────── */
const STATS = [
  { v: "18 yrs", l: "in business" },
  { v: "2,400+", l: "roofs installed" },
  { v: "25 yr", l: "workmanship warranty" },
  { v: "4.9★", l: "from 600+ reviews" },
];

function Stats() {
  return (
    <section className="border-y border-line bg-brand-900 text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.l} className="text-center">
            <p className="text-3xl font-extrabold text-accent-500 sm:text-4xl">
              {s.v}
            </p>
            <p className="mt-1 text-xs uppercase tracking-wide text-white/60">
              {s.l}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Process ─────────────────────────────────────────────────────────── */
const STEPS = [
  {
    n: "01",
    title: "Free inspection & estimate",
    body: "We walk the roof, take photos, and send a clear written estimate — usually within 24 hours.",
  },
  {
    n: "02",
    title: "Materials &amp; schedule",
    body: "Pick your shingle and start date. We pull permits and protect landscaping before we begin.",
  },
  {
    n: "03",
    title: "Install &amp; clean-up",
    body: "Our crew installs to manufacturer spec, then magnet-sweeps the yard. You get photos of the final roof.",
  },
];

function Process() {
  return (
    <section id="process" className="border-y border-line bg-muted/40 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="How it works"
          title="From estimate to done in three steps"
          subtitle="No pushy sales tactics. Just a straightforward job done by people who live here."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="group relative rounded-3xl border border-line bg-surface p-7 shadow-soft transition hover:-translate-y-1 hover:border-accent-400 hover:shadow-card"
            >
              <span className="text-3xl font-bold text-accent-500">{s.n}</span>
              <h3
                className="mt-3 text-lg font-semibold text-ink"
                dangerouslySetInnerHTML={{ __html: s.title }}
              />
              <p
                className="mt-2 text-sm leading-relaxed text-ink-muted"
                dangerouslySetInnerHTML={{ __html: s.body }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Guarantees (replaces SaaS pricing) ────────────────────────────── */
const GUARANTEES = [
  {
    title: "25-year workmanship warranty",
    body: "If our installation fails, we fix it — no charge, no arguments, for a quarter century.",
    icon: "shield",
  },
  {
    title: "Manufacturer material warranty",
    body: "As certified installers we register your shingles for full manufacturer coverage.",
    icon: "roof",
  },
  {
    title: "Insurance claim support",
    body: "We scope the damage, meet your adjuster, and handle the paperwork end to end.",
    icon: "clipboard",
  },
];

function Guarantees() {
  return (
    <section id="guarantees" className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="The fine print, in your favor"
        title="Guarantees you can actually use"
        subtitle="We stand behind the roof long after the truck leaves."
      />
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {GUARANTEES.map((g) => (
          <div
            key={g.title}
            className="group flex flex-col rounded-3xl border border-line bg-surface p-7 shadow-soft transition hover:-translate-y-1 hover:border-accent-400 hover:shadow-card"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500 text-white shadow-glow transition group-hover:scale-105">
              <ServiceIcon name={g.icon} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-ink">{g.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{g.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Testimonials ───────────────────────────────────────────────────── */
const QUOTES = [
  {
    q: "After the hailstorm they had a tarp on the same day and the full roof done the next week. Insurance handled it all.",
    name: "Marcus T.",
    role: "Homeowner, Northside",
  },
  {
    q: "Cleanest crew I've ever had on my property. They magnet-swept for nails and left the yard better than they found it.",
    name: "Elena R.",
    role: "Homeowner, Westlake",
  },
  {
    q: "Straightforward estimate, no upsell, and the 25-year warranty is real — they came back to fix a vent at no cost.",
    name: "David K.",
    role: "Property manager",
  },
];

function Testimonials() {
  return (
    <section className="border-y border-line bg-muted/40 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow="Homeowner reviews"
          title="Neighbors who'd call us again"
          subtitle="Real roofs, real warranties, real follow-through."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {QUOTES.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-3xl border border-line bg-surface p-7 shadow-soft"
            >
              <div className="text-3xl font-bold leading-none text-accent-500">
                &ldquo;
              </div>
              <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-ink">
                {t.q}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-900 text-sm font-semibold text-white">
                  {t.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {t.name}
                  </span>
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

/* ── FAQ ───────────────────────────────────────────────────────────── */
function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 lg:py-24">
      <SectionHeading
        eyebrow="FAQ"
        title="Questions, answered"
        subtitle="Still curious? Call us or ask Orbi in the corner."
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

/* ── CTA band ───────────────────────────────────────────────────────── */
function CtaBand() {
  return (
    <section className="px-5 pb-20 lg:pb-24">
      <div className="amp-aurora mx-auto max-w-6xl rounded-3xl px-8 py-14 text-center shadow-card">
        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Get your free roof estimate
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-white/70">
          A 30-minute inspection and a clear written quote — no pressure, no
          obligation.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="amp-btn-gradient rounded-xl px-6 py-3 text-sm font-semibold shadow-glow transition"
          >
            Book my inspection
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ─────────────────────────────────────────────────────────── */
function SiteFooter() {
  return (
    <footer className="border-t border-line bg-brand-900 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm text-white/60">
            Licensed, bonded, and insured roofing for homes and businesses
            across the metro.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          {[
            {
              h: "Services",
              items: ["Replacement", "Repairs", "Gutters", "Insurance"],
            },
            {
              h: "Company",
              items: ["About", "Reviews", "Careers", "Contact"],
            },
            {
              h: "Legal",
              items: ["Privacy", "Terms", "Warranty", "License"],
            },
          ].map((col) => (
            <div key={col.h}>
              <p className="font-semibold text-white">{col.h}</p>
              <ul className="mt-3 space-y-2 text-white/60">
                {col.items.map((i) => (
                  <li key={i}>
                    <a href="#" className="transition hover:text-white">
                      {i}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 py-5 text-xs text-white/50">
          © {new Date().getFullYear()} AMP Roofing. All rights reserved.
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
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-600">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-ink-muted">{subtitle}</p>}
    </div>
  );
}

function ServiceIcon({ name }: { name: string }) {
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
    case "roof":
      return (
        <svg {...common}>
          <path d="M3 11 12 4l9 7" />
          <path d="M5 10v9h14v-9" />
          <path d="M9 19v-5h6v5" />
        </svg>
      );
    case "droplet":
      return (
        <svg {...common}>
          <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
        </svg>
      );
    case "wrench":
      return (
        <svg {...common}>
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8 7.2 20l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.3-2.3 2.6-2.6z" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="M4 11 12 4l8 7" />
          <path d="M6 10v9h12v-9" />
          <path d="M10 19v-5h4v5" />
        </svg>
      );
    case "sun":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "clipboard":
      return (
        <svg {...common}>
          <rect x="6" y="4" width="12" height="17" rx="2" />
          <path d="M9 4a3 3 0 0 1 6 0" />
          <path d="M9 12h6M9 16h6" />
        </svg>
      );
    default:
      return null;
  }
}
