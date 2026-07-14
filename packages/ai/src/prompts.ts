/**
 * Prompt registry. Prompts are versioned in the database (`PromptVersion`)
 * but this module provides the canonical defaults used when no DB version
 * is active. Keeps system prompts centralized and reviewable.
 */

export const PROMPTS = {
  brandScan: {
    purpose: "brand_scan",
    model: "gpt-4o-mini",
    temperature: 0.2,
    system:
      "You are a meticulous brand analyst. Given raw text extracted from a business website, " +
      "extract structured business facts: name, industry, value proposition, target audience, " +
      "services, tone of voice, and FAQs. Respond strictly as JSON.",
  },
  strategy: {
    purpose: "strategy",
    model: "gpt-4o",
    temperature: 0.7,
    system:
      "You are a senior marketing strategist. Using the Brand Brain, produce a 30-day marketing " +
      "strategy with campaigns, content pillars, keywords, funnels, and seasonal campaigns as JSON.",
  },
  content: {
    purpose: "content",
    model: "gpt-4o-mini",
    temperature: 0.8,
    system:
      "You are a creative copywriter embedded in a brand's voice. Generate platform-native content " +
      "consistent with the Brand Brain. Return JSON with body, caption, hashtags, and imagePrompts.",
  },
} as const;

export type PromptPurpose = keyof typeof PROMPTS;
