/**
 * The model each runner launch runs on (docs/meta/model-providers.md): a tier or an alias resolved through the
 * registry, then the settings' `modelOverrides` (`run-queue-settings.ts`), which the settings' own module leaves to this
 * one so that it, and the page code beside it, import no registry.
 */
import { resolveAlias } from "./models/registry.ts";
import { type OverrideSettings, overridesOf } from "./run-queue-settings.ts";
import { OWNER_MODEL, CHECKER } from "./run-queue-state.ts";

/**
 * The alias a launch runs on: `model`, a tier or an alias, resolved to its alias (`resolveAlias`, which refuses an
 * unknown name), then moved by the settings' `modelOverrides` when the map names it. The one place an override applies.
 */
export function resolveModel(model: string, settings: OverrideSettings): string {
  const alias = resolveAlias(model);
  return overridesOf(settings)[alias] ?? alias;
}

/** The phase owner's model for a story whose front matter names none: `OWNER_MODEL` through `resolveModel`. */
export function ownerModel(settings: OverrideSettings): string {
  return resolveModel(OWNER_MODEL, settings);
}

/**
 * The alias a story's phase owners run on: the story's own `model` (a tier or an alias) resolved to its alias, over the
 * overrides, which never move it; with none, `ownerModel`.
 */
export function storyOwnerModel(storyModel: string | null | undefined, settings: OverrideSettings): string {
  return storyModel ? resolveAlias(storyModel) : ownerModel(settings);
}

/** The model and effort of the run merger and the auditor, and the retro's model: `CHECKER`, its model through `resolveModel`. */
export function checkerAgent(settings: OverrideSettings): { model: string; effort: string } {
  return { model: resolveModel(CHECKER.model, settings), effort: CHECKER.effort };
}
