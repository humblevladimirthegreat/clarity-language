// The scope traits a family row and a member row state (`traits` on `FamilyRow` and `MemberRow`, types.ts): what
// stretch a frame word is about (reach), how it orders with the other frame words (order), what part of the act it is
// (layer), whose it is (owner), who reads it later (carry), and what a second one of it does (doubling). The values are
// the glossary's (`clause.md#which-covers-which`). A row states them beside today's fields (`seat`, `order`, `remark`,
// `escapes`, `carries`, `asks`); nothing derives from them yet, and traits.test.ts holds them to those fields. Box is a
// trait of the glossary but not a row field.
import type { FamilyRow, FrameReach, MemberRow, Scope } from "./types.js";

/** What stretch the word is about, smallest first: a newer `onward` or `talk` value of the same kind ends the old one. */
export const TRAIT_REACHES = ["word", "operand", "span", "clause", "onward", "sentence", "talk"] as const;
/** A reach value ({@link TRAIT_REACHES}). */
export type TraitReach = (typeof TRAIT_REACHES)[number];

/**
 * Each frame form's reach on the scale (`grammar-tables.md#positions`): `adjective`, `noun` and `list` are `operand`,
 * `nested` is `span`. `FrameReach` keeps its values, since the reader, the realizer and `find.mjs` branch on them.
 */
export const FRAME_REACH_LEVELS: Readonly<Record<FrameReach, TraitReach>> = {
  clause: "clause",
  adjective: "operand",
  noun: "operand",
  list: "operand",
  word: "word",
  nested: "span",
};

/**
 * Each scope's level on the scale (`grammar-tables.md#positions`): `unitList` and `listPart` are `operand`, `island`
 * is `span`, `clause` and `mainClause` are `clause`. `SCOPES` keeps its values, which name parser sites, and two pairs
 * share a level.
 */
export const SCOPE_REACH_LEVELS: Readonly<Record<Scope, TraitReach>> = {
  unitList: "operand",
  listPart: "operand",
  island: "span",
  clause: "clause",
  mainClause: "clause",
  sentence: "sentence",
  talk: "talk",
};

/** How it orders with the other frame words: the earlier covers the later; covers its whole clause; commutes; takes no part. */
export const TRAIT_ORDERS = ["text", "covers", "free", "none"] as const;
/** An order value ({@link TRAIT_ORDERS}). */
export type TraitOrder = (typeof TRAIT_ORDERS)[number];

/** What part of the act it is: makes the act; your comment, outside what is asked; backs or frames the claim; part of the claim. */
export const TRAIT_LAYERS = ["act", "remark", "ground", "claim"] as const;
/** A layer value ({@link TRAIT_LAYERS}). */
export type TraitLayer = (typeof TRAIT_LAYERS)[number];

/** Whose it is: always the speaker's, or whoever's view the clause gives. */
export const TRAIT_OWNERS = ["speaker", "view"] as const;
/** An owner value ({@link TRAIT_OWNERS}). */
export type TraitOwner = (typeof TRAIT_OWNERS)[number];

/** Who reads it later and what ends it: a statement word ends only `frame`; a goodbye ends all. */
export const TRAIT_CARRIES = ["frame", "thread", "pointer", "address"] as const;
/** A carry value ({@link TRAIT_CARRIES}). */
export type TraitCarry = (typeof TRAIT_CARRIES)[number];

/** What a second one does: stronger and commutes; nests in text order; commutes. */
export const TRAIT_DOUBLINGS = ["intensify", "nest", "free"] as const;
/** A doubling value ({@link TRAIT_DOUBLINGS}). */
export type TraitDoubling = (typeof TRAIT_DOUBLINGS)[number];

/** The traits one row states (`scope-traits.md#row-fields`); `carry` and `doubling` are left out where the row has none. */
export interface Traits {
  reach: TraitReach;
  order: TraitOrder;
  layer: TraitLayer;
  owner: TraitOwner;
  carry?: TraitCarry;
  doubling?: TraitDoubling;
}

/** A row's traits: the member's own keys over its family's, or the family's alone when no member is given. */
export function effectiveTraits(family: FamilyRow, member?: MemberRow): Partial<Traits> {
  return { ...family.traits, ...member?.traits };
}
