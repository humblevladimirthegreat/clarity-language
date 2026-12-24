/**
 * The front of a morph gloss leaf by job (grammar-tables.md#code-table): what a leaf names before its first hyphen
 * (`z` of `z-swan`), a role letter, a left-bound `gl` or a hosted `bl`. An engine that builds or reads a leaf names its
 * front with these lookups (`ROLE.subject`, `HOSTED`), never by letters; the leaf's text holds the front as
 * the tree spells it, so the gloss a learner reads spells the letter the tree writes. A built word's front is a sequence of
 * codes instead (`frontParts`, src/forms/built.ts). Uses no Node API, since the site
 * bundles the glosser.
 */
import { defaultFormInventory, type FormInventory } from "./inventory.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberSpelling } from "./set-jobs.js";
import type { Pos } from "../parse/types.js";

/** A leaf's front, by its job: a role, a left-bound adjective (left-bound-adjectives.md), or a hosted extra noun (clause.md#extra-nouns). */
export type LeafFront = Pos | "leftBound" | "hosted";

/** The front of a left-bound adjective (`gl-`). */
export const LEFT_BOUND = "leftBound";
/** The front of a hosted extra noun (`bl-`). */
export const HOSTED = "hosted";

/** The roles alone, no bound front. */
export const ROLE_FRONTS: readonly Pos[] = Object.values(ROLE);
/** The fronts a name takes: every one but a hosted `bl` (proper-names.md). */
export const NAME_FRONTS: readonly Exclude<LeafFront, "hosted">[] = [...ROLE_FRONTS, LEFT_BOUND];
/** Every front, the two-letter bound ones among them. */
export const LEAF_FRONTS: readonly LeafFront[] = [...NAME_FRONTS, HOSTED];

/** A word's front as `inventory` writes it: its role letter, then `l` when it is bound. */
export function frontSpelling(front: LeafFront, inventory: FormInventory): string {
  if (front === LEFT_BOUND) return `${memberSpelling("form.roleLetter", ROLE.adjective, inventory)}l`;
  if (front === HOSTED) return `${memberSpelling("form.roleLetter", ROLE.extraNoun, inventory)}l`;
  return memberSpelling("form.roleLetter", front, inventory);
}

let texts: ReadonlyMap<LeafFront, string> | undefined;

/** A front as a leaf's text writes it (`z`, `gl`): its spelling in the default inventory. */
export function frontText(front: LeafFront): string {
  // default inventory: a gloss leaf's text spells its front as the tree does, whatever inventory the line is spelled for
  texts ??= new Map(LEAF_FRONTS.map((one) => [one, frontSpelling(one, defaultFormInventory())]));
  return texts.get(front)!;
}

/** The front a leaf's letters before its hyphen spell, or undefined when they spell none. */
export function frontOfText(text: string): LeafFront | undefined {
  return LEAF_FRONTS.find((front) => frontText(front) === text);
}

/** A word's front, or undefined for a word with no role letter (a hook, a citation). */
export function frontOf(word: { pos?: Pos | undefined; gl?: boolean | undefined; bl?: boolean | undefined }): LeafFront | undefined {
  return word.gl ? LEFT_BOUND : word.bl ? HOSTED : word.pos;
}

/** A leaf: its front, a hyphen and its label (`z-swan`). */
export function frontLeaf(front: LeafFront, label: string): string {
  return `${frontText(front)}-${label}`;
}

/** A pattern for one of `fronts`, longest first, with no group of its own. */
export function frontPattern(fronts: readonly LeafFront[] = LEAF_FRONTS): string {
  return `(?:${fronts.map(frontText).sort((a, b) => b.length - a.length).join("|")})`;
}

const FRONT_PATTERNS = new WeakMap<readonly LeafFront[], string>();

/** `frontPattern`, built once per array of fronts. */
function keptFrontPattern(fronts: readonly LeafFront[]): string {
  let pattern = FRONT_PATTERNS.get(fronts);
  if (pattern === undefined) FRONT_PATTERNS.set(fronts, (pattern = frontPattern(fronts)));
  return pattern;
}

/** The whole-leaf patterns, by their fronts' pattern, then by label. */
const patterns = new Map<string, Map<string, RegExp>>();

/**
 * A whole leaf whose label matches the pattern source `label`: its front's text (`z`, no hyphen) is group 1, undefined
 * for a leaf with none, and the label's own groups follow. `fronts` are the fronts it may have.
 */
export function leafPattern(label: string, fronts: readonly LeafFront[] = LEAF_FRONTS): RegExp {
  const front = keptFrontPattern(fronts);
  let byLabel = patterns.get(front);
  if (!byLabel) patterns.set(front, (byLabel = new Map()));
  let pattern = byLabel.get(label);
  if (!pattern) byLabel.set(label, (pattern = new RegExp(`^(?:(${front})-)?${label}$`)));
  return pattern;
}

/** A leaf's front and its label; a leaf with no front is all label. */
export function splitLeaf(leaf: string): { front: LeafFront | undefined; label: string } {
  const [, front, label] = leafPattern("([^]*)").exec(leaf)!;
  return { front: front === undefined ? undefined : frontOfText(front), label: label! };
}

/** A leaf less its front (`z-swan` → `swan`). */
export function leafLabel(leaf: string): string {
  return splitLeaf(leaf).label;
}

/** A leaf under another front (`z-swan` → `bl-swan`); one with no front gains it. */
export function refront(leaf: string, front: LeafFront): string {
  return frontLeaf(front, leafLabel(leaf));
}
