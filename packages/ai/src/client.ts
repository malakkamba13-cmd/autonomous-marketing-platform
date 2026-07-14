import { getEnv } from "@amp/config";
import { logger } from "@amp/config";

/**
 * Thin OpenAI client wrapper. Lazily imports the SDK so the package can be
 * imported in environments without the dependency installed (e.g. tests).
 */

export interface CompletionOptions {
  prompt: string;
  system?: string;
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
}

export interface CompletionResult {
  text: string;
  usage: { promptTokens: number; completionTokens: number };
  model: string;
}

export async function complete(opts: CompletionOptions): Promise<CompletionResult> {
  const env = getEnv();
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  const OpenAI = (await import("openai")).default;
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const model = env.OPENAI_MODEL;

  const response = await client.chat.completions.create({
    model,
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.maxTokens ?? 1500,
    response_format: opts.json ? { type: "json_object" } : undefined,
    messages: [
      ...(opts.system ? [{ role: "system" as const, content: opts.system }] : []),
      { role: "user" as const, content: opts.prompt },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";
  logger.debug("ai completion", {
    model,
    tokens: response.usage?.total_tokens,
  });
  return {
    text,
    model,
    usage: {
      promptTokens: response.usage?.prompt_tokens ?? 0,
      completionTokens: response.usage?.completion_tokens ?? 0,
    },
  };
}

/** Convenience: request a JSON object and parse it with a Zod schema. */
export async function completeJson<T>(
  opts: CompletionOptions,
  parse: (raw: string) => T,
): Promise<T> {
  const res = await complete({ ...opts, json: true });
  return parse(res.text);
}
