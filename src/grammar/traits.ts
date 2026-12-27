// The scope traits a family row and a member row state (`traits` on `FamilyRow` and `MemberRow`, types.ts): what
// stretch a frame word is about (reach), how it orders with the other frame words (order), what part of the act it is
// (layer), whose it is (owner), who reads it later (carry), and what a second one of it does (doubling). The values are
// the glossary's (`clause.md#which-covers-which`). {@link deriveFamilyRow} derives the family profile's fields from them:
// `seat` from `reach`, `order` from `order`, `remark` and `asks` from `layer`, `escapes.holder` from `owner`, and a
// `ground` member's cases from its own `layer`, a `claim` member's place under the act word (`claimsApart`), `carries`
// from `layer` and `carry`, and `inShortReply` from `layer`; each
// derived field's cite is on the row beside the traits (`orderCite`, `layerCite`, `ownerCite`, `caseCites`,
// `carryCite`), and a row the rule does not fit states its override with its cite (`carrySlot`, `shortReply`). Box is a
// trait of the nested kinds (src/parse/boundaries.ts), and carry a trait of the discourse slots too
// (src/parse/discourse-slots.ts), not a row field there.
import type { FamilyOrder, Seat } from "../parse/scope-profiles.js";
import type { AnchorCite, DerivedFamilyRow, FamilyRow, FrameFamily, FrameReach, MemberRow, Scope } from "./types.js";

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

/** The family order each order trait gives: `free` commutes; `none` takes no part, so it never pairs or its operand orders it. */
export const ORDER_OF_TRAIT: Readonly<Record<TraitOrder, FamilyOrder>> = { text: "text", covers: "covers", free: "commutes", none: "text" };

/** Where a family sits: a `sentence`-reach word on the turn's left edge, any other in the body. */
export const seatOf = (traits: Traits): Seat => (traits.reach === "sentence" ? "edge" : "body");

/** A case a member's traits derive: against one family, it commutes or its family covers. */
export type DerivedCase = { with: FrameFamily; order: "commutes" | "over" };

/**
 * The cases a member derives from a `layer: ground` of its own, where its family's layer is another (the channel in
 * `stance`): it backs the whole claim, so it commutes with each remark family whose operand it is not, in family-name
 * order, and covers the hinge (evidentiality.md#evidence-clause). A family's own order trait orders a `ground` family.
 */
export function groundCases(family: FamilyRow, member: MemberRow, families: readonly FamilyRow[]): DerivedCase[] {
  if (member.traits?.layer !== "ground" || family.traits.layer === "ground") return [];
  const remarks = families.filter((f) => f.traits.layer === "remark" && !f.operand?.families.includes(family.family)).map((f) => f.family);
  return [...[...remarks].sort().map((w): DerivedCase => ({ with: w, order: "commutes" })), { with: "hinge", order: "over" }];
}

/**
 * Whether a member is part of the claim though its family is a remark: its own `layer: claim`, which its `layerCite`
 * cites (the prescription among the sake words). The pair table then puts the act word over it (scope-profiles.ts
 * `claimCases`).
 */
export const claimsApart = (family: FamilyRow, member: MemberRow): boolean => family.traits.layer === "remark" && member.traits?.layer === "claim";

/** The cite a derived field needs, or an error naming the row and the field. */
function needCite(cite: AnchorCite | undefined, row: string, field: string, why: string): AnchorCite {
  if (!cite) throw new Error(`family ${row}: ${why}, so the row states \`${field}\``);
  return cite;
}

/**
 * The carried frame a family's traits derive: `layer: ground` with `carry: frame` carries the frame in `carriedFrame`,
 * on the family, or on the members that state it where only members do (the channel in `stance`). The family's
 * `carrySlot` names another slot (NOTIONAL's `supposition`) with its cite; else `carryCite` cites it.
 */
export function carriesOf(row: FamilyRow): DerivedFamilyRow["carries"] {
  const carried = (t: Partial<Traits>): boolean => t.layer === "ground" && t.carry === "frame";
  const members = carried(row.traits) ? undefined : row.members?.filter((m) => carried(effectiveTraits(row, m))).map((m) => m.id);
  if (!carried(row.traits) && !members?.length) return undefined;
  const cite = row.carrySlot?.cite ?? needCite(row.carryCite, row.family, "carryCite", "layer ground with carry frame derives carries");
  return { slot: row.carrySlot?.slot ?? "carriedFrame", ...(members && { members }), cite };
}

/** Whether a family's layer carries its frame into a short reply: a `claim` frame carries, any other drops. */
export const shortReplyOfLayer = (layer: TraitLayer): "carried" | "dropped" => (layer === "claim" ? "carried" : "dropped");

/** Whether a family's frame carries into a short reply: its `shortReply` override, else its layer's ({@link shortReplyOfLayer}). */
export const shortReplyOf = (row: FamilyRow): "carried" | "dropped" => row.shortReply?.value ?? shortReplyOfLayer(row.traits.layer);

/**
 * The family row with the fields its traits derive, as the rows wrote them before: `seat` (`reach: sentence` ⇒ edge),
 * `order` ({@link ORDER_OF_TRAIT}), `remark` (`layer: remark`, cited by `layerCite`), `escapes.holder` (`owner:
 * speaker` in the body, cited by `ownerCite`), `asks` (`layer: ground`) and each member's {@link groundCases}, cited by
 * its `caseCites`, after its written cases; `carries` ({@link carriesOf}) and `inShortReply` ({@link shortReplyOf}), with
 * the overrides they read left out. `families` are every family row, for the remark families a case is against.
 */
export function deriveFamilyRow(source: FamilyRow, families: readonly FamilyRow[]): DerivedFamilyRow {
  const { carrySlot: _carrySlot, shortReply: _shortReply, ...row } = source;
  const { traits } = row;
  const carries = carriesOf(source);
  const seat = seatOf(traits);
  const order = ORDER_OF_TRAIT[traits.order];
  if (order !== "text") needCite(row.orderCite, row.family, "orderCite", `order ${traits.order} gives order ${order}`);
  const members = row.members?.map((m): MemberRow => {
    if (claimsApart(row, m)) needCite(m.layerCite, `${row.family} member ${m.id}`, "layerCite", "layer claim in a family of remarks puts it under the act word");
    const derived = groundCases(row, m, families);
    if (derived.length === 0) return m;
    const cases = derived.map((c) => {
      const cites = m.caseCites?.[c.with];
      if (!cites?.length) throw new Error(`family ${row.family} member ${m.id}: its layer ground derives a case with ${c.with}, so its caseCites cite it`);
      return { ...c, cites };
    });
    return { ...m, cases: [...(m.cases ?? []), ...cases] };
  });
  return {
    ...row,
    seat,
    order,
    ...(traits.layer === "remark" && { remark: needCite(row.layerCite, row.family, "layerCite", "layer remark derives remark") }),
    ...(traits.owner === "speaker" && seat === "body" && { escapes: { holder: needCite(row.ownerCite, row.family, "ownerCite", "owner speaker in the body derives escapes.holder") } }),
    ...(traits.layer === "ground" && { asks: true as const }),
    ...(members && { members }),
    ...(carries && { carries }),
    inShortReply: shortReplyOf(source),
  };
}
