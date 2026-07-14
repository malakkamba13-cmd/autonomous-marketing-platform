import { getEnv } from "@amp/config";
import { isValidUrl, normalizeDomain } from "@amp/shared";
import * as cheerio from "cheerio";

export interface CrawlOptions {
  maxPages?: number;
  concurrency?: number;
  timeoutMs?: number;
  sameDomainOnly?: boolean;
}

export interface CrawledPage {
  url: string;
  title: string;
  html: string;
  text: string;
  links: string[];
  status: number;
}

const DEFAULT_PAGE_TYPES = [
  "home",
  "about",
  "services",
  "service",
  "locations",
  "location",
  "contact",
  "testimonials",
  "reviews",
  "faq",
];

/**
 * Lightweight, dependency-light website crawler.
 *
 * Uses the global `fetch` (Node 20+) to retrieve pages and `cheerio` to parse
 * them. Respects same-domain scoping and a configurable page budget. This is
 * the foundation the Brand Scanner (Phase 2) builds on. In production it is
 * replaced/extended by a Playwright-backed crawler for JS-heavy sites.
 */
export class WebsiteCrawler {
  private visited = new Set<string>();
  private queue: string[] = [];
  private domain = "";

  constructor(private options: CrawlOptions = {}) {}

  async crawl(startUrl: string): Promise<CrawledPage[]> {
    if (!isValidUrl(startUrl)) throw new Error(`Invalid start URL: ${startUrl}`);
    this.domain = normalizeDomain(new URL(startUrl).origin);
    this.queue = [startUrl];
    const results: CrawledPage[] = [];
    const max = this.options.maxPages ?? 20;
    const concurrency = this.options.concurrency ?? getEnv().CRAWLER_CONCURRENCY;

    while (this.queue.length > 0 && results.length < max) {
      const batch = this.queue.splice(0, concurrency);
      const pages = await Promise.all(batch.map((url) => this.fetchPage(url)));
      for (const page of pages) {
        if (!page) continue;
        results.push(page);
        for (const link of page.links) {
          if (this.shouldCrawl(link, results.length, max)) {
            this.queue.push(link);
          }
        }
      }
    }
    return results;
  }

  /** Crawls only the highest-value pages for a brand scan. */
  async crawlBrandPages(startUrl: string): Promise<CrawledPage[]> {
    const all = await this.crawl(startUrl);
    const scored = all
      .map((p) => ({ p, score: this.pageRelevance(p.url, p.title) }))
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 12).map((s) => s.p);
  }

  private pageRelevance(url: string, title: string): number {
    const lower = `${url} ${title}`.toLowerCase();
    return DEFAULT_PAGE_TYPES.reduce(
      (acc, type) => (lower.includes(type) ? acc + 1 : acc),
      0,
    );
  }

  private shouldCrawl(url: string, crawled: number, max: number): boolean {
    if (this.visited.has(url)) return false;
    if (crawled >= max) return false;
    if (!isValidUrl(url)) return false;
    if (this.options.sameDomainOnly !== false) {
      try {
        if (normalizeDomain(new URL(url).origin) !== this.domain) return false;
      } catch {
        return false;
      }
    }
    this.visited.add(url);
    return true;
  }

  private async fetchPage(url: string): Promise<CrawledPage | null> {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "AMP-BrandScanner/1.0" },
        signal: AbortSignal.timeout(this.options.timeoutMs ?? getEnv().CRAWLER_TIMEOUT_MS),
      });
      if (!res.ok) return null;
      const html = await res.text();
      const $ = cheerio.load(html);
      const text = $("body").text().replace(/\s+/g, " ").trim();
      const links = $("a[href]")
        .map((_, el) => $(el).attr("href"))
        .get()
        .map((href) => this.resolve(url, href))
        .filter((l): l is string => !!l);
      return {
        url,
        title: $("title").first().text().trim() || url,
        html,
        text,
        links: [...new Set(links)],
        status: res.status,
      };
    } catch {
      return null;
    }
  }

  private resolve(base: string, href: string | undefined): string | null {
    if (!href) return null;
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:"))
      return null;
    try {
      return new URL(href, base).toString();
    } catch {
      return null;
    }
  }
}
