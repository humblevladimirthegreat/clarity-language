/**
 * Hook compounds (hook-compounds.md#hook-compounds): a five-letter root on **-l** / **-m** fused with an extra-noun
 * hook into one event word. The hook spellings, the event each derives, and splitting a word into its parts.
 */

import { type FormInventory, jobOfForm, jobOfFormIn } from "../forms/inventory.js";
import type { ParserExtraNounHooksJob } from "../grammar/sets.generated.js";
import { isAgebenRootShape } from "../root-shape.js";

import { formSet } from "./series.js";
import { ENDING, endingCode, endingOfCode } from "./ending-jobs.js";
import type { ExtraNounMember, MorphWord, MorphWordFamily } from "./types.js";
import { isMemberJob, memberSpelling } from "./set-jobs.js";
import { invariant } from "../assert.js";

/** A hook compound's left ending, **-l** or **-m**: the type its family gives it. */
type LeftEnding = Extract<MorphWordFamily, { kind: "hookCompound" }>["leftEnding"];

/** The extra-noun hook spellings in the given inventory (stacked vowels before simplex), from their form table. */
export const extraNounHooks = formSet("parser.EXTRA_NOUN_HOOKS");

/** Derived event kind for a fused extra-noun hook (**-l** exact / **-m** zone), by the hook's job. */
const HOOK_DERIVED_GLOSS: Readonly<Record<ParserExtraNounHooksJob, string>> = {
  on: "mount",
  over: "cover",
  using: "wield",
  by: "channel",
  toward: "head-for",
  inTheDirectionOf: "orient",
  outOf: "exit",
  outFromAmong: "pick-out",
  through: "traverse",
  byWayOf: "relay",
  against: "oppose",
  contraryTo: "defy",
  in: "enter",
  amid: "mill-amid",
  at: "attend",
  near: "adjoin",
  for: "serve",
  usedBy: "have-in-use",
  from: "leave",
  awayFrom: "recede",
};

/** A hook compound split into its parts: the left root, its ending (**-l** or **-m**), and the hook, by job. */
export type HookCompoundParts = {
  leftRoot: string;
  leftEnding: LeftEnding;
  hook: ExtraNounMember;
  /** Citation stem as written: left root + left ending + hook (no role letter). */
  stem: string;
};

/** Whether a spelling is one of the extra-noun hooks of the given inventory. */
export function isExtraNounHook(form: string, inventory: FormInventory): boolean {
  return jobOfFormIn(inventory, "parser.EXTRA_NOUN_HOOKS", form) !== undefined;
}

/** The event a hook compound with this hook names (`HOOK_DERIVED_GLOSS`), by the hook's job. */
export function derivedHookGloss(hook: ExtraNounMember): string {
  invariant(isMemberJob("parser.EXTRA_NOUN_HOOKS", hook), () => `a hook compound's hook is an extra-noun hook: ${hook}`);
  return HOOK_DERIVED_GLOSS[hook];
}

/**
 * Split a prefix-less citation (`awalalul`) into a five-letter left + extra-noun hook, by shape alone.
 * Only a five-letter root fuses (hook-compounds.md#hook-compounds), so a five-letter root + **-l** / **-m**
 * never reads as a three-letter root + ending + hook.
 */
export function parseHookCompoundCite(cite: string, inventory: FormInventory): HookCompoundParts | null {
  if (cite.endsWith("x")) {
    cite = cite.slice(0, -1);
  }
  for (const hook of extraNounHooks(inventory)) {
    if (!cite.endsWith(hook) || cite.length < hook.length + 4) continue;
    const leftCite = cite.slice(0, -hook.length);
    const leftCode = leftCite.slice(-1);
    if (leftCode !== endingCode(ENDING.concrete) && leftCode !== endingCode(ENDING.abstract)) continue;
    const leftEnding = endingOfCode(leftCode) as LeftEnding;
    const leftRoot = leftCite.slice(0, -1);
    if (!isAgebenRootShape(leftRoot) || leftRoot.length !== 5) continue;
    return { leftRoot, leftEnding, hook: jobOfForm(inventory, "parser.EXTRA_NOUN_HOOKS", hook) as ParserExtraNounHooksJob, stem: `${leftRoot}${endingCode(leftEnding)}${hook}` };
  }
  return null;
}

/**
 * Split a word into hook-compound parts by shape alone: a word the word grammar already read as a hook compound, or a
 * single-root content word on **-l** / **-m** whose root and ending split as `parseHookCompoundCite` does. Null when
 * neither holds; `readHookCompound` adds the lexicon check.
 */
export function hookCompoundFromMorph(word: MorphWord, inventory: FormInventory): HookCompoundParts | null {
  if (word.family.kind === "hookCompound") {
    const hook = word.family.hook;
    if (!isMemberJob("parser.EXTRA_NOUN_HOOKS", hook)) return null;
    return {
      leftRoot: word.family.leftRoot,
      leftEnding: word.family.leftEnding,
      hook,
      stem: `${word.family.leftRoot}${endingCode(word.family.leftEnding)}${memberSpelling("parser.EXTRA_NOUN_HOOKS", hook, inventory)}`,
    };
  }
  if (word.family.kind !== "content" || word.family.roots.length !== 1) return null;
  const ending = word.ending;
  if (ending === undefined || (ending !== ENDING.concrete && ending !== ENDING.abstract)) return null;
  const root = word.family.roots[0]!;
  return parseHookCompoundCite(root + endingCode(ending), inventory);
}

/**
 * A hook compound as the lexicon reads it (hook-compounds.md#hook-compounds): the left piece is a five-letter
 * dictionary root, and the whole stem is not one.
 */
export function readHookCompound(word: MorphWord, isRoot: (root: string) => boolean, inventory: FormInventory): HookCompoundParts | null {
  const parts = hookCompoundFromMorph(word, inventory);
  if (!parts || !isRoot(parts.leftRoot)) return null;
  if (word.family.kind === "content" && isRoot(word.family.roots[0]!)) return null;
  return parts;
}
