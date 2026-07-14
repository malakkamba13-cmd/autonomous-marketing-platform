import * as cheerio from "cheerio";
import type { CrawledPage } from "./crawler";
import type { BrandScanResult, ConfidenceScored } from "@amp/shared";

/**
 * Extracts structured business facts from crawled pages, each tagged with a
 * confidence score and the source URL it was derived from. This powers the
 * AI Brand Brain's editable, source-attributed profile.
 */

function confidenceFromOccurrence(count: number): number {
  return Math.min(1, 0.4 + count * 0.2);
}

export function extractBusinessName(pages: CrawledPage[]): ConfidenceScored<string> | undefined {
  const home = pages.find((p) => p.url.endsWith("/") || p.url.split("/").length <= 4);
  const candidates = new Map<string, number>();
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    const og = $('meta[property="og:site_name"]').attr("content");
    const title = $("title").first().text().split("|")[0].trim();
    const h1 = $("h1").first().text().trim();
    for (const c of [og, title, h1]) {
      if (c && c.length > 1 && c.length < 80) {
        candidates.set(c, (candidates.get(c) ?? 0) + 1);
      }
    }
  }
  const best = [...candidates.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!best) return undefined;
  return {
    value: best[0],
    confidence: confidenceFromOccurrence(best[1]),
    sourceUrl: home?.url,
  };
}

export function extractContact(pages: CrawledPage[]): {
  phone?: ConfidenceScored<string>;
  email?: ConfidenceScored<string>;
  address?: ConfidenceScored<string>;
} {
  let phone: ConfidenceScored<string> | undefined;
  let email: ConfidenceScored<string> | undefined;
  let address: ConfidenceScored<string> | undefined;
  const phoneRe = /(\+?\d[\d\s().-]{7,}\d)/;
  const emailRe = /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i;

  for (const p of pages) {
    const phones = p.text.match(new RegExp(phoneRe.source, "g")) ?? [];
    const emails = p.text.match(new RegExp(emailRe.source, "g")) ?? [];
    if (!phone && phones.length) {
      phone = { value: phones[0].trim(), confidence: 0.7, sourceUrl: p.url };
    }
    if (!email && emails.length) {
      email = { value: emails[0].toLowerCase(), confidence: 0.8, sourceUrl: p.url };
    }
    const addrMatch = p.text.match(
      /\d{1,5}\s[\w\s.]{3,}(street|st|avenue|ave|road|rd|lane|ln|drive|dr|boulevard|blvd)/i,
    );
    if (!address && addrMatch) {
      address = { value: addrMatch[0].trim(), confidence: 0.6, sourceUrl: p.url };
    }
  }
  return { phone, email, address };
}

export function extractSocialLinks(pages: CrawledPage[]): ConfidenceScored<{
  platform: string;
  url: string;
}>[] {
  const platforms = ["facebook", "instagram", "linkedin", "twitter", "x.com", "youtube"];
  const found = new Map<string, { platform: string; url: string }>();
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href") ?? "";
      for (const plat of platforms) {
        if (href.includes(plat) && !found.has(plat)) {
          found.set(plat, {
            platform: plat.replace("x.com", "x"),
            url: href,
          });
        }
      }
    });
  }
  return [...found.values()].map((v) => ({ value: v, confidence: 0.9, sourceUrl: undefined }));
}

export function extractServices(pages: CrawledPage[]): ConfidenceScored<{
  name: string;
  description?: string;
}>[] {
  const services: ConfidenceScored<{ name: string; description?: string }>[] = [];
  const headings = new Set<string>();
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    $("h2, h3, .service, .service-card, [class*='service']").each((_, el) => {
      const name = $(el).find("h2, h3, .title").first().text().trim() || $(el).text().trim().slice(0, 60);
      if (name && name.length > 2 && name.length < 80 && !headings.has(name.toLowerCase())) {
        headings.add(name.toLowerCase());
        services.push({
          value: { name, description: $(el).text().trim().slice(0, 200) },
          confidence: 0.6,
          sourceUrl: p.url,
        });
      }
    });
  }
  return services.slice(0, 25);
}

export function extractBrandColors(pages: CrawledPage[]): ConfidenceScored<{
  primary: string;
  secondary?: string;
  accent?: string;
}> | undefined {
  const colors = new Set<string>();
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    $("[style], *").each((_, el) => {
      const style = $(el).attr("style") ?? "";
      const matches = style.match(/#([0-9a-f]{6}|[0-9a-f]{3})/gi);
      matches?.forEach((m) => colors.add(m.toLowerCase()));
    });
  }
  const list = [...colors].slice(0, 3);
  if (!list.length) return undefined;
  return {
    value: { primary: list[0], secondary: list[1], accent: list[2] },
    confidence: 0.5,
    sourceUrl: pages[0]?.url,
  };
}

export function extractLogo(pages: CrawledPage[]): ConfidenceScored<string> | undefined {
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    const logo =
      $("header img, .logo img, [class*='logo'] img, a.brand img").first().attr("src") ||
      $("link[rel='icon']").attr("href");
    if (logo) {
      const abs = logo.startsWith("http") ? logo : new URL(logo, p.url).toString();
      return { value: abs, confidence: 0.8, sourceUrl: p.url };
    }
  }
  return undefined;
}

export function extractReviews(pages: CrawledPage[]): ConfidenceScored<{
  text: string;
  rating?: number;
}>[] {
  const reviews: ConfidenceScored<{ text: string; rating?: number }>[] = [];
  for (const p of pages) {
    const $ = cheerio.load(p.html);
    $("[class*='review'], [class*='testimonial'], blockquote").each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 20 && text.length < 400) {
        const ratingMatch = $(el).text().match(/(\d(?:\.\d)?)\s*\/\s*5|★{1,5}/);
        reviews.push({
          value: { text, rating: ratingMatch ? Number(ratingMatch[1] ?? ratingMatch[0].length) : undefined },
          confidence: 0.7,
          sourceUrl: p.url,
        });
      }
    });
  }
  return reviews.slice(0, 20);
}

/** Orchestrates all extractors into a single BrandScanResult. */
export function buildBrandScanResult(pages: CrawledPage[]): BrandScanResult {
  const contact = extractContact(pages);
  return {
    businessName: extractBusinessName(pages),
    phone: contact.phone,
    email: contact.email,
    address: contact.address,
    services: extractServices(pages),
    serviceAreas: [],
    reviews: extractReviews(pages),
    faqs: [],
    socialLinks: extractSocialLinks(pages),
    brandColors: extractBrandColors(pages),
    typography: undefined,
    voiceTone: undefined,
    logoUrl: extractLogo(pages),
  };
}
