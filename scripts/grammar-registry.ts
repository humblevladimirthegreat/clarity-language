/**
 * The move of the construction registry from `src/parse/constructions.ts` into the grammar rows, and the check that
 * the row registry (`src/grammar/registry.ts`) gives what the file gives. It lives until the file is deleted.
 *
 *   npx --no-install tsx scripts/grammar-registry.ts --check          compare the row registry with the file's
 *   npx --no-install tsx scripts/grammar-registry.ts --move [--write] print (write) the fields the rows gain
 *
 * `--check` compares `CONSTRUCTIONS`, the `overlay.*` entries of `constructionRegistry` over the default overlays and
 * `REJECTIONS`, and exits 1 unless every entry is carried and equal. `--move` writes each entry as text under its
 * row's `id` line, in F1's form (`docs/plans/run-state/grammar-tables-close/F1.md`): `summary`, `reader` and
 * `taughtAt` after `shape` on the row whose id is the construction id, else in `memberEntries` on the set row whose
 * member row has it; an overlay's reader on its row; `message` and `messageAt` after the status fields on the
 * rejection's owner row (the row whose id is the rejection id, else the first in `GRAMMAR_FILES` order whose first cite
 * is the entry's anchor, else the first that carries it). A field the row already holds is left as it is; a row it
 * cannot place is listed.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { citesOf, rowSite } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import {
  carriedRejection,
  constructionRegistry as rowConstructionRegistry,
  CONSTRUCTIONS as ROW_CONSTRUCTIONS,
  memberRowIds,
  OVERLAY_PREFIX,
  REJECTIONS as ROW_REJECTIONS,
  type ConstructionEntry,
} from "../src/grammar/registry.js";
import type { ConstructionRow, GrammarFile, RegistryEntry, WordRule } from "../src/grammar/types.js";
import { constructionRegistry, CONSTRUCTIONS, REJECTIONS } from "../src/parse/constructions.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { clip } from "./lib/build-output.ts";

/** The arrays of a grammar file whose rows the move writes to. */
export type Section = "wordRules" | "constructions";

/** One row's new fields: `head` after `shape` (else under `id`), `tail` after the status fields. */
export type RowEdit = {
  section: Section;
  id: string;
  /** Which row with this id in the section, counted from 0 in the order the file writes them. */
  occurrence: number;
  head: [string, unknown][];
  tail: [string, unknown][];
};

/** What the file's registry holds, as the move reads it. */
export type LegacyRegistry = {
  constructions: ReadonlyMap<string, ConstructionEntry>;
  /** `overlay.*` id → reader, for each overlay entry with one. */
  overlayReaders: ReadonlyMap<string, string>;
  rejections: Readonly<Record<string, ConstructionEntry>>;
};

type Located = { file: string; section: Section; row: WordRule | ConstructionRow; occurrence: number };

/** Every row as written, in `GRAMMAR_FILES` order (word rules before construction rows in a file), with its occurrence. */
function locatedRows(files: readonly GrammarFile[]): Located[] {
  const out: Located[] = [];
  for (const file of files) {
    for (const section of ["wordRules", "constructions"] as const) {
      const seen = new Map<string, number>();
      for (const row of (file[section] ?? []) as (WordRule | ConstructionRow)[]) {
        const occurrence = seen.get(row.id) ?? 0;
        seen.set(row.id, occurrence + 1);
        out.push({ file: file.file, section, row, occurrence });
      }
    }
  }
  return out;
}

const firstCite = (row: WordRule | ConstructionRow): string | undefined => citesOf(row.cite)[0]?.anchor;

/** A registry entry as a row writes it: `taughtAt` only where the anchor is not where the row sits. */
function rowEntry(entry: ConstructionEntry, site: string | undefined): RegistryEntry {
  return { summary: entry.summary, ...(entry.anchor !== site ? { taughtAt: entry.anchor } : {}), ...(entry.reader ? { reader: entry.reader } : {}) };
}

/** The edits that carry the file's registry into the rows, and what it cannot place. */
export function planMove(files: readonly GrammarFile[], legacy: LegacyRegistry): { edits: Map<string, RowEdit[]>; unplaced: string[] } {
  const rows = locatedRows(files);
  const constructionRows = rows.filter((r) => r.section === "constructions") as (Located & { row: ConstructionRow })[];
  const edits = new Map<Located, RowEdit>();
  const unplaced: string[] = [];
  const edit = (at: Located): RowEdit => {
    let e = edits.get(at);
    if (!e) edits.set(at, (e = { section: at.section, id: at.row.id, occurrence: at.occurrence, head: [], tail: [] }));
    return e;
  };
  const members = new Map<string, { at: Located & { row: ConstructionRow }; member: string }>();
  for (const at of constructionRows) {
    for (const [member, id] of memberRowIds(at.file, at.row)) if (!members.has(id)) members.set(id, { at, member });
  }
  const memberEntries = new Map<Located, Record<string, RegistryEntry>>();

  for (const [id, entry] of legacy.constructions) {
    const plain = constructionRows.find((r) => r.row.id === id);
    if (plain) {
      const row = plain.row;
      const head: [string, unknown][] = [];
      if (row.summary === undefined) head.push(["summary", entry.summary]);
      if (entry.reader !== undefined && row.reader === undefined) head.push(["reader", entry.reader]);
      if (entry.anchor !== rowSite(row) && row.taughtAt === undefined) head.push(["taughtAt", entry.anchor]);
      if (head.length) edit(plain).head.push(...head);
      continue;
    }
    const set = members.get(id);
    if (!set) {
      unplaced.push(`${id}: no row and no set row has it as a member`);
      continue;
    }
    if (set.at.row.memberEntries?.[set.member]) continue;
    if (set.at.row.memberEntries) {
      unplaced.push(`${id}: set row ${set.at.row.id} (${set.at.file}) already writes memberEntries`);
      continue;
    }
    const written = memberEntries.get(set.at) ?? {};
    written[set.member] = rowEntry(entry, rowSite(set.at.row));
    memberEntries.set(set.at, written);
  }
  for (const [at, written] of memberEntries) edit(at).head.push(["memberEntries", written]);

  for (const [id, reader] of legacy.overlayReaders) {
    const plain = constructionRows.find((r) => r.row.id === id);
    if (!plain) unplaced.push(`${id}: no row writes this overlay id (its reader)`);
    else if (plain.row.reader === undefined) edit(plain).head.push(["reader", reader]);
  }

  for (const [id, entry] of Object.entries(legacy.rejections)) {
    const carriers = rows.filter((r) => carriedRejection(r.row) === id);
    const owner = carriers.find((r) => r.row.id === id) ?? carriers.find((r) => firstCite(r.row) === entry.anchor) ?? carriers[0];
    if (!owner) {
      unplaced.push(`${id}: no row carries this rejection id`);
      continue;
    }
    const tail: [string, unknown][] = [];
    if (owner.row.message === undefined) tail.push(["message", entry.summary]);
    if (entry.anchor !== rowSite(owner.row) && owner.row.messageAt === undefined) tail.push(["messageAt", entry.anchor]);
    if (tail.length) edit(owner).tail.push(...tail);
  }

  const byFile = new Map<string, RowEdit[]>();
  for (const [at, e] of edits) byFile.set(at.file, [...(byFile.get(at.file) ?? []), e]);
  return { edits: byFile, unplaced };
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** A value as a one-line TypeScript literal: strings as JSON, objects with bare keys where they are identifiers. */
export function literal(value: unknown): string {
  if (typeof value === "string") return JSON.stringify(value);
  if (value && typeof value === "object") {
    const parts = Object.entries(value as Record<string, unknown>).map(([k, v]) => `${IDENT.test(k) ? k : JSON.stringify(k)}: ${literal(v)}`);
    return `{ ${parts.join(", ")} }`;
  }
  return JSON.stringify(value);
}

const STATUS_FIELDS = new Set(["status", "note", "decision", "noSpelling", "noWord", "advice"]);
const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The file's text with each edit's fields written into its row, and the edits it could not place (no `id` line of its
 * own, standing alone in the row's section). A field goes on its own line at the row's indent.
 */
export function insertFields(source: string, edits: readonly RowEdit[]): { text: string; unplaced: string[] } {
  const lines = source.split("\n");
  const sections: { name: string; start: number }[] = [];
  lines.forEach((line, i) => {
    const m = /^ {2}(\w+): \[/.exec(line);
    if (m) sections.push({ name: m[1]!, start: i });
  });
  const sectionAt = (i: number): string | undefined => sections.filter((s) => s.start < i).at(-1)?.name;
  const inserts: { at: number; lines: string[] }[] = [];
  const unplaced: string[] = [];
  for (const e of edits) {
    const idLine = new RegExp(`^(\\s*)id: ${escapeRegExp(JSON.stringify(e.id))},\\s*$`);
    const hits = lines.flatMap((line, i) => (idLine.test(line) && sectionAt(i) === e.section ? [i] : []));
    const at = hits[e.occurrence];
    if (at === undefined) {
      unplaced.push(`${e.section} ${e.id}: no line of its own for its id`);
      continue;
    }
    const indent = idLine.exec(lines[at]!)![1]!;
    // The row's own lines at its indent: each field's first line, a comment, and the row's end (a shallower line).
    const fields: { key: string; line: number }[] = [];
    let end = lines.length;
    for (let i = at + 1; i < lines.length; i++) {
      const line = lines[i]!;
      if (line.trim() === "") continue;
      const lead = /^\s*/.exec(line)![0].length;
      if (lead < indent.length) {
        end = i;
        break;
      }
      if (lead !== indent.length) continue;
      const key = /^\s*"?([A-Za-z_$][\w$]*)"?\??:/.exec(line)?.[1];
      if (key) fields.push({ key, line: i });
      else if (line.trimStart().startsWith("//")) fields.push({ key: "//", line: i });
    }
    // The line after a field's last line: the next field or comment of the row, else the row's end.
    const after = (line: number): number => fields.find((f) => f.line > line)?.line ?? end;
    const shape = fields.find((f) => f.key === "shape");
    const headAt = shape ? after(shape.line) : at + 1;
    const status = fields.filter((f) => STATUS_FIELDS.has(f.key)).at(-1);
    const tailAt = status ? after(status.line) : headAt;
    const text = (pairs: [string, unknown][]): string[] => pairs.map(([key, value]) => `${indent}${key}: ${literal(value)},`);
    if (e.head.length) inserts.push({ at: headAt, lines: text(e.head) });
    if (e.tail.length) inserts.push({ at: tailAt, lines: text(e.tail) });
  }
  // From the bottom up, so each index still points where it did; at one index, in the order given.
  inserts.sort((a, b) => b.at - a.at);
  for (const { at, lines: added } of inserts) lines.splice(at, 0, ...added);
  return { text: lines.join("\n"), unplaced };
}

/** The file's registry, as the move and the check read it. */
function legacyRegistry(): LegacyRegistry {
  const overlayReaders = new Map<string, string>();
  for (const [id, entry] of constructionRegistry(loadDefaultTables().overlays.values())) {
    if (id.startsWith(OVERLAY_PREFIX) && entry.reader !== undefined) overlayReaders.set(id, entry.reader);
  }
  return { constructions: CONSTRUCTIONS, overlayReaders, rejections: REJECTIONS };
}

/** How each registry entry the file gives compares with the rows': counts, and one line per difference. */
export function compareRegistries(
  file: { constructions: ReadonlyMap<string, ConstructionEntry>; rejections: Readonly<Record<string, ConstructionEntry>> },
  rows: { constructions: ReadonlyMap<string, ConstructionEntry>; rejections: Readonly<Record<string, ConstructionEntry>> },
): { total: number; carried: number; differences: string[] } {
  const differences: string[] = [];
  let total = 0;
  let carried = 0;
  const compare = (kind: string, want: ReadonlyMap<string, ConstructionEntry>, got: ReadonlyMap<string, ConstructionEntry>): void => {
    for (const [id, entry] of want) {
      total++;
      const row = got.get(id);
      if (!row) {
        differences.push(`${kind} ${id}: no row carries it`);
        continue;
      }
      carried++;
      for (const field of ["anchor", "summary", "reader"] as const) {
        if (entry[field] !== row[field]) differences.push(`${kind} ${id} ${field}: file ${JSON.stringify(entry[field])}, rows ${JSON.stringify(row[field])}`);
      }
    }
    for (const id of got.keys()) if (!want.has(id)) differences.push(`${kind} ${id}: the rows carry it, the file does not`);
  };
  compare("construction", file.constructions, rows.constructions);
  compare("rejection", new Map(Object.entries(file.rejections)), new Map(Object.entries(rows.rejections)));
  return { total, carried, differences };
}

function check(): number {
  const overlays = [...loadDefaultTables().overlays.values()];
  const result = compareRegistries(
    { constructions: constructionRegistry(overlays), rejections: REJECTIONS },
    { constructions: rowConstructionRegistry(overlays), rejections: ROW_REJECTIONS },
  );
  for (const line of result.differences) console.log(clip(line));
  console.log(
    `rows carry ${result.carried} of ${result.total} entries (${ROW_CONSTRUCTIONS.size} construction ids, ${Object.keys(ROW_REJECTIONS).length} rejection ids); ${result.differences.length} differ`,
  );
  return result.carried === result.total && result.differences.length === 0 ? 0 : 1;
}

function move(write: boolean): number {
  const { edits, unplaced } = planMove(GRAMMAR_FILES, legacyRegistry());
  let fields = 0;
  for (const [file, rowEdits] of edits) {
    const path = join(REPO_ROOT, file);
    const { text, unplaced: missed } = insertFields(readFileSync(path, "utf8"), rowEdits);
    unplaced.push(...missed.map((m) => `${file}: ${m}`));
    for (const e of rowEdits) {
      for (const [key, value] of [...e.head, ...e.tail]) console.log(clip(`${file} ${e.id}: ${key}: ${literal(value)}`));
      fields += e.head.length + e.tail.length;
    }
    if (write) writeFileSync(path, text);
  }
  for (const line of unplaced) console.log(clip(`not placed: ${line}`));
  console.log(`${fields} fields on ${[...edits.values()].flat().length} rows in ${edits.size} files${write ? " written" : ""}; ${unplaced.length} not placed`);
  return 0;
}

export function main(argv: readonly string[]): number {
  if (argv.includes("--check")) return check();
  if (argv.includes("--move")) return move(argv.includes("--write"));
  console.error("usage: grammar-registry.ts --check | --move [--write]");
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
