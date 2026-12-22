/**
 * The engine-tables section of `grammar-rows --impact NAME…` and its trait trial, `--trait KEY=VALUE`: the derived cells
 * a family in view reaches and the rows the word-kind and shared traits of a row in view write (cellLines), and what
 * setting one trait on the family rows in view would move (traitTrial), which writes nothing.
 *
 * A family row's traits derive its profile fields (traits.ts `deriveFamilyRow`) and, through the profiles, the pair
 * table (scope-profiles.ts `derivePairRows`). The box table (boundaries.ts) derives from each nested kind's box and each
 * column's traveler, and the carry table (discourse-slots.ts) from each slot's class: traits of those tables' own rows,
 * which no grammar row sets. A family reaches them through its `boundaryColumn` and its carried slot, so a trait set on a
 * family row moves a box or slot cell only by what the family derives (its `carries`).
 */
import { rowSite, writeTraitRows } from "../../src/grammar/expand.js";
import { roleSpellings } from "../../src/grammar/render.js";
import {
  deriveFamilyRow,
  shortReplyOfLayer,
  TRAIT_CARRIES,
  TRAIT_DOUBLINGS,
  TRAIT_LAYERS,
  TRAIT_ORDERS,
  TRAIT_OWNERS,
  TRAIT_REACHES,
  type Traits,
} from "../../src/grammar/traits.js";
import type { AnchorCite, ConstructionRow, FamilyRow, GrammarFile } from "../../src/grammar/types.js";
import { BOUNDARY_OVERRIDES, boundaryCell, BOXES, cellLabel, NESTED_KINDS, TRAVELERS } from "../../src/parse/boundaries.js";
import { SLOT_OVERRIDES, SLOTS, slotCellLabel, slotCells, type SlotId } from "../../src/parse/discourse-slots.js";
import { derivePairRows, type PairRow } from "../../src/parse/scope-profiles.js";
import { familyRowsOf, type FamilyRowIn } from "../../src/parse/scope-rows.js";

/** A `--trait` that names no trait, a value the trait does not take, or no row in view that states traits: the CLI refuses it. */
export class ImpactTraitError extends Error {}

/** The traits `--trait` sets, each with the values it takes (traits.ts). */
export const TRAIT_VALUES: Readonly<Record<keyof Traits, readonly string[]>> = {
  reach: TRAIT_REACHES,
  order: TRAIT_ORDERS,
  layer: TRAIT_LAYERS,
  owner: TRAIT_OWNERS,
  carry: TRAIT_CARRIES,
  doubling: TRAIT_DOUBLINGS,
};

/** The fields this epic leaves written by hand on a family row, which the report marks so. */
export const HAND_WRITTEN = ["wrap", "composesWith"] as const;

/** One derived cell: its key, its value, the trait or table it comes from, its cite, and whether a row's override gives it. */
type Cell = { key: string; value: string; from: string; cite: AnchorCite | undefined; override?: true };

const anchorOnly = (cite: AnchorCite | undefined): string => cite?.anchor || "(no cite)";
const withQuote = (cite: AnchorCite | undefined): string => (cite?.quote ? `${anchorOnly(cite)} "${cite.quote}"` : anchorOnly(cite));
const cellLine = (c: Cell): string => `${c.key} = ${c.value}  from ${c.from}  ${c.override ? "override, " : ""}cite ${anchorOnly(c.cite)}`;
const anchored = (anchor: string): AnchorCite | undefined => (anchor ? { anchor } : undefined);

/** The error `deriveFamilyRow` throws for a field a trait derives with no cite on the row (traits.ts `needCite`). */
const isCiteError = (e: unknown): e is Error => e instanceof Error && /^family \w+( member \S+)?: /.test(e.message);

/** The profile fields a family row's traits derive, each with its trait and cite, and the hand-written fields marked. */
function profileCells(source: FamilyRow, families: readonly FamilyRow[]): Cell[] {
  const row = deriveFamilyRow(source, families);
  const t = row.traits;
  const cells: Cell[] = [
    { key: "seat", value: row.seat, from: `reach ${t.reach}`, cite: undefined },
    { key: "order", value: row.order, from: `order ${t.order}`, cite: row.orderCite },
  ];
  if (row.remark) cells.push({ key: "remark", value: "yes", from: "layer remark", cite: row.remark });
  if (row.escapes) cells.push({ key: "escapes.holder", value: "yes", from: "owner speaker", cite: row.escapes.holder });
  if (row.asks) cells.push({ key: "asks", value: "yes", from: "layer ground", cite: undefined });
  for (const m of row.members ?? []) {
    const written = new Set((source.members?.find((s) => s.id === m.id)?.cases ?? []).map((c) => `${c.with}:${c.order}`));
    for (const c of m.cases ?? []) {
      if (written.has(`${c.with}:${c.order}`)) continue;
      cells.push({ key: `member ${m.id} case with ${c.with}`, value: c.order, from: "the member's layer ground", cite: c.cites[0] });
    }
  }
  if (row.carries) {
    const value = `${row.carries.slot}${row.carries.members ? ` (${row.carries.members.join(", ")})` : ""}`;
    cells.push({ key: "carries", value, from: "layer ground, carry frame", cite: row.carries.cite, ...(source.carrySlot && { override: true as const }) });
  }
  cells.push({ key: "inShortReply", value: row.inShortReply, from: `layer ${t.layer}`, cite: source.shortReply?.cite, ...(source.shortReply && { override: true as const }) });
  for (const field of HAND_WRITTEN) if (source[field]) cells.push({ key: field, value: "hand-written", from: "the row", cite: undefined });
  return cells;
}

/** The cells of the family's column of the box table, each with its cite from the cite map or marked an override. */
function boxCells(row: FamilyRow): Cell[] {
  const column = row.boundaryColumn;
  return NESTED_KINDS.map((kind): Cell => {
    const cell = boundaryCell(kind, column);
    const stated = row.boundaryCells?.find((c) => c.nested === kind);
    const value = `${cellLabel(cell)}${"via" in cell && cell.via ? ` via ${cell.via}` : ""}${stated ? ` (the row states it, ${stated.cite.anchor})` : ""}`;
    return { key: `box ${kind} × ${column}`, value, from: `box ${BOXES[kind].box}, traveler ${column}`, cite: anchored(cell.anchor), ...(BOUNDARY_OVERRIDES[kind]?.[column] && { override: true as const }) };
  });
}

/** The cells of a slot's row of the carry table, each with its cite from the cite map or marked an override. */
function slotCellsOf(slot: SlotId): Cell[] {
  return slotCells()
    .filter((c) => c.id === slot)
    .map(({ column, cell }): Cell => ({
      key: `slot ${slot} × ${column}`,
      value: slotCellLabel(cell),
      from: `class ${SLOTS[slot].carry}`,
      cite: anchored(cell.anchor),
      ...(SLOT_OVERRIDES[slot]?.[column] && { override: true as const }),
    }));
}

/** Every cell a family reaches: its profile fields, its box column, and its carried slot's row. */
function familyCells(source: FamilyRow, families: readonly FamilyRow[]): Cell[] {
  const profile = profileCells(source, families);
  const slot = deriveFamilyRow(source, families).carries?.slot;
  return [...profile, ...boxCells(source), ...(slot ? slotCellsOf(slot) : [])];
}

/** A row's shared-table and word-kind traits, as the report names them. */
function traitsOf(row: ConstructionRow): string[] {
  const out: string[] = [];
  if (row.seats) out.push(`seats ${roleSpellings(row.seats).join(" ")}`);
  if (row.endings) out.push("endings");
  if (row.complementOf) out.push(`complementOf ${row.complementOf}`);
  if (row.retired) out.push("retired (RETIRED_ROOTS)");
  if (row.members) out.push(`members (${Object.keys(row.members).length})`);
  if (row.anaphor) out.push(`anaphor ${row.anaphor.kind} ${row.anaphor.side} (ANAPHORS)`);
  if (row.sharedAfter) out.push(`sharedAfter ${row.sharedAfter.series}`);
  if (row.partner?.offset !== undefined || row.partner?.except?.some((p) => p.offset !== undefined)) out.push("partner offset");
  return out;
}

const SAME_ROW = new Set(["id", "accept", "reject"]);

/**
 * The rows in view that a word-kind or shared trait writes (expand.ts `writeTraitRows`), each with its trait, the fields
 * the trait writes and its cite: one line per row.
 */
export function traitRowLines(viewIds: ReadonlySet<string>, viewFiles: readonly string[], sources: readonly GrammarFile[]): string[] {
  const out: string[] = [];
  for (const file of sources) {
    if (!viewFiles.includes(file.file) || !file.constructions) continue;
    const written = writeTraitRows(file.constructions);
    let at = 0;
    for (const source of file.constructions) {
      const n = source.members ? Object.keys(source.members).length : 1;
      const rows = written.slice(at, at + n);
      at += n;
      const traits = traitsOf(source);
      if (!traits.length) continue;
      for (const row of rows) {
        if (!viewIds.has(row.id)) continue;
        const keys = [...new Set([...Object.keys(source), ...Object.keys(row)])].filter((k) => !SAME_ROW.has(k));
        const fields = keys.filter((k) => k in row && JSON.stringify((source as Record<string, unknown>)[k]) !== JSON.stringify((row as Record<string, unknown>)[k]));
        out.push(`${row.id}  ${traits.join(", ")}  writes ${fields.join(", ") || "nothing"}  cite ${rowSite(row) ?? "(no cite)"}`);
      }
    }
    if (at !== written.length) throw new Error(`${file.file}: writeTraitRows wrote ${written.length} rows, the source rows stand for ${at}`);
  }
  return out;
}

/**
 * The engine-tables section: for each family in view, its derived cells (profile fields, box column, carried slot), each
 * with its cite and each override marked, and the hand-written fields; then the box and slot cells whose cite is a
 * teaching section in view; then the rows a word-kind or shared trait writes.
 */
export function cellLines(families: readonly string[], anchors: readonly string[], files: readonly GrammarFile[], traitRows: readonly string[]): string[] {
  const all = familyRowsOf(files).map(({ row }) => row);
  const out: string[] = [];
  for (const name of families) {
    const row = all.find((f) => f.family === name);
    if (!row) continue;
    out.push(`family.${name}  traits ${JSON.stringify(row.traits)}`);
    out.push(`  box table (boundaries.ts), column ${row.boundaryColumn}: traveler ${JSON.stringify(TRAVELERS[row.boundaryColumn])}, which no row trait sets`);
    out.push(...familyCells(row, all).map((c) => `  ${cellLine(c)}`));
    out.push(`  pair rows with ${name}: ${derivePairRows().filter((p) => p.pair.includes(name as PairRow["pair"][0])).length} (scope-profiles.ts)`);
  }
  const inView = new Set(anchors);
  const cited = [
    ...NESTED_KINDS.flatMap((kind) => (Object.keys(TRAVELERS) as (keyof typeof TRAVELERS)[]).map((column) => ({ key: `box ${kind} × ${column}`, anchor: boundaryCell(kind, column).anchor }))),
    ...slotCells().map(({ id, column, cell }) => ({ key: `slot ${id} × ${column}`, anchor: cell.anchor })),
    ...(Object.keys(SLOTS) as SlotId[]).flatMap((id) => SLOTS[id].anchors.map((anchor) => ({ key: `slot ${id} (the sections that state it)`, anchor }))),
  ].filter((c) => inView.has(c.anchor));
  const byAnchor = new Map<string, string[]>();
  for (const c of cited) byAnchor.set(c.anchor, [...(byAnchor.get(c.anchor) ?? []), c.key]);
  for (const [anchor, keys] of [...byAnchor].sort(([a], [b]) => (a < b ? -1 : 1))) out.push(`cells citing ${anchor}: ${keys.join("; ")}`);
  if (traitRows.length) out.push("rows the word-kind and shared traits write:", ...traitRows.map((l) => `  ${l}`));
  return out;
}

// ── The trait trial ──

/** `KEY=VALUE` as a trait and one of its values; throws an ImpactTraitError on anything else. */
export function parseTrait(spec: string): { key: keyof Traits; value: string } {
  const m = /^(\w+)=(\w+)$/.exec(spec);
  if (!m) throw new ImpactTraitError(`--trait ${spec}: write KEY=VALUE, KEY one of ${Object.keys(TRAIT_VALUES).join(", ")}`);
  const key = m[1] as keyof Traits;
  const values = TRAIT_VALUES[key];
  if (!values) throw new ImpactTraitError(`--trait ${spec}: ${m[1]} is no trait; the traits are ${Object.keys(TRAIT_VALUES).join(", ")}`);
  if (!values.includes(m[2]!)) throw new ImpactTraitError(`--trait ${spec}: ${key} takes ${values.join(", ")}, not ${m[2]}`);
  return { key, value: m[2]! };
}

/** The family rows with the trait set on the named families. */
function withTrait(rows: readonly FamilyRowIn[], names: ReadonlySet<string>, key: keyof Traits, value: string): FamilyRowIn[] {
  return rows.map((r) => (names.has(r.row.family) ? { file: r.file, row: { ...r.row, traits: { ...r.row.traits, [key]: value } as Traits } } : r));
}

/** Each family's cells by key, or the cite error its derivation meets. */
function cellsByFamily(rows: readonly FamilyRowIn[]): Map<string, Map<string, Cell> | Error> {
  const all = rows.map(({ row }) => row);
  return new Map(
    all.map((row): [string, Map<string, Cell> | Error] => {
      try {
        return [row.family, new Map(familyCells(row, all).map((c) => [c.key, c]))];
      } catch (e) {
        if (isCiteError(e)) return [row.family, e];
        throw e;
      }
    }),
  );
}

/** The pair table the rows derive, by pair, or the cite error its derivation meets. */
function pairTable(rows: readonly FamilyRowIn[]): Map<string, PairRow> | Error {
  try {
    return new Map(derivePairRows(rows).map((p) => [p.pair.join("|"), p]));
  } catch (e) {
    if (isCiteError(e)) return e;
    throw e;
  }
}

const pairText = (p: PairRow): string =>
  `${p.kind}: ${p.cases.map((c) => `${c.order}${c.order === "over" ? ` ${c.over}` : ""}${c.when ? ` when ${JSON.stringify(c.when)}` : ""} (${c.anchors.join(", ")})`).join("; ")}`;

/** The overrides of a family row that disagree with what its traits derive: one the rule now gives, or one whose field the row no longer derives. */
function disagreeing(row: FamilyRow): string[] {
  const out: string[] = [];
  const carried = (t: Partial<Traits>) => t.layer === "ground" && t.carry === "frame";
  if (row.carrySlot && !carried(row.traits) && !(row.members ?? []).some((m) => carried({ ...row.traits, ...m.traits })))
    out.push(`carrySlot ${row.carrySlot.slot}: the traits no longer derive a carried frame  cite ${withQuote(row.carrySlot.cite)}`);
  if (row.shortReply && shortReplyOfLayer(row.traits.layer) === row.shortReply.value)
    out.push(`shortReply ${row.shortReply.value}: layer ${row.traits.layer} now gives it  cite ${withQuote(row.shortReply.cite)}`);
  return out;
}

/**
 * `--impact NAME… --trait KEY=VALUE`: the tables derived again with the trait set on the family rows in view, as three
 * sections: each cell whose value moves (with its cite's sentence), each override that would then disagree with the
 * derivation, and each pair row that changes. Writes nothing; throws an ImpactTraitError on a bad trait or no family row.
 */
export function traitTrial(families: readonly string[], spec: string, files: readonly GrammarFile[]): { title: string; lines: string[] }[] {
  const { key, value } = parseTrait(spec);
  if (!families.length) throw new ImpactTraitError(`--trait ${spec}: no row in view states traits (name a family row, family.<name>, or its grammar file)`);
  const names = new Set(families);
  const before = familyRowsOf(files);
  const after = withTrait(before, names, key, value);
  const [was, now] = [cellsByFamily(before), cellsByFamily(after)];
  const moved: string[] = [];
  for (const [family, cells] of now) {
    const old = was.get(family)!;
    if (old instanceof Error) throw old;
    if (cells instanceof Error) {
      moved.push(`family.${family}  a cite the change needs: ${cells.message}`);
      continue;
    }
    for (const k of new Set([...old.keys(), ...cells.keys()])) {
      const [a, b] = [old.get(k), cells.get(k)];
      if (a?.value === b?.value && a?.override === b?.override) continue;
      const c = b ?? a!;
      moved.push(`family.${family}  ${k}: ${a?.value ?? "(none)"} → ${b?.value ?? "(none)"}  from ${c.from}  ${c.override ? "override, " : ""}cite ${withQuote(c.cite)}`);
    }
  }
  const overrides = after.filter(({ row }) => names.has(row.family)).flatMap(({ row }) => disagreeing(row).map((l) => `family.${row.family}  ${l}`));
  const [pairsWas, pairsNow] = [pairTable(before), pairTable(after)];
  if (pairsWas instanceof Error) throw pairsWas;
  const pairs: string[] = [];
  if (pairsNow instanceof Error) pairs.push(`the pair table cannot be derived: ${pairsNow.message}`);
  else
    for (const k of new Set([...pairsWas.keys(), ...pairsNow.keys()])) {
      const [a, b] = [pairsWas.get(k), pairsNow.get(k)];
      if (a && b && JSON.stringify(a) === JSON.stringify(b)) continue;
      pairs.push(`${k}: ${a ? pairText(a) : "(none)"} → ${b ? pairText(b) : "(none)"}`);
    }
  const on = [...names].map((n) => `family.${n}`).join(", ");
  return [
    { title: `Cells that move with ${key}=${value} on ${on}`, lines: moved },
    { title: "Overrides that would disagree with the derivation", lines: overrides },
    { title: "Pair rows that change", lines: pairs },
  ];
}
