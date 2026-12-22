/**
 * The registry's model words with no Node import, so the runner UI page's compile takes them too
 * (docs/meta/model-providers.md): the tiers, the aliases of `models.json`, and the two names the runner's
 * older records and settings meant. `registry.ts` resolves them; the runner's code names no model but through here.
 */
import models from "./models.json" with { type: "json" };

/** The tiers, strongest first; each resolves to an alias. */
export const TIERS = ["frontier", "deep", "standard", "fast"] as const;
export type Tier = (typeof TIERS)[number];

/** The aliases of `models.json`, in its order. */
export const ALIASES: readonly string[] = Object.keys(models.aliases);

/** Every model word: the tiers, then the aliases. A story's `model`, `conduct --model` and the runner UI's selects take exactly these. */
export const MODEL_NAMES: readonly string[] = [...TIERS, ...ALIASES];

/** Whether `word` is a tier. */
export function isTier(word: string): word is Tier {
  return (TIERS as readonly string[]).includes(word);
}

/** Whether `word` is an alias of `models.json`. */
export function isAlias(word: string): boolean {
  return ALIASES.includes(word);
}

/** Whether `word` is a model word, a tier or an alias (`MODEL_NAMES`). */
export function isModelName(word: string): boolean {
  return MODEL_NAMES.includes(word);
}

/** The alias a runner record ran on when it kept no model: every phase owner's default before the runner kept one. */
export const UNRECORDED_MODEL = "opus";

/** What a stored `fableOverride: true`, the setting `modelOverrides` replaced, meant as a map of aliases. */
export const FABLE_OVERRIDE_MAP: Readonly<Record<string, string>> = { opus: "fable" };
