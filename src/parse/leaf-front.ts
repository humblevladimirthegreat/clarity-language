/**
 * The front of a morph gloss leaf by job (grammar-tables.md#code-table): what a leaf names before its first hyphen
 * (`z` of `z-swan`), a role letter, a left-bound `gl` or a hosted `bl`. An engine that builds or reads a leaf names its
 * front with these lookups (`ROLE.subject`, `HOSTED`), never by letters; the leaf's text holds the front's code, the
 * tree's own spelling, so the gloss a learner reads spells the letter the tree writes. Uses no Node API, since the site
 * bundles the glosser.
 */
import type { FormInventory } from "../forms/inventory.js";
import { asCode, joinCodes, type Code } from "../forms/spelling.js";
import { ROLE, roleCode, roleSpelling, type RoleJob } from "./role-jobs.js";
import type { Pos } from "./types.js";

/** A leaf's front, by its job: a role, a left-bound adjective (left-bound-adjectives.md), or a hosted extra noun (clause.md#extra-nouns). */
export type LeafFront = RoleJob | "leftBound" | "hosted";

/** The front of a left-bound adjective (`gl-`). */
export const LEFT_BOUND = "leftBound";
/** The front of a hosted extra noun (`bl-`). */
export const HOSTED = "hosted";

/** The roles alone, no bound front. */
export const ROLE_FRONTS: readonly RoleJob[] = Object.values(ROLE);
/** The fronts a name takes: every one but a hosted `bl` (proper-names.md). */
export const NAME_FRONTS: readonly Exclude<LeafFront, "hosted">[] = [...ROLE_FRONTS, LEFT_BOUND];
/** Every front, the two-letter bound ones among them. */
export const LEAF_FRONTS: readonly LeafFront[] = [...NAME_FRONTS, HOSTED];

/** A word's front as `inventory` writes it: its role letter, then `l` when it is bound. */
export function frontSpelling(front: LeafFront, inventory: FormInventory): string {
  if (front === LEFT_BOUND) return `${roleSpelling(ROLE.adjective, inventory)}l`;
  if (front === HOSTED) return `${roleSpelling(ROLE.extraNoun, inventory)}l`;
  return roleSpelling(front, inventory);
}

/** A front's code, as a leaf's text and a word built in codes hold it: its role letter's code, then `l` when it is bound. */
export function frontCode(front: LeafFront): Code {
  if (front === LEFT_BOUND) return joinCodes(roleCode(ROLE.adjective), asCode("l"));
  if (front === HOSTED) return joinCodes(roleCode(ROLE.extraNoun), asCode("l"));
  return roleCode(front);
}

/** The front a leaf's letters before its hyphen spell, or undefined when they spell none. */
export function frontOfCode(code: string): LeafFront | undefined {
  return LEAF_FRONTS.find((front) => frontCode(front) === code);
}

/** A word's front, or undefined for a word with no role letter (a hook, a citation). */
export function frontOf(word: { pos?: Pos | undefined; gl?: boolean | undefined; bl?: boolean | undefined }): LeafFront | undefined {
  return word.gl ? LEFT_BOUND : word.bl ? HOSTED : word.pos;
}

/** A leaf: its front, a hyphen and its label (`z-swan`). */
export function frontLeaf(front: LeafFront, label: string): string {
  return `${frontCode(front)}-${label}`;
}

/** A pattern for one of `fronts`, longest first, with no group of its own. */
export function frontPattern(fronts: readonly LeafFront[] = LEAF_FRONTS): string {
  return `(?:${fronts.map(frontCode).sort((a, b) => b.length - a.length).join("|")})`;
}

const patterns = new Map<string, RegExp>();

/**
 * A whole leaf whose label matches the pattern source `label`: its front's code (`z`, no hyphen) is group 1, undefined
 * for a leaf with none, and the label's own groups follow. `fronts` are the fronts it may have.
 */
export function leafPattern(label: string, fronts: readonly LeafFront[] = LEAF_FRONTS): RegExp {
  const source = `^(?:(${frontPattern(fronts)})-)?${label}$`;
  let pattern = patterns.get(source);
  if (!pattern) patterns.set(source, (pattern = new RegExp(source)));
  return pattern;
}

/** A leaf's front and its label; a leaf with no front is all label. */
export function splitLeaf(leaf: string): { front: LeafFront | undefined; label: string } {
  const [, code, label] = leafPattern("([^]*)").exec(leaf)!;
  return { front: code === undefined ? undefined : frontOfCode(code), label: label! };
}

/** A leaf less its front (`z-swan` → `swan`). */
export function leafLabel(leaf: string): string {
  return splitLeaf(leaf).label;
}

/** A leaf under another front (`z-swan` → `bl-swan`); one with no front gains it. */
export function refront(leaf: string, front: LeafFront): string {
  return frontLeaf(front, leafLabel(leaf));
}
