/**
 * The boundary table (interpreter.md#boundaries): for each kind of nested reading, what passes into it from the
 * reading around it. Each cell is derived from two sets of traits: the nested kind's box ({@link BOXES}, the glossary's
 * box kinds, word-reach.md#boxes) and the column's traveler ({@link TRAVELERS}, the reach, layer, owner and carry of
 * what might pass in). {@link boxRule} gives a cell's verdict and way through; {@link BOUNDARY_CITES} keeps the section
 * that states each derived cell, and {@link BOUNDARY_OVERRIDES} keeps each cell the rule does not give, with its cite,
 * or `unstated` with what the code does today where no page states it.
 *
 * How a cell that passes reaches the nested reading:
 * - `copy`: the nested clause's scope record holds the outer frame, ordered against its own (`clauseScopes`).
 * - `nesting`: the nested reading sits inside the outer one, so the outer frame covers it through the tree (reader rule 2,
 *   interpreter.md#reader-rules); nothing is copied.
 * - `link`: through a link, as the grounds link carries a `blarl` sentence into its frame.
 * - `resolve`: the resolve stage's walk keeps it open across the boundary (a bound-tag reach).
 * - `sentence`: the nested reading is a sentence of its own, and the rule for sentences applies to it.
 */
import { assertNever, invariant } from "../assert.js";
import { TRAIT_REACHES, type TraitCarry, type TraitLayer, type TraitOwner, type TraitReach } from "../grammar/traits.js";

/** The kinds of nested reading. */
export type NestedKind = "member" | "standInDependent" | "slotDependent" | "grounds" | "island" | "quote" | "aside";

/** What might pass into a nested reading. */
export type BoundaryColumn = "outerFrames" | "holder" | "carryStart" | "carryEnd" | "carried" | "binder" | "boundTag" | "tone";

/** How a cell that passes reaches the nested reading (listed in this file's header). */
export type BoundaryVia = "copy" | "nesting" | "link" | "resolve" | "sentence";

/**
 * One cell of the boundary table: whether the column passes into the nested reading and by what route, with the anchor
 * that states it. `today` marks where the code differs from the stated verdict, or what it does where no page states one.
 */
export type BoundaryCell =
  | { verdict: "passes"; via: BoundaryVia; anchor: string; today?: "blocks" }
  | { verdict: "blocks"; anchor: string; today?: never }
  | { verdict: "unstated"; anchor: ""; today: "passes"; via: BoundaryVia }
  | { verdict: "unstated"; anchor: ""; today: "blocks" };

/** One row of the boundary table: a kind of nested reading, its English description, and a cell per column. */
export type BoundaryRow = { kind: NestedKind; what: string; cells: Record<BoundaryColumn, BoundaryCell> };

/**
 * A nested kind's box (word-reach.md#boxes): `part` of the clause around it, open inward to what reaches past the box's
 * own `reach`, by `via` (an `onward` traveler by `onwardVia`, where the box is a clause whose scope record holds it);
 * an `argument` that fills a role, by `via`; or a `speech` act of its own, by another speaker or yours.
 */
export type BoxTraits =
  | { box: "part"; reach: TraitReach; via: BoundaryVia; onwardVia?: BoundaryVia }
  | { box: "argument"; via: BoundaryVia }
  | { box: "speech"; speaker: "other" | "yours" };

/**
 * What a column carries, as traits: the reaches of what travels (the outer frames hold the clause's own and the turn's
 * edge frames), its layer, owner and carry class where the rule reads them, `inside` for what starts inside the box and
 * would reach out, and `via` where the traveler has a way of its own.
 */
export type TravelerTraits = { reach: readonly TraitReach[]; layer?: TraitLayer; owner?: TraitOwner; carry?: TraitCarry; inside?: true; via?: BoundaryVia };

/** Every kind of nested reading, in the table's row order, with its English description and its box. */
export const BOXES: Readonly<Record<NestedKind, BoxTraits & { what: string }>> = {
  member: { what: "a clause-join member", box: "part", reach: "clause", via: "nesting", onwardVia: "copy" },
  standInDependent: { what: "a dependent a stand-in names", box: "argument", via: "nesting" },
  slotDependent: { what: "a dependent in a slot (an `/h/` stand-in or `Odo` slot)", box: "argument", via: "nesting" },
  grounds: { what: "the `blarl` grounds: the next sentence, a frame's content", box: "argument", via: "link" },
  island: { what: "a scope island or a verb-list item with words of its own", box: "part", reach: "span", via: "nesting" },
  quote: { what: "a cite (`[…]`)", box: "speech", speaker: "other" },
  aside: { what: "an aside (`(…)`)", box: "speech", speaker: "yours" },
};

/** Every kind of nested reading, in the table's row order. */
export const NESTED_KINDS: readonly NestedKind[] = Object.keys(BOXES) as NestedKind[];

/** The table's columns, each with the English of what might pass in. */
export const BOUNDARY_COLUMNS: Readonly<Record<BoundaryColumn, string>> = {
  outerFrames: "the outer clause's whole-clause frames, the turn's edge frames among them",
  holder: "the outer clause's holder",
  carryStart: "a channel, NOTIONAL or holder inside starts a carried frame",
  carryEnd: "a new frame inside ends a carried frame",
  carried: "a carried frame on the sentence",
  binder: "a binder's reach (`zual`, a new member)",
  boundTag: "a bound tag's reach",
  tone: "a free-standing tone mark at the start of the sentence",
};

/** Each column's traveler. */
export const TRAVELERS: Readonly<Record<BoundaryColumn, TravelerTraits>> = {
  outerFrames: { reach: ["clause", "sentence"] },
  holder: { reach: ["clause"], layer: "ground", owner: "view", carry: "frame" },
  carryStart: { reach: ["talk"], carry: "frame", inside: true },
  carryEnd: { reach: ["talk"], carry: "frame", inside: true },
  carried: { reach: ["talk"], carry: "frame" },
  binder: { reach: ["onward"] },
  boundTag: { reach: ["onward"], via: "resolve" },
  tone: { reach: ["onward"] },
};

/** A cell as the box rule gives it: a verdict, and the way through where it passes. */
export type RuleCell = { verdict: "passes"; via: BoundaryVia } | { verdict: "blocks" };

const level = (reach: TraitReach): number => TRAIT_REACHES.indexOf(reach);

/**
 * The box rule (word-reach.md#boxes): what starts inside a box never reaches out, since only the main clause starts or
 * ends a carried frame. A `part` box lets in every traveler that reaches past the box (an island inside the clause takes
 * what reaches the clause; a clause of a join only what reaches past its clause). An `argument` box keeps out the outer
 * clause's scope words, `clause` and `sentence` reach, and lets in the holder's view (`ground`, owned by the view),
 * `onward` and `talk` travelers. A `speech` box lets none of the columns in: only shared `talk` slots (pointers, the
 * address) enter your own aside, and those are the discourse slot table's, no column here. A traveler with a way of its
 * own passes by it; else by the box's.
 */
export function boxRule(box: BoxTraits, traveler: TravelerTraits): RuleCell {
  if (traveler.inside) return { verdict: "blocks" };
  const passes = (via: BoundaryVia): RuleCell => ({ verdict: "passes", via: traveler.via ?? via });
  switch (box.box) {
    case "part": {
      const widest = Math.max(...traveler.reach.map(level));
      if (widest <= level(box.reach)) return { verdict: "blocks" };
      return passes(box.onwardVia && TRAIT_REACHES[widest] === "onward" ? box.onwardVia : box.via);
    }
    case "argument": {
      const view = traveler.layer === "ground" && traveler.owner === "view";
      return view || traveler.reach.some((r) => r === "onward" || r === "talk") ? passes(box.via) : { verdict: "blocks" };
    }
    case "speech":
      return { verdict: "blocks" };
    default:
      return assertNever(box);
  }
}

const CARRY = "evidentiality.md#carry-forward";
const HOLDER = "holder.md#what-the-holder-covers";
const UA = "joins.md#everything-ua";
const BOUND = "universals-domains.md#bound-tags";
const ISLANDS = "scope-islands.md#scope-islands";
const TONE = "tone-marks.md#showing-your-tone";
const QUOTE_TOPICS = "quote-contents.md#topic-quotes";
const ASIDES = "spans.md#asides-th";
const CLAUSE_JOINS = "joins.md#clause-joins";
const DEPENDENTS = "dependents.md#dependent-clauses";
const QUOTE_ACTS = "quote-contents.md#quote-acts";

/** The section that states each derived cell (every cell that is not an override), by kind and column. */
export const BOUNDARY_CITES: Readonly<Record<NestedKind, Partial<Record<BoundaryColumn, string>>>> = {
  member: { outerFrames: CLAUSE_JOINS, holder: CLAUSE_JOINS, carryStart: CARRY, carryEnd: CARRY, carried: CARRY, binder: UA, boundTag: BOUND, tone: TONE },
  standInDependent: { outerFrames: DEPENDENTS, holder: HOLDER, carryStart: CARRY, carryEnd: CARRY, carried: CARRY, binder: UA, boundTag: BOUND, tone: TONE },
  slotDependent: { outerFrames: DEPENDENTS, holder: HOLDER, carryStart: CARRY, carryEnd: CARRY, carried: CARRY, binder: UA, boundTag: BOUND, tone: TONE },
  grounds: { holder: HOLDER, binder: UA, boundTag: BOUND },
  island: { outerFrames: ISLANDS, holder: HOLDER, carryStart: ISLANDS, carryEnd: ISLANDS, carried: CARRY, binder: UA, boundTag: BOUND, tone: TONE },
  quote: { outerFrames: QUOTE_ACTS, holder: QUOTE_ACTS, carryStart: CARRY, carryEnd: CARRY, carried: CARRY, binder: QUOTE_ACTS, boundTag: QUOTE_TOPICS, tone: TONE },
  aside: { outerFrames: ASIDES, holder: ASIDES, carryStart: ASIDES, carryEnd: CARRY, carried: ASIDES, binder: ASIDES, boundTag: ASIDES, tone: ASIDES },
};

const unstated = (today: "passes" | "blocks", via?: BoundaryVia): BoundaryCell =>
  today === "passes" ? { verdict: "unstated", anchor: "", today, via: via ?? "nesting" } : { verdict: "unstated", anchor: "", today };

/**
 * The cells the box rule does not give, each with its cite, and every `unstated` cell, with what the code does today.
 * The `blarl` grounds is a sentence of its own: no page says whether the outer clause's frames or a tone mark reach it,
 * and a frame it carries starts, ends or rests on is the rule for sentences.
 */
export const BOUNDARY_OVERRIDES: Readonly<Partial<Record<NestedKind, Partial<Record<BoundaryColumn, BoundaryCell>>>>> = {
  grounds: {
    outerFrames: unstated("blocks"),
    carryStart: unstated("passes", "sentence"),
    carryEnd: unstated("passes", "sentence"),
    carried: unstated("passes", "sentence"),
    tone: unstated("blocks"),
  },
};

/** A cell: its override, or the box rule's verdict with the cite map's anchor. */
function cellOf(kind: NestedKind, column: BoundaryColumn): BoundaryCell {
  const override = BOUNDARY_OVERRIDES[kind]?.[column];
  const anchor = BOUNDARY_CITES[kind][column];
  invariant(!(override && anchor), `boundaries.ts: ${kind} × ${column} is an override and has a cite in the cite map; keep one`);
  if (override) return override;
  invariant(anchor, `boundaries.ts: ${kind} × ${column} is derived, but the cite map names no section for it`);
  const cell = boxRule(BOXES[kind], TRAVELERS[column]);
  return cell.verdict === "passes" ? { verdict: "passes", via: cell.via, anchor } : { verdict: "blocks", anchor };
}

/** The boundary table, derived. */
export const BOUNDARIES: readonly BoundaryRow[] = NESTED_KINDS.map((kind) => ({
  kind,
  what: BOXES[kind].what,
  cells: Object.fromEntries((Object.keys(BOUNDARY_COLUMNS) as BoundaryColumn[]).map((column) => [column, cellOf(kind, column)])) as Record<BoundaryColumn, BoundaryCell>,
}));

const BY_KIND = new Map(BOUNDARIES.map((row) => [row.kind, row]));

/** The boundary table's cell for one kind of nested reading and one column. */
export function boundaryCell(kind: NestedKind, column: BoundaryColumn): BoundaryCell {
  return BY_KIND.get(kind)!.cells[column];
}

/** What the code does at a cell: a stated cell's `today` where it differs, else the verdict; an unstated cell's `today`. */
export function todayOf(cell: BoundaryCell): "passes" | "blocks" {
  return cell.today ?? (cell.verdict === "passes" ? "passes" : "blocks");
}

/** Whether the code lets `column` pass into a `kind` reading by `via` (an unstated cell keeps today's behavior). */
export function crosses(kind: NestedKind, column: BoundaryColumn, via: BoundaryVia): boolean {
  const cell = boundaryCell(kind, column);
  return todayOf(cell) === "passes" && "via" in cell && cell.via === via;
}

/** A cell's label: `passes`, `blocks`, `unstated (today: …)`, or `passes (today: blocks)`. */
export function cellLabel(cell: BoundaryCell): string {
  if (cell.verdict === "unstated") return `unstated (today: ${cell.today})`;
  return cell.today ? `${cell.verdict} (today: ${cell.today})` : cell.verdict;
}

/** Every cell with its row and column, in table order. */
export function boundaryCells(): { kind: NestedKind; column: BoundaryColumn; cell: BoundaryCell }[] {
  return BOUNDARIES.flatMap((row) => (Object.keys(BOUNDARY_COLUMNS) as BoundaryColumn[]).map((column) => ({ kind: row.kind, column, cell: row.cells[column] })));
}
