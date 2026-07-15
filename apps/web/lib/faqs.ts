/**
 * Single source of truth for AMP Roofing FAQ content.
 * Imported by both the homepage (server component) and the Orbi chat
 * widget (client component) — keep edits here so they never drift.
 *
 * - `label`: short chip shown in Orbi's quick-reply row
 * - `q` / `a`: question + answer rendered on the homepage
 * - `keys`: lower-cased keywords Orbi matches against visitor input
 */
export type Faq = {
  label: string;
  q: string;
  a: string;
  keys: string[];
};

export const FAQS: Faq[] = [
  {
    label: "Pricing",
    q: "How much does a new roof cost?",
    a: "Most homes land between $9,000 and $22,000 depending on size, pitch, and material. Your free estimate will be exact — no range games.",
    keys: [
      "cost",
      "price",
      "pricing",
      "how much",
      "quote",
      "estimate",
      "$",
      "expensive",
      "cheap",
    ],
  },
  {
    label: "Timeline",
    q: "How long does installation take?",
    a: "A typical residential re-roof is one to two days. We protect landscaping and magnet-sweep the yard when we're done.",
    keys: [
      "long",
      "timeline",
      "time",
      "install",
      "take",
      "days",
      "how many",
      "week",
    ],
  },
  {
    label: "Insurance",
    q: "Do you help with insurance claims?",
    a: "Yes. We document the damage, meet your adjuster, and handle the paperwork so storm repairs cost you only your deductible.",
    keys: [
      "insurance",
      "claim",
      "adjuster",
      "storm",
      "hail",
      "wind",
      "damage",
      "deductible",
      "hurt",
    ],
  },
  {
    label: "Warranty",
    q: "What does the warranty cover?",
    a: "Our 25-year workmanship warranty covers installation. Manufacturer coverage on the shingles is registered separately.",
    keys: ["warranty", "guarantee", "cover", "years", "25", "warrant"],
  },
  {
    label: "Licensing",
    q: "Are you licensed and insured?",
    a: "Fully licensed, bonded, and insured, with certifications from GAF, Owens Corning, and CertainTeed.",
    keys: [
      "license",
      "licensed",
      "insured",
      "bonded",
      "certified",
      "certification",
      "gaf",
      "owens",
      "certainteed",
    ],
  },
];
