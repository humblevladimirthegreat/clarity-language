/**
 * Hook compounds (hook-compounds.md#hook-compounds): a five-letter root on **-l** / **-m** fused with an extra-noun
 * hook into one event word. The hook spellings, the event each derives, and splitting a word into its parts.
 */

import type { FormInventory } from "./inventory.js";
import type { ParserExtraNounHooksJob } from "../grammar/sets.generated.js";
import { isAgebenRootShape } from "../root-shape.js";

import { ENDING } from "../grammar/jobs.generated.js";
import { hookPartsIn } from "./hook-members.js";
import type { Ending, ExtraNounMember, MorphWord, MorphWordFamily } from "../parse/types.js";
import { isMemberIn, memberOfSpelling, membersIn, memberSpelling, memberText } from "./set-jobs.js";
import { longestFirst } from "./word-members.js";
import { invariant } from "../assert.js";
import type { Spelling } from "./spelling.js";

/** A hook compound's left ending, **-l** or **-m**: the type its family gives it. */
type LeftEnding = Extract<MorphWordFamily, { kind: "hookCompound" }>["leftEnding"];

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

/**
 * A hook compound's stem as the dictionary lists it (`data/lexicon-compounds.csv`, whose stems are in the code
 * inventory's spelling): its left root, the code of its cited ending and its hook's code, whatever inventory the word
 * was written in. The compound tables are keyed by it, so a word written under a trade of the endings finds its row.
 */
export function hookCompoundCode(parts: HookCompoundParts): string {
  return `${parts.leftRoot}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", parts.leftEnding)}${memberText("parser.HOOK_EXTRA_NOUN", parts.hook)}`;
}

/** Whether a spelling is one of the extra-noun hooks of the given inventory. */
export function isExtraNounHook(form: Spelling, inventory: FormInventory): boolean {
  const hook = memberOfSpelling("parser.HOOK_EXTRA_NOUN", form, inventory);
  return hook !== undefined && isMemberIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN", hook);
}

/** The event a hook compound with this hook names (`HOOK_DERIVED_GLOSS`), by the hook's job. */
export function derivedHookGloss(hook: ExtraNounMember): string {
  invariant(isMemberIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN", hook), () => `a hook compound's hook is an extra-noun hook: ${hook}`);
  return HOOK_DERIVED_GLOSS[hook];
}

/**
 * The word ending a hook compound takes: its hook's own **-l** / **-m** (hook-compounds.md#hook-compounds: *the hook
 * keeps its own ending*), by the hook's job, never the ending the inventory reads off the hook's last letter, so a
 * trade of whole hooks changes no reading (`owurolul` *leave* is concrete, however its hook is spelled).
 */
export function hookCompoundEnding(hook: ExtraNounMember): Ending {
  const parts = hookPartsIn({ extraNoun: hook }, "extraNoun");
  invariant(parts, () => `a hook compound's hook is an extra-noun hook: ${hook}`);
  return parts.ending;
}

const HOOKS_LONGEST_FIRST = new WeakMap<FormInventory, readonly { spelling: string; job: string }[]>();

/** The extra-noun hooks as `inventory` spells them, longest first, built once per inventory. */
function hooksLongestFirst(inventory: FormInventory): readonly { spelling: string; job: string }[] {
  let hooks = HOOKS_LONGEST_FIRST.get(inventory);
  if (!hooks) {
    hooks = longestFirst(inventory, "parser.HOOK_EXTRA_NOUN", membersIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN"));
    HOOKS_LONGEST_FIRST.set(inventory, hooks);
  }
  return hooks;
}

/**
 * Split a prefix-less citation as written in `inventory` (`awalalul`) into a five-letter left + extra-noun hook, by
 * shape alone: its cited ending is the inventory's spelling of **-l** / **-m**, and its hook the inventory's spelling of
 * an extra-noun hook. Only a five-letter root fuses (hook-compounds.md#hook-compounds), so a five-letter root + **-l** /
 * **-m** never reads as a three-letter root + ending + hook.
 */
export function parseHookCompoundCite(cite: string, inventory: FormInventory): HookCompoundParts | null {
  if (cite.endsWith("x")) {
    cite = cite.slice(0, -1);
  }
  const lefts: readonly LeftEnding[] = [ENDING.concrete, ENDING.abstract];
  // Longest first, so a stacked hook is tried before a simplex one it ends in.
  for (const { job, spelling: hook } of hooksLongestFirst(inventory)) {
    if (!cite.endsWith(hook) || cite.length < hook.length + 4) continue;
    const leftCite = cite.slice(0, -hook.length);
    const leftEnding = lefts.find((ending) => leftCite.endsWith(memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory)));
    if (leftEnding === undefined) continue;
    const left = memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", leftEnding, inventory);
    const leftRoot = leftCite.slice(0, -left.length);
    if (!isAgebenRootShape(leftRoot) || leftRoot.length !== 5) continue;
    return { leftRoot, leftEnding, hook: job as ParserExtraNounHooksJob, stem: `${leftRoot}${left}${hook}` };
  }
  return null;
}

/**
 * Split a word into hook-compound parts by shape alone: a word the word grammar already read as a hook compound, or a
 * single-root content word whose root and ending, as `inventory` writes them, split as `parseHookCompoundCite` does.
 * The word grammar reads such a word as its root-shaped stem on the hook's last letter, which under a trade of the
 * endings can spell another ending than the hook's own (`vowuronul` on **-l** when **-l** is the named ending), so any
 * ending is tried. Null when neither holds; `readHookCompound` adds the lexicon check.
 */
export function hookCompoundFromMorph(word: MorphWord, inventory: FormInventory): HookCompoundParts | null {
  if (word.family.kind === "hookCompound") {
    const hook = word.family.hook;
    if (!isMemberIn("parser.EXTRA_NOUN_HOOKS", "parser.HOOK_EXTRA_NOUN", hook)) return null;
    return {
      leftRoot: word.family.leftRoot,
      leftEnding: word.family.leftEnding,
      hook,
      stem: `${word.family.leftRoot}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", word.family.leftEnding, inventory)}${memberSpelling("parser.HOOK_EXTRA_NOUN", hook, inventory)}`,
    };
  }
  if (word.family.kind !== "content" || word.family.roots.length !== 1 || word.ending === undefined) return null;
  return parseHookCompoundCite(word.family.roots[0]! + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", word.ending, inventory), inventory);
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
