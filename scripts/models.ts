#!/usr/bin/env tsx
/**
 * `npm run models` (docs/meta/model-providers.md): each tier and alias of the model registry, what it resolves to,
 * its price and whether its provider's env keys are set. Makes no call.
 */
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { loadModels, ModelIdUnsetError, registryEnv, resolveModelName, tierEnvKey, TIERS, type AliasEntry, type ModelsFile, type Price } from "./lib/models/registry.js";

const cli = defineCli({
  summary:
    "Each tier and alias of the model registry (scripts/lib/models/models.json): what it resolves to, its price per\n" +
    "million tokens (input / cache read / cache write / output) and whether its provider's env keys are set. A tier\n" +
    "moved by MODEL_TIER_<TIER> says so. Makes no call.",
  flags: {},
  exits: { 0: "the registry printed" },
});

const usd = (n: number): string => `$${n}`;
const priceText = (p: Price | null): string => (p ? [p.input, p.cacheRead, p.cacheWrite, p.output].map(usd).join(" / ") : "no price (cost unknown unless the provider reports it)");

/** The env keys a model's provider and alias read, each marked set or unset; `none` when it reads none. */
function envText(file: ModelsFile, alias: AliasEntry, env: Record<string, string | undefined>): string {
  const entry = file.providers[alias.provider]!;
  const keys = [...(entry.kind === "openai-compatible" ? [...(entry.baseUrlEnv ?? []), ...entry.apiKeyEnv] : []), ...(alias.idEnv ?? [])];
  if (!keys.length) return "env: none needed";
  return `env: ${keys.map((k) => `${k} ${env[k]?.trim() ? "set" : "unset"}`).join(", ")}`;
}

/** One line per tier, then one per alias. */
export function modelLines(file: ModelsFile = loadModels(), env: Record<string, string | undefined> = registryEnv()): string[] {
  const opts = { file, env, dotenv: {} };
  const line = (name: string): string => {
    const aliasName = (TIERS as readonly string[]).includes(name) ? null : name;
    try {
      const m = resolveModelName(name, opts);
      const via = m.tier ? ` → ${m.alias}${m.override ? ` (${m.override})` : ""}` : "";
      return `${name}${via}: ${m.provider} ${m.id}; ${priceText(m.price)}; ${envText(file, file.aliases[m.alias]!, env)}`;
    } catch (error) {
      if (!(error instanceof ModelIdUnsetError)) throw error;
      const tier = name as (typeof TIERS)[number];
      const alias = aliasName ?? (env[tierEnvKey(tier)]?.trim() || file.tiers[tier]);
      const entry = file.aliases[alias]!;
      return `${name}${aliasName ? "" : ` → ${alias}`}: ${entry.provider}, no id (${error.message}); ${priceText(entry.price)}; ${envText(file, entry, env)}`;
    }
  };
  return ["Tiers:", ...TIERS.map((t) => `  ${line(t)}`), "Aliases:", ...Object.keys(file.aliases).map((a) => `  ${line(a)}`)];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  cli.read(process.argv.slice(2));
  console.log(modelLines().join("\n"));
}
