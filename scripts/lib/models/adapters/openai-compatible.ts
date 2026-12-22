/**
 * The OpenAI-compatible provider (LM Studio, OpenAI, OpenRouter, Ollama, vLLM): chat completion, JSON chat completion
 * with one re-ask, and `openAiCompatibleProvider` as a `ModelProvider`; embeddings and the health check are extras
 * outside the interface.
 */
import { existsSync } from "node:fs";
import type { CompleteResult, ModelProvider, Tokens } from "../provider.js";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmClientConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  requestTimeoutMs: number;
};

type ModelsListResponse = {
  data?: Array<{ id?: string }>;
};

/** The `usage` an OpenAI-compatible server returns; `cost` is OpenRouter's, in USD. */
type ChatUsage = { prompt_tokens?: number; completion_tokens?: number; prompt_tokens_details?: { cached_tokens?: number }; cost?: number };

type ChatCompletionResponse = {
  model?: string;
  usage?: ChatUsage;
  choices?: Array<{
    message?: {
      content?: string | null;
      reasoning_content?: string | null;
    };
    finish_reason?: string | null;
  }>;
};

function extractMessageText(message: {
  content?: string | null;
  reasoning_content?: string | null;
}): string {
  const content = (message.content ?? "").trim();
  if (content) return content;

  const reasoning = (message.reasoning_content ?? "").trim();
  if (reasoning) {
    throw new Error(
      "LLM returned empty content but filled reasoning_content — increase LLM_REQUEST_TIMEOUT_MS / max_tokens, or use a non-reasoning model preset in LM Studio",
    );
  }

  return "";
}

const DEFAULT_TIMEOUT_MS = 600_000;

function isRunningInContainer(): boolean {
  if (process.env["REMOTE_CONTAINERS"] === "true") return true;
  return existsSync("/.dockerenv");
}

function defaultBaseUrl(): string {
  return isRunningInContainer()
    ? "http://host.docker.internal:1234/v1"
    : "http://127.0.0.1:1234/v1";
}

/** Strip LangChain-style `openai:` prefix; LM Studio raw API expects the bare model id. */
export function normalizeModelId(model: string): string {
  return model.trim().replace(/^openai:/i, "");
}

export function resolveLlmConfig(env: NodeJS.ProcessEnv = process.env): LlmClientConfig {
  const baseUrl = (
    env["LM_STUDIO_BASE_URL"] ??
    env["OPENAI_BASE_URL"] ??
    defaultBaseUrl()
  ).replace(/\/$/, "");

  const rawModel = (env["LM_STUDIO_MODEL"] ?? env["METAPHOR_ASSIGN_MODEL"] ?? "").trim();
  const model = normalizeModelId(rawModel);

  const apiKey = env["OPENAI_API_KEY"] ?? env["LM_STUDIO_API_KEY"] ?? "lm-studio-local-key";

  const timeoutRaw = (env["LLM_REQUEST_TIMEOUT_MS"] ?? "").trim();
  const requestTimeoutMs =
    timeoutRaw && Number.isFinite(Number(timeoutRaw)) ? Number(timeoutRaw) : DEFAULT_TIMEOUT_MS;

  return { baseUrl, apiKey, model, requestTimeoutMs };
}

export function loadLlmConfig(): LlmClientConfig {
  const config = resolveLlmConfig();
  if (!config.model) {
    throw new Error(
      [
        "LM_STUDIO_MODEL or METAPHOR_ASSIGN_MODEL is required.",
        "Example: export LM_STUDIO_MODEL=qwen/qwen3.6-27b",
        "Run `npm run metaphor-assign -- ping` to list models from LM Studio.",
      ].join(" "),
    );
  }
  return config;
}

export type LlmHealthResult = {
  ok: boolean;
  baseUrl: string;
  model: string;
  models: string[];
  error?: string | undefined;
};

export async function checkLlmHealth(
  config?: Partial<LlmClientConfig>,
): Promise<LlmHealthResult> {
  const resolved = { ...resolveLlmConfig(), ...config };
  const healthTimeoutMs = 10_000;

  try {
    const response = await fetch(`${resolved.baseUrl}/models`, {
      signal: AbortSignal.timeout(healthTimeoutMs),
      ...(resolved.apiKey ? { headers: { Authorization: `Bearer ${resolved.apiKey}` } } : {}),
    });

    if (!response.ok) {
      const body = await response.text();
      return {
        ok: false,
        baseUrl: resolved.baseUrl,
        model: resolved.model,
        models: [],
        error: `GET /models failed (${response.status}): ${body.slice(0, 300)}`,
      };
    }

    const data = (await response.json()) as ModelsListResponse;
    const models = (data.data ?? [])
      .map((entry) => entry.id?.trim())
      .filter((id): id is string => Boolean(id));

    const modelConfigured = Boolean(resolved.model);
    const modelFound =
      !modelConfigured || models.length === 0 || models.includes(resolved.model);

    return {
      ok: modelFound,
      baseUrl: resolved.baseUrl,
      model: resolved.model,
      models,
      error: modelFound
        ? undefined
        : `Model "${resolved.model}" not in LM Studio. Available: ${models.slice(0, 5).join(", ")}${models.length > 5 ? ", ..." : ""}`,
    };
  } catch (err) { // fallback: reported: an unreachable server is the check's answer, its message in `error`
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      baseUrl: resolved.baseUrl,
      model: resolved.model,
      models: [],
      error: message,
    };
  }
}

export type ChatOptions = {
  temperature: number;
  maxTokens?: number;
  /** Fixed sampling seed for reproducible runs (LM Studio honors it). */
  seed?: number;
  /** OpenAI-style `response_format` (e.g. `json_schema`) for structured output. */
  responseFormat?: Record<string, unknown>;
  /** LM Studio reasoning control: "none" skips the thinking trace (about 6x faster); omit for the model default. */
  reasoningEffort?: "none" | "low" | "medium" | "high" | undefined;
};

export async function chatCompletion(
  config: LlmClientConfig,
  messages: ChatMessage[],
  options: ChatOptions,
): Promise<string> {
  return (await chatCompletionReply(config, messages, options)).text;
}

/** A chat completion's reply text, the model the server says answered, and its `usage`. */
export async function chatCompletionReply(
  config: LlmClientConfig,
  messages: ChatMessage[],
  options: ChatOptions,
): Promise<{ text: string; model: string; usage: ChatUsage | undefined }> {
  const body: Record<string, unknown> = {
    model: config.model,
    messages,
    temperature: options.temperature,
    max_tokens: options.maxTokens ?? 4096,
    enable_thinking: false,
  };
  if (options.seed !== undefined) body["seed"] = options.seed;
  if (options.responseFormat) body["response_format"] = options.responseFormat;
  if (options.reasoningEffort) body["reasoning_effort"] = options.reasoningEffort;

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(config.requestTimeoutMs),
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`LLM request failed (${response.status}): ${bodyText.slice(0, 500)}`);
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const message = data.choices?.[0]?.message;
  if (!message) {
    throw new Error("LLM returned no choices");
  }

  const text = extractMessageText(message);
  if (!text) {
    const reason = data.choices?.[0]?.finish_reason ?? "unknown";
    throw new Error(`LLM returned empty content (finish_reason=${reason})`);
  }
  return { text, model: data.model ?? config.model, usage: data.usage };
}

/** Extract JSON object or array from model output (handles fenced code blocks). */
export function extractJsonPayload(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = text.search(/[{[]/);
  if (firstBrace === -1) {
    return text.trim();
  }
  return text.slice(firstBrace).trim();
}

export async function chatCompletionJson<T>(
  config: LlmClientConfig,
  messages: ChatMessage[],
  options: ChatOptions,
  parse: (value: unknown) => T,
): Promise<T> {
  return (await chatJsonReplies(config, messages, options, parse)).value;
}

/** `chatCompletionJson`'s parsed value with the last reply's text and model and every attempt's `usage`. */
async function chatJsonReplies<T>(
  config: LlmClientConfig,
  messages: ChatMessage[],
  options: ChatOptions,
  parse: (value: unknown) => T,
): Promise<{ value: T; text: string; model: string; usages: Array<ChatUsage | undefined> }> {
  let lastError: Error | undefined;
  const usages: Array<ChatUsage | undefined> = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const reply = await chatCompletionReply(config, messages, options);
    usages.push(reply.usage);
    const content = reply.text;
    try {
      const payload = extractJsonPayload(content);
      return { value: parse(JSON.parse(payload)), text: content, model: reply.model, usages };
    } catch (err) { // fallback: model input that is reported: the reply is retried once, then the parse error is thrown
      lastError = err instanceof Error ? err : new Error(String(err));
      messages = [
        ...messages,
        { role: "assistant", content },
        {
          role: "user",
          content:
            "Your previous response was not valid JSON matching the schema. Reply with JSON only, no markdown.",
        },
      ];
    }
  }
  throw new Error(`Failed to parse LLM JSON after retry: ${lastError?.message ?? "unknown"}`);
}

/** The tokens of some replies' `usage`, summed: `input` the prompt tokens, cached ones included, as `Tokens` counts them. */
function tokensOf(usages: Array<ChatUsage | undefined>): Tokens {
  const sum = (pick: (u: ChatUsage) => number | undefined) => usages.reduce((n, u) => n + (u ? (pick(u) ?? 0) : 0), 0);
  return { input: sum((u) => u.prompt_tokens), cacheRead: sum((u) => u.prompt_tokens_details?.cached_tokens), cacheWrite: 0, output: sum((u) => u.completion_tokens) };
}

/** The cost the server reported for every reply, `null` when any reply reported none. */
function reportedCost(usages: Array<ChatUsage | undefined>): number | null {
  return usages.every((u) => typeof u?.cost === "number") ? usages.reduce((n, u) => n + u!.cost!, 0) : null;
}

/** How `openAiCompatibleProvider` calls: whether the server enforces a JSON schema, and the sampling options. */
export type OpenAiCompatibleOptions = { schema: boolean; chat?: Partial<ChatOptions> | undefined };

/**
 * An OpenAI-compatible server as a `ModelProvider`. A schema goes as a `json_schema` `response_format` when
 * `opts.schema` says the server enforces one; otherwise the prompt asks for JSON matching it, and a reply that does not
 * parse is asked again once. `cost` is the server's reported cost, else `null` (the registry prices it).
 */
export function openAiCompatibleProvider(config: Omit<LlmClientConfig, "model">, opts: OpenAiCompatibleOptions): ModelProvider {
  return {
    complete: async ({ model, system, prompt, schema }): Promise<CompleteResult> => {
      const call = { ...config, model };
      const chat: ChatOptions = { temperature: 0, ...opts.chat };
      const result = (text: string, answered: string, usages: Array<ChatUsage | undefined>, structured?: unknown): CompleteResult => ({
        text,
        ...(schema ? { structured } : {}),
        model: answered,
        cost: reportedCost(usages),
        tokens: tokensOf(usages),
        usage: usages.length === 1 ? usages[0] : usages,
      });
      const messages = (user: string): ChatMessage[] => [{ role: "system", content: system }, { role: "user", content: user }];
      if (!schema) {
        const reply = await chatCompletionReply(call, messages(prompt), chat);
        return result(reply.text, reply.model, [reply.usage]);
      }
      if (opts.schema) {
        const responseFormat = { type: "json_schema", json_schema: { name: "reply", strict: true, schema } };
        const reply = await chatCompletionReply(call, messages(prompt), { ...chat, responseFormat });
        return result(reply.text, reply.model, [reply.usage], JSON.parse(extractJsonPayload(reply.text)));
      }
      const asked = `${prompt}\n\nReply with JSON only, no markdown, matching this JSON schema:\n${JSON.stringify(schema)}`;
      const reply = await chatJsonReplies(call, messages(asked), chat, (value) => value);
      return result(reply.text, reply.model, reply.usages, reply.value);
    },
  };
}

type EmbeddingsResponse = {
  data?: Array<{ index?: number; embedding?: number[] }>;
};

/** Embed `inputs` with an embedding model loaded in LM Studio; vectors come back in input order. */
export async function embedTexts(
  config: Pick<LlmClientConfig, "baseUrl" | "apiKey" | "requestTimeoutMs">,
  model: string,
  inputs: string[],
  batchSize = 64,
): Promise<number[][]> {
  const vectors: number[][] = [];
  for (let i = 0; i < inputs.length; i += batchSize) {
    const batch = inputs.slice(i, i + batchSize);
    const response = await fetch(`${config.baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({ model, input: batch }),
      signal: AbortSignal.timeout(config.requestTimeoutMs),
    });
    if (!response.ok) {
      const bodyText = await response.text();
      throw new Error(`Embeddings request failed (${response.status}): ${bodyText.slice(0, 300)}`);
    }
    const data = (await response.json()) as EmbeddingsResponse;
    const sorted = [...(data.data ?? [])].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    if (sorted.length !== batch.length || sorted.some((d) => !d.embedding)) {
      throw new Error("Embeddings response did not match the request");
    }
    for (const d of sorted) vectors.push(d.embedding!);
  }
  return vectors;
}
