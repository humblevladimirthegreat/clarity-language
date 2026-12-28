/**
 * The model registry (docs/meta/model-providers.md): resolves a tier or an alias of `models.json` to its provider,
 * concrete id and price, with `MODEL_TIER_<TIER>` overrides from the environment or the main checkout's `.env`, and
 * makes the provider that calls it. No caller names a concrete model id.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";

import { assertNever, invariant } from "../../../src/assert.js";
import { readEnvFile } from "../load-env.js";
import { mainEnvFile } from "../../../runner/src/lib/unit-cap.js";
import { claudeCliProvider } from "../../../runner/src/lib/models/adapters/claude-cli.js";
import { normalizeModelId, openAiCompatibleProvider, resolveLlmConfig, type ChatOptions, type LlmClientConfig } from "./adapters/openai-compatible.js";
import { isTier, TIERS, type Tier } from "./names.js";
import type { CompleteRequest, CompleteResult, ModelProvider, Tokens } from "./provider.js";

export { TIERS, type Tier };

const priceSchema = z.object({ input: z.number().min(0), cacheRead: z.number().min(0), cacheWrite: z.number().min(0), output: z.number().min(0) }).strict();
const envNames = z.array(z.string().regex(/^[A-Z][A-Z0-9_]*$/));
const providerSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("claude-cli"), schema: z.boolean(), reportsCost: z.boolean() }).strict(),
  z
    .object({
      kind: z.literal("openai-compatible"),
      baseUrl: z.string().url().optional(),
      baseUrlEnv: envNames.optional(),
      apiKeyEnv: envNames,
      apiKeyDefault: z.string().optional(),
      schema: z.boolean(),
      reportsCost: z.boolean(),
    })
    .strict(),
]);
const aliasSchema = z
  .object({ provider: z.string(), id: z.string().min(1).optional(), idEnv: envNames.min(1).optional(), price: priceSchema.nullable() })
  .strict()
  .refine((a) => (a.id === undefined) !== (a.idEnv === undefined), "an alias has `id` or `idEnv`, not both and not neither");
const modelsSchema = z
  .object({ providers: z.record(z.string(), providerSchema), aliases: z.record(z.string(), aliasSchema), tiers: z.object(Object.fromEntries(TIERS.map((t) => [t, z.string()])) as Record<Tier, z.ZodString>).strict() })
  .strict();

/** A price in USD per million tokens; all `0` is a local model. */
export type Price = z.infer<typeof priceSchema>;
export type ProviderEntry = z.infer<typeof providerSchema>;
export type AliasEntry = z.infer<typeof aliasSchema>;
export type ModelsFile = z.infer<typeof modelsSchema>;

/** The registry's file. */
export const MODELS_FILE = new URL("./models.json", import.meta.url);

/** `models.json` read and checked: every alias's provider and every tier's alias must exist. */
export function loadModels(text: string = readFileSync(MODELS_FILE, "utf8")): ModelsFile {
  const file = modelsSchema.parse(JSON.parse(text));
  for (const [name, alias] of Object.entries(file.aliases)) {
    if (!(alias.provider in file.providers)) throw new Error(`models.json: alias ${name} names provider ${alias.provider}, which is not under providers`);
    if (name in file.tiers) throw new Error(`models.json: ${name} is both a tier and an alias`);
  }
  for (const tier of TIERS) {
    if (!(file.tiers[tier] in file.aliases)) throw new Error(`models.json: tier ${tier} names alias ${file.tiers[tier]}, which is not under aliases`);
  }
  return file;
}

/** The environment the registry reads: the process's, then the main checkout's `.env` for what it leaves unset. */
export type RegistryEnv = { env?: Record<string, string | undefined>; dotenv?: Record<string, string> | (() => Record<string, string>); file?: ModelsFile };

/** A name the registry does not know. */
export class UnknownModelError extends Error {}
/** An alias whose id comes from an environment variable none of which is set. */
export class ModelIdUnsetError extends Error {}

/** What a tier or an alias resolves to: `tier` is `null` for an alias named directly, `override` the env key that moved the tier. */
export type ResolvedModel = {
  name: string;
  tier: Tier | null;
  override: string | null;
  alias: string;
  provider: string;
  entry: ProviderEntry;
  id: string;
  price: Price | null;
};

/** Every name the registry resolves: the tiers, then the aliases. */
export function knownModelNames(file: ModelsFile = loadModels()): string[] {
  return [...TIERS, ...Object.keys(file.aliases)];
}

/** The env key that overrides a tier. */
export const tierEnvKey = (tier: Tier): string => `MODEL_TIER_${tier.toUpperCase()}`;

/** `env` with the main checkout's `.env` under it: a key the process sets wins. */
export function registryEnv(opts: RegistryEnv = {}): Record<string, string | undefined> {
  const dotenv = typeof opts.dotenv === "function" ? opts.dotenv() : (opts.dotenv ?? readEnvFile(mainEnvFile()));
  return { ...dotenv, ...(opts.env ?? process.env) };
}

/** The first of `names` that `env` sets to a non-empty value, as `[name, value]`. */
function firstSet(env: Record<string, string | undefined>, names: readonly string[] | undefined): [string, string] | undefined {
  for (const name of names ?? []) {
    const value = env[name]?.trim();
    if (value) return [name, value];
  }
  return undefined;
}

/** Resolves a tier or an alias; refuses an unknown name, and an override naming one, with the known names. */
export function resolveModelName(name: string, opts: RegistryEnv = {}): ResolvedModel {
  const file = opts.file ?? loadModels();
  const env = registryEnv(opts);
  const known = () => knownModelNames(file).join(", ");
  const tier = (TIERS as readonly string[]).includes(name) ? (name as Tier) : null;
  const overrideValue = tier ? env[tierEnvKey(tier)]?.trim() : undefined;
  const override = tier && overrideValue ? tierEnvKey(tier) : null;
  const aliasName = tier ? (overrideValue || file.tiers[tier]) : name;
  const alias = file.aliases[aliasName];
  if (!alias) {
    if (override) throw new UnknownModelError(`${override}=${aliasName} names no alias; the aliases are ${Object.keys(file.aliases).join(", ")}`);
    throw new UnknownModelError(`unknown model ${JSON.stringify(name)}; the known tiers and aliases are ${known()}`);
  }
  const entry = file.providers[alias.provider]!;
  let id = alias.id;
  if (id === undefined) {
    const set = firstSet(env, alias.idEnv);
    if (!set) throw new ModelIdUnsetError(`alias ${aliasName} takes its id from ${alias.idEnv!.join(" or ")}, and none is set`);
    id = normalizeModelId(set[1]);
  }
  return { name, tier, override, alias: aliasName, provider: alias.provider, entry, id, price: alias.price };
}

/**
 * The alias a tier or an alias names: a tier's through `MODEL_TIER_<TIER>` or `models.json`, an alias itself. Refuses an
 * unknown name, and an override naming one, as `resolveModelName` does, but needs no id: the runner launches by alias.
 */
export function resolveAlias(name: string, opts: RegistryEnv = {}): string {
  const file = opts.file ?? loadModels();
  if (!isTier(name)) {
    if (!Object.hasOwn(file.aliases, name)) throw new UnknownModelError(`unknown model ${JSON.stringify(name)}; the known tiers and aliases are ${knownModelNames(file).join(", ")}`);
    return name;
  }
  const overrideValue = registryEnv(opts)[tierEnvKey(name)]?.trim();
  const aliasName = overrideValue || file.tiers[name];
  if (!Object.hasOwn(file.aliases, aliasName)) throw new UnknownModelError(`${tierEnvKey(name)}=${aliasName} names no alias; the aliases are ${Object.keys(file.aliases).join(", ")}`);
  return aliasName;
}

/** USD for `tokens` at `price`: the uncached input, the cache reads and writes, and the output, each at its rate. */
export function costFrom(price: Price, tokens: Tokens): number {
  const uncached = Math.max(0, tokens.input - tokens.cacheRead - tokens.cacheWrite);
  return (uncached * price.input + tokens.cacheRead * price.cacheRead + tokens.cacheWrite * price.cacheWrite + tokens.output * price.output) / 1e6;
}

/** Whether a call's cost is known before it is made: its provider reports one, or its alias has a price. */
export function costKnown(model: ResolvedModel): boolean {
  return model.entry.reportsCost || model.price !== null;
}

/** The chat client config of an OpenAI-compatible model: base URL and API key from its provider entry and `env`. */
export function openAiConfigOf(model: ResolvedModel, opts: RegistryEnv = {}): LlmClientConfig {
  const entry = model.entry;
  if (entry.kind !== "openai-compatible") throw new Error(`${model.name} resolves to provider ${model.provider}, which is not OpenAI-compatible`);
  const env = registryEnv(opts);
  const apiKey = firstSet(env, entry.apiKeyEnv)?.[1] ?? entry.apiKeyDefault;
  if (apiKey === undefined) throw new Error(`provider ${model.provider} needs ${entry.apiKeyEnv.join(" or ")} set`);
  // The default base URL and the timeout are the chat client's own: LM Studio's local server, 600 s.
  const defaults = resolveLlmConfig({ LLM_REQUEST_TIMEOUT_MS: env["LLM_REQUEST_TIMEOUT_MS"] });
  const baseUrl = (firstSet(env, entry.baseUrlEnv)?.[1] ?? entry.baseUrl ?? defaults.baseUrl).replace(/\/$/, "");
  return { baseUrl, apiKey, model: model.id, requestTimeoutMs: defaults.requestTimeoutMs };
}

/** The chat config of `alias`'s server with no model id, for a health check when no id is set. */
export function serverConfigOf(alias: string, opts: RegistryEnv = {}): LlmClientConfig {
  const file = opts.file ?? loadModels();
  invariant(Object.hasOwn(file.aliases, alias), `models.json has no alias ${alias}`);
  const { provider, price } = file.aliases[alias]!;
  const model: ResolvedModel = { name: alias, tier: null, override: null, alias, provider, entry: file.providers[provider]!, id: "", price };
  return openAiConfigOf(model, opts);
}

/** How a caller's provider runs: the Claude CLI's empty `cwd`, an OpenAI-compatible server's sampling options. */
export type ProviderOptions = RegistryEnv & { cwd?: string | undefined; chat?: Partial<ChatOptions> | undefined };

/** The provider that calls `model`. */
export function providerOf(model: ResolvedModel, opts: ProviderOptions = {}): ModelProvider {
  const entry = model.entry;
  switch (entry.kind) {
    case "claude-cli":
      return claudeCliProvider({ cwd: opts.cwd });
    case "openai-compatible": {
      const { model: _id, ...config } = openAiConfigOf(model, opts);
      return openAiCompatibleProvider(config, { schema: entry.schema, chat: opts.chat });
    }
    default:
      return assertNever(entry);
  }
}

/** A tier or an alias ready to call: each reply's `cost` is the provider's, else the alias's price times its tokens, else `null`. */
export type ModelCaller = { model: ResolvedModel; complete(request: Omit<CompleteRequest, "model">): Promise<CompleteResult> };

/** Resolves `name` and returns its caller; `provider` replaces the registry's (a test's fake). */
export function modelCaller(name: string, opts: ProviderOptions & { provider?: ModelProvider | undefined } = {}): ModelCaller {
  const model = resolveModelName(name, opts);
  const provider = opts.provider ?? providerOf(model, opts);
  return {
    model,
    complete: async (request) => {
      const reply = await provider.complete({ ...request, model: model.id });
      return reply.cost === null && model.price ? { ...reply, cost: costFrom(model.price, reply.tokens) } : reply;
    },
  };
}
