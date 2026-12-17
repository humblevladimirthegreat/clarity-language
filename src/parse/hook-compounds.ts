/**
 * Hook compounds (hook-compounds.md#hook-compounds): a five-letter root on **-l** / **-m** fused with an extra-noun
 * hook into one event word. The hook spellings, the event each derives, and splitting a word into its parts.
 */

import { formsOf } from "../forms/tables.js";
import { EXTRA_NOUN_HOOKS_FORMS } from "../grammar/forms/extra-noun-hooks.js";
import type { ParserExtraNounHooksMember } from "../grammar/sets.generated.js";
import { isAgebenRootShape } from "../root-shape.js";

import type { MorphWord } from "./types.js";

/** One extra-noun hook spelling from `EXTRA_NOUN_HOOKS`. */
export type ExtraNounHook = ParserExtraNounHooksMember;

/** Extra-noun hook spellings (stacked vowels before simplex), from their form table. */
export const EXTRA_NOUN_HOOKS = formsOf(EXTRA_NOUN_HOOKS_FORMS) as readonly ExtraNounHook[];

const HOOK_SET = new Set<string>(EXTRA_NOUN_HOOKS);

/** Derived event kind for a fused extra-noun hook (**-l** exact / **-m** zone). */
export const HOOK_DERIVED_GLOSS: Record<ExtraNounHook, string> = {
  al: "enter",
  am: "mill-amid",
  aol: "wield",
  aom: "channel",
  ol: "serve",
  om: "have-in-use",
  oel: "head-for",
  oem: "orient",
  ul: "leave",
  um: "recede",
  ual: "exit",
  uam: "pick-out",
  uol: "oppose",
  uom: "defy",
  el: "attend",
  em: "adjoin",
  ael: "mount",
  aem: "cover",
  uel: "traverse",
  uem: "relay",
};

/** A hook compound split into its parts: the left root, its ending (**-l** or **-m**), and the hook. */
export type HookCompoundParts = {
  leftRoot: string;
  leftEnding: "l" | "m";
  hook: ExtraNounHook;
  /** Citation stem: left root + left ending + hook (no role letter). */
  stem: string;
};

/** Whether a spelling is one of the extra-noun hooks. */
export function isExtraNounHook(form: string): form is ExtraNounHook {
  return HOOK_SET.has(form);
}

/** The event a hook compound with this hook names (`HOOK_DERIVED_GLOSS`). */
export function derivedHookGloss(hook: ExtraNounHook): string {
  return HOOK_DERIVED_GLOSS[hook];
}

/**
 * Split a prefix-less citation (`awalalul`) into a five-letter left + extra-noun hook, by shape alone.
 * Only a five-letter root fuses (hook-compounds.md#hook-compounds), so a five-letter root + **-l** / **-m**
 * never reads as a three-letter root + ending + hook.
 */
export function parseHookCompoundCite(cite: string): HookCompoundParts | null {
  if (cite.endsWith("x")) {
    cite = cite.slice(0, -1);
  }
  for (const hook of EXTRA_NOUN_HOOKS) {
    if (!cite.endsWith(hook) || cite.length < hook.length + 4) continue;
    const leftCite = cite.slice(0, -hook.length);
    const leftEnding = leftCite.at(-1);
    if (leftEnding !== "l" && leftEnding !== "m") continue;
    const leftRoot = leftCite.slice(0, -1);
    if (!isAgebenRootShape(leftRoot) || leftRoot.length !== 5) continue;
    return { leftRoot, leftEnding, hook, stem: `${leftRoot}${leftEnding}${hook}` };
  }
  return null;
}

/**
 * Split a word into hook-compound parts by shape alone: a word the word grammar already read as a hook compound, or a
 * single-root content word on **-l** / **-m** whose root and ending split as `parseHookCompoundCite` does. Null when
 * neither holds; `readHookCompound` adds the lexicon check.
 */
export function hookCompoundFromMorph(word: MorphWord): HookCompoundParts | null {
  if (word.family.kind === "hookCompound") {
    const hook = word.family.hook;
    if (!isExtraNounHook(hook)) return null;
    return {
      leftRoot: word.family.leftRoot,
      leftEnding: word.family.leftEnding,
      hook,
      stem: `${word.family.leftRoot}${word.family.leftEnding}${hook}`,
    };
  }
  if (word.family.kind !== "content" || word.family.roots.length !== 1) return null;
  const ending = word.ending;
  if (ending !== "l" && ending !== "m") return null;
  const root = word.family.roots[0]!;
  return parseHookCompoundCite(root + ending);
}

/**
 * A hook compound as the lexicon reads it (hook-compounds.md#hook-compounds): the left piece is a five-letter
 * dictionary root, and the whole stem is not one.
 */
export function readHookCompound(word: MorphWord, isRoot: (root: string) => boolean): HookCompoundParts | null {
  const parts = hookCompoundFromMorph(word);
  if (!parts || !isRoot(parts.leftRoot)) return null;
  if (word.family.kind === "content" && isRoot(word.family.roots[0]!)) return null;
  return parts;
}
