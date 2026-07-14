/**
 * Shared domain types used across apps and packages.
 */

export type ID = string;

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiErrorShape {
  error: string;
  code: string;
  details?: unknown;
}

export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

export interface ConfidenceScored<T = unknown> {
  value: T;
  confidence: number; // 0..1
  sourceUrl?: string;
}

export interface BrandScanResult {
  businessName?: ConfidenceScored<string>;
  phone?: ConfidenceScored<string>;
  email?: ConfidenceScored<string>;
  address?: ConfidenceScored<string>;
  services: ConfidenceScored<{ name: string; description?: string }>[];
  serviceAreas: ConfidenceScored<string>[];
  reviews: ConfidenceScored<{ text: string; rating?: number }>[];
  faqs: ConfidenceScored<{ question: string; answer: string }>[];
  socialLinks: ConfidenceScored<{ platform: string; url: string }>[];
  brandColors?: ConfidenceScored<{
    primary: string;
    secondary?: string;
    accent?: string;
  }>;
  typography?: ConfidenceScored<{ headingFont: string; bodyFont: string }>;
  voiceTone?: ConfidenceScored<string>;
  logoUrl?: ConfidenceScored<string>;
}
