import type { BrandScanResult, ConfidenceScored } from "@amp/shared";

/**
 * Confidence scoring utilities for the Brand Brain.
 *
 * Every extracted field carries a 0..1 confidence derived from source
 * corroboration. When multiple pages agree on a fact, confidence rises.
 */

export function overallConfidence(scan: BrandScanResult): number {
  const scored: (ConfidenceScored | undefined)[] = [
    scan.businessName,
    scan.phone,
    scan.email,
    scan.address,
    scan.brandColors,
    scan.logoUrl,
  ];
  const listScores = [
    ...scan.services.map((s) => s.confidence),
    ...scan.socialLinks.map((s) => s.confidence),
    ...scan.reviews.map((s) => s.confidence),
  ];
  const all = [...scored.filter(Boolean).map((s) => s!.confidence), ...listScores];
  if (!all.length) return 0;
  return Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 100) / 100;
}

/** Boosts confidence for a fact corroborated by N independent sources. */
export function corroborate(base: number, sources: number): number {
  return Math.min(1, base + (sources - 1) * 0.15);
}

export function confidenceLabel(score: number): "low" | "medium" | "high" {
  if (score >= 0.8) return "high";
  if (score >= 0.5) return "medium";
  return "low";
}

export function requiresReview(score: number): boolean {
  return score < 0.5;
}
