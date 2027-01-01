/**
 * The scope stage's entries that the grammar files state (executable-grammar-tables pilot): frame-key rows from a family
 * row's `forms`, and family profiles from a family row.
 *
 * A table keeps each moved entry in its place as {@link FROM_ROWS} (or `{ fromRows: family }` in a list), so the joined
 * table keeps its keys and order; {@link fillFromRows} puts the row's entry there. A place with no row, or two rows that
 * give one key different entries, is an error at load. The row files are literals, so nothing here uses a Node API.
 */
import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { deriveFamilyRow } from "../grammar/traits.js";
import type { AnchorCite, GrammarFile } from "../grammar/types.js";
import type { FamilyRow, MemberRow } from "../grammar/solver-types.js";
import type { FamilyProfile, MemberProfile } from "./scope-profiles.js";
import type { FrameFamily, FrameKeyRow } from "./scope.js";
import { checkSlot } from "./slot-match.js";

/** A table entry whose value comes from the grammar files. */
export const FROM_ROWS = "fromRows";
/** The type of the `FROM_ROWS` marker a table entry holds in place of its value. */
export type FromRows = typeof FROM_ROWS;

/** A cite's anchor, which names its page (`page.md#id`); a bare `id` or `#id` is an error at load. */
export function rowAnchor(anchor: string, file: GrammarFile): string {
  if (anchor.indexOf("#") > 0) return anchor;
  throw new Error(`${file.file}: the cite ${anchor} names no page; write page.md#${anchor.replace(/^#/, "")}`);
}

/**
 * The table with each {@link FROM_ROWS} entry replaced by the rows' entry for its key, in the table's order. `rows` gives
 * every entry the grammar files state for a key; they must agree.
 */
export function fillFromRows<V>(table: Record<string, V | FromRows>, rows: Map<string, V[]>, what: string): Record<string, V> {
  return Object.fromEntries(
    Object.entries(table).map(([key, value]) => {
      if (value !== FROM_ROWS) return [key, value as V];
      const found = rows.get(key) ?? [];
      if (found.length === 0) throw new Error(`${what} ${key}: marked fromRows, but no grammar row states it`);
      const first = JSON.stringify(found[0]);
      if (found.some((v) => JSON.stringify(v) !== first)) throw new Error(`${what} ${key}: the grammar rows disagree (${found.map((v) => JSON.stringify(v)).join(" / ")})`);
      return [key, found[0] as V];
    }),
  );
}

/** Push `value` under `key`. */
export function collect<V>(map: Map<string, V[]>, key: string, value: V): void {
  map.set(key, [...(map.get(key) ?? []), value]);
}

/** A family row with the grammar file it sits in. */
export type FamilyRowIn = { row: FamilyRow; file: GrammarFile };

/** The family rows of the files as every loader reads them, a set row as its member rows (expand.ts); a family row names no set. */
export function familyRowsOf(files: readonly GrammarFile[]): FamilyRowIn[] {
  return expandFiles(files).flatMap((file) => (file.families ?? []).map((row) => ({ row, file })));
}

const FAMILY_ROWS: FamilyRowIn[] = familyRowsOf(GRAMMAR_FILES);

/**
 * The frame-key rows each family row's `forms` state, by key. A form's empty anchor stays empty: the one key whose page
 * has no section for it (`lexReading:unknown`).
 */
export function frameKeyRows(families: readonly FamilyRowIn[] = FAMILY_ROWS): Map<string, FrameKeyRow[]> {
  const out = new Map<string, FrameKeyRow[]>();
  for (const { row, file } of families) {
    for (const form of row.forms) collect(out, form.key, { family: row.family, reach: form.reach, anchor: form.anchor === "" ? "" : rowAnchor(form.anchor, file) });
  }
  return out;
}

/** The classification note each family row's form gives its key, by key (read with the construction rows' notes, `classNotes`). */
export function frameKeyNotes(families: readonly FamilyRowIn[] = FAMILY_ROWS): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const { row } of families) for (const form of row.forms) if (form.note !== undefined) collect(out, form.key, form.note);
  return out;
}

function memberProfile(m: MemberRow, file: GrammarFile): MemberProfile {
  if (m.word) {
    checkSlot(`${file.file} member ${m.id}`, m.word);
    if (!m.member) throw new Error(`${file.file}: the member ${m.id} is told by its word, but states no member tag for its frames`);
  }
  const anchors = (cites: AnchorCite[]): string[] => cites.map((c) => rowAnchor(c.anchor, file));
  return {
    id: m.id,
    ...(m.member && { member: m.member }),
    ...(m.keys && { keys: m.keys }),
    ...(m.word && { word: m.word }),
    ...(m.layerCite && { claimed: rowAnchor(m.layerCite.anchor, file) }),
    ...(m.remarkUnder && { remarkUnder: m.remarkUnder.act }),
    ...(m.carriedUnder && { carriedUnder: m.carriedUnder.act }),
    ...(m.escapes && { escapes: m.escapes }),
    ...(m.insideCarried && { insideCarried: m.insideCarried.kinds }),
    ...(m.claims === false && { claims: false as const }),
    ...(m.cases && { cases: m.cases.map((c) => ({ with: c.with, ...(c.member && { member: c.member }), order: c.order, anchors: anchors(c.cites) })) }),
    anchor: rowAnchor(m.anchor, file),
  };
}

/**
 * A family row as the scope stage's profile (scope-profiles.ts): the fields the pair rows are derived from, with those
 * its traits derive (traits.ts `deriveFamilyRow`, which reads `families` for the remark families a member's case is against).
 */
export function familyProfile(source: FamilyRow, file: GrammarFile, families: readonly FamilyRow[] = FAMILY_ROWS.map(({ row }) => row)): FamilyProfile {
  const row = deriveFamilyRow(source, families);
  const at = (cite: AnchorCite): string => rowAnchor(cite.anchor, file);
  return {
    family: row.family,
    seat: row.seat,
    order: row.order,
    ...(row.orderCite && { orderAnchor: at(row.orderCite) }),
    ...(row.remark && { remark: at(row.remark) }),
    ...(row.escapes?.holder && { escapes: { holder: at(row.escapes.holder) } }),
    ...(row.underForce && { underForce: at(row.underForce) }),
    ...(row.holderSeam && { holderSeam: at(row.holderSeam) }),
    ...(row.seamHost && { seamHost: true as const }),
    ...(row.operand && { operand: { families: row.operand.families, anchor: at(row.operand.cite) } }),
    ...(row.textCites && {
      text: row.textCites.map((t) => ({ anchors: t.cites.map(at), ...(t.with && { with: t.with }), ...(t.except && { except: t.except }) })),
    }),
    ...(row.members && { members: row.members.map((m) => memberProfile(m, file)) }),
    ...(row.self && { self: row.self === true ? (true as const) : { commutes: at(row.self.commutes) } }),
  };
}

/** A place in the profile list whose profile comes from the family's row. */
export type ProfileFromRows = { fromRows: FrameFamily };

/**
 * The profile list with each `{ fromRows }` place filled from its family row, in the list's order: the grammar files'
 * rows, or `families` (the impact report's rows with a trait set, grammar-rows-impact-cells.ts).
 */
export function fillProfiles(list: readonly (FamilyProfile | ProfileFromRows)[], families: readonly FamilyRowIn[] = FAMILY_ROWS): FamilyProfile[] {
  const rows = families.map(({ row }) => row);
  return list.map((entry) => {
    if (!("fromRows" in entry)) return entry;
    const found = families.filter(({ row }) => row.family === entry.fromRows);
    if (found.length !== 1) throw new Error(`profile ${entry.fromRows}: marked fromRows, but ${found.length} grammar family rows state it`);
    return familyProfile(found[0]!.row, found[0]!.file, rows);
  });
}
