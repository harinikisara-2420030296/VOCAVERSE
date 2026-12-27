import { z } from "zod";
import {
  AIProviderName,
  getConfiguredAIProvider,
  isProviderKeyConfigured,
} from "../env";
import { prisma } from "../prisma";

export interface AICallOptions<T> {
  userId?: string | null;
  agentName: string;
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
}

export interface AICallResult<T> {
  ok: boolean;
  data?: T;
  source: "ai" | "fallback";
  provider: AIProviderName;
  model: string;
  error?: string;
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Could not parse structured JSON from AI response");
  }
}

async function callGemini(systemPrompt: string, userPrompt: string, temperature: number) {
  const apiKey = process.env.GEMINI_API_KEY!;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(18000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const json = await res.json();
  const text: string =
    json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return { text, model };
}

async function callAnthropic(
  systemPrompt: string,
  userPrompt: string,
  temperature: number
) {
  const apiKey = process.env.ANTHROPIC_API_KEY!;
  const model = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest";

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 2200,
      temperature,
      system: `${systemPrompt}\nAlways respond with valid JSON only.`,
      messages: [{ role: "user", content: userPrompt }],
    }),
    signal: AbortSignal.timeout(18000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const json = await res.json();
  const text: string = json?.content?.[0]?.text ?? "";
  return { text, model };
}

async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  temperature: number
) {
  const apiKey = process.env.OPENAI_API_KEY!;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(18000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const json = await res.json();
  const text: string = json?.choices?.[0]?.message?.content ?? "";
  return { text, model };
}

export async function invokeStructuredAI<T>(
  opts: AICallOptions<T>
): Promise<AICallResult<T>> {
  const provider = getConfiguredAIProvider();
  const start = Date.now();
  const defaultModel =
    provider === "gemini"
      ? process.env.GEMINI_MODEL || "gemini-2.5-flash"
      : provider === "anthropic"
        ? process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-latest"
        : process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!isProviderKeyConfigured(provider)) {
    return {
      ok: false,
      source: "fallback",
      provider,
      model: defaultModel,
      error: `AI provider "${provider}" API key not configured; using curated fallback bank.`,
    };
  }

  try {
    const temperature = opts.temperature ?? 0.4;
    const rawResult =
      provider === "gemini"
        ? await callGemini(opts.systemPrompt, opts.userPrompt, temperature)
        : provider === "anthropic"
          ? await callAnthropic(opts.systemPrompt, opts.userPrompt, temperature)
          : await callOpenAI(opts.systemPrompt, opts.userPrompt, temperature);

    const parsedJson = extractJsonObject(rawResult.text);
    const validated = opts.schema.safeParse(parsedJson);

    const durationMs = Date.now() - start;

    if (!validated.success) {
      await logAiUsage({
        userId: opts.userId,
        agentName: opts.agentName,
        provider,
        model: rawResult.model,
        durationMs,
        usedFallback: true,
        status: "validation_failed",
      });
      return {
        ok: false,
        source: "fallback",
        provider,
        model: rawResult.model,
        error: "AI response failed schema validation",
      };
    }

    await logAiUsage({
      userId: opts.userId,
      agentName: opts.agentName,
      provider,
      model: rawResult.model,
      durationMs,
      usedFallback: false,
      status: "success",
    });

    return {
      ok: true,
      data: validated.data,
      source: "ai",
      provider,
      model: rawResult.model,
    };
  } catch (err) {
    const durationMs = Date.now() - start;
    await logAiUsage({
      userId: opts.userId,
      agentName: opts.agentName,
      provider,
      model: defaultModel,
      durationMs,
      usedFallback: true,
      status: "error",
    });
    return {
      ok: false,
      source: "fallback",
      provider,
      model: defaultModel,
      error: err instanceof Error ? err.message : "AI request failed",
    };
  }
}

async function logAiUsage(entry: {
  userId?: string | null;
  agentName: string;
  provider: string;
  model: string;
  durationMs: number;
  usedFallback: boolean;
  status: string;
}) {
  try {
    await prisma.aIUsageLog.create({
      data: {
        userId: entry.userId ?? undefined,
        agentName: entry.agentName,
        provider: entry.provider,
        model: entry.model,
        durationMs: entry.durationMs,
        usedFallback: entry.usedFallback,
        status: entry.status,
      },
    });
  } catch {
    // non-fatal telemetry failure (e.g. during unit tests without DB)
  }
}
