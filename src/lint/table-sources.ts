/**
 * Table sources: the checked tier of the tables on a stage page (docs/meta/grammar-docs.md#read-by-blocks). A
 * `<!-- table-source: SOURCE[+SOURCE…] [column=HEADER|N] [complete] -->` marker on the line before a table (a
 * cheat-sheet marker may sit between) names the data that owns the table's inventory. The check fails a form in the
 * table's column that no source holds, and, on a complete table, a member of a source that the column lacks.
 *
 * A source is a set `npm run grammar-sets` names (`closed.polar`, `overlay.evidential`, `parser.JOIN_SERIES`), or
 * `closed@PAGE#ID` / `overlay@PAGE#ID`: the rows of data/closed-words.csv or data/lexicon-overlays.csv whose anchor is
 * `PAGE#ID`. An overlay member also matches with its PoS letter in front (`thugem` for `ugem`), as pages write it, and
 * a `g` member also as a left-bound adjective (`glegol` for `egol`). A phrase or template in the column checks its first
 * word (`thahum` of `thahum blarl`, `al` of `al …`).
 *
 * Every other table is unmarked, and each page's count of unmarked tables is held to a record that may shrink but
 * never grow (`src/lint/table-sources-record.json`, written by `npm run lint:table-sources -- --record`).
 */

import { classifyAgebenSpan } from "./ageben-docs.js";
import { cells, spans, tables, type Table } from "./cheat-sheet-tables.js";
import { tableSourceMarker } from "../page-contracts.js";

/** A marker's parsed body. */
export type TableSourceMarker = {
  /** The source names, in the order written. */
  sources: string[];
  /** The column whose forms are checked: a header (matched without markup, any case) or a 1-based number. */
  column: string | number | undefined;
  /** Whether the column must hold every member of its sources. */
  complete: boolean;
};

/** Parses a marker's body (`closed.polar column=Ageben complete`); throws on a word it does not know. */
export function parseTableSourceMarker(body: string): TableSourceMarker {
  const words = body.trim().split(/\s+/).filter(Boolean);
  const head = words.shift();
  if (!head) throw new Error("the marker names no source");
  const sources = head.split("+");
  if (sources.some((s) => !s)) throw new Error(`\`${head}\` has an empty source`);
  let column: string | number | undefined;
  let complete = false;
  for (const word of words) {
    if (word === "complete") {
      if (complete) throw new Error("`complete` is written twice");
      complete = true;
    } else if (word.startsWith("column=")) {
      if (column !== undefined) throw new Error("`column=` is written twice");
      const value = word.slice("column=".length);
      if (!value) throw new Error("`column=` names no column");
      column = /^\d+$/.test(value) ? Number(value) : value;
      if (column === 0) throw new Error("columns count from 1");
    } else throw new Error(`unknown word \`${word}\` (known: column=HEADER|N, complete)`);
  }
  return { sources, column, complete };
}

/** One row of the data a source may be built from. */
export type SourceRow = { kind: "closed" | "overlay"; form: string; anchor: string; pos?: string };

/** The members of each source a marker may name, each with the forms that match it. */
export type SourceIndex = {
  /** The members of a source, each with its matching forms; undefined when no source has the name. */
  members(name: string): Map<string, string[]> | undefined;
};

/** The prefixes a PoS letter is written with in front of an overlay member: `g` also as the left-bound `gl`. */
const posSpellings = (pos: string): string[] => (pos === "g" ? ["g", "gl"] : [pos]);

/**
 * Builds the source index from the grammar sets (name to members) and the rows of the two data files. An overlay
 * member matches as written and with each PoS letter its rows carry; a `g` member also with the left-bound `gl`.
 */
export function sourceIndex(sets: Readonly<Record<string, { members: readonly string[] }>>, rows: readonly SourceRow[]): SourceIndex {
  const posOf = new Map<string, Set<string>>();
  for (const row of rows) {
    if (row.kind !== "overlay" || !row.pos) continue;
    const prefixes = posOf.get(row.form) ?? new Set();
    for (const prefix of posSpellings(row.pos)) prefixes.add(prefix);
    posOf.set(row.form, prefixes);
  }
  const withForms = (kind: string, members: Iterable<string>): Map<string, string[]> =>
    new Map([...members].map((m) => [m, kind === "overlay" ? [m, ...[...(posOf.get(m) ?? [])].map((p) => p + m)] : [m]]));
  return {
    members(name) {
      const at = /^(closed|overlay)@(.+#.+)$/.exec(name);
      if (at) {
        const members = rows.filter((r) => r.kind === at[1] && r.anchor === at[2]).map((r) => r.form);
        return members.length ? withForms(at[1]!, members) : undefined;
      }
      const set = sets[name];
      return set ? withForms(name.split(".")[0]!, set.members) : undefined;
    },
  };
}

/** Every source name the index can resolve: the set names, then each anchor that rows of a data file carry. */
export function sourceNames(sets: Readonly<Record<string, unknown>>, rows: readonly SourceRow[]): string[] {
  return [...Object.keys(sets), ...new Set(rows.map((r) => `${r.kind}@${r.anchor}`))];
}

/** A pipe table of a stage page, with its line and its marker, if any. */
export type PageTable = Table & {
  /** 1-based line of the header. */
  line: number;
  /** The marker before the table: its 1-based line, its body and the parse (or the parse error). */
  marker?: { line: number; body: string; parsed: TableSourceMarker | Error };
};

const OTHER_MARKER_RE = /^<!--\s*cheat-sheet:\s*\S+\s*-->\s*$/;

/** The page's tables, each with its marker; and the markers that sit before no table, by 1-based line. */
export function pageTables(markdown: string): { tables: PageTable[]; strayMarkers: number[] } {
  const lines = markdown.split("\n");
  const lineAt = (offset: number) => markdown.slice(0, offset).split("\n").length;
  const out: PageTable[] = tables(markdown).map((t) => ({ ...t, line: lineAt(t.index) }));
  const byLine = new Map(out.map((t) => [t.line, t]));
  const strayMarkers: number[] = [];
  const pattern = new RegExp(tableSourceMarker.pattern!.source, "g");
  for (const m of markdown.matchAll(pattern)) {
    const line = lineAt(m.index);
    let next = line + 1;
    while (next <= lines.length && OTHER_MARKER_RE.test(lines[next - 1]!)) next++;
    const table = byLine.get(next);
    if (!table || table.marker) {
      strayMarkers.push(line);
      continue;
    }
    let parsed: TableSourceMarker | Error;
    try {
      parsed = parseTableSourceMarker(m[1]!);
    } catch (e) { // fallback: user input that is reported: a bad marker becomes the table's finding
      parsed = e instanceof Error ? e : new Error(String(e));
    }
    table.marker = { line, body: m[1]!.trim(), parsed };
  }
  return { tables: out, strayMarkers };
}

const plain = (cell: string) => cell.replace(/[*_`]/g, "").trim().toLowerCase();

/** The 0-based index of the marker's column in the table's header, or an error message. */
export function columnIndex(table: Table, column: string | number | undefined): number | string {
  const header = cells(table.header);
  if (column === undefined) return 0;
  if (typeof column === "number") return column <= header.length ? column - 1 : `the table has no column ${column}`;
  const index = header.findIndex((cell) => plain(cell) === plain(column));
  return index >= 0 ? index : `the table has no column headed \`${column}\``;
}

/** The form a code span names: a word itself, a phrase's or template's first word; none for English or a sentence. */
function spanForm(span: string): string | undefined {
  const kind = classifyAgebenSpan(span);
  if (kind === "word") return span.trim();
  if (kind !== "phrase" && kind !== "template") return undefined;
  const first = span.trim().split(/\s+/)[0]!;
  return classifyAgebenSpan(first) === "word" ? first : undefined;
}

/** The Ageben forms in one column of a table: each code span's word, or a phrase's or template's first word. */
export function columnForms(table: Table, index: number): string[] {
  return table.rows.flatMap((row) => spans(cells(row.text)[index] ?? "").flatMap((s) => spanForm(s) ?? []));
}

/** One table's checked state: its per-table findings, and what a complete check needs (its forms and source members). */
type Checked = { findings: string[]; forms: string[]; members: Map<string, Map<string, string[]>> };

function checkForms(table: PageTable, index: SourceIndex): Checked {
  const marker = table.marker;
  const none: Checked = { findings: [], forms: [], members: new Map() };
  if (!marker) return none;
  if (marker.parsed instanceof Error) return { ...none, findings: [`bad table-source marker: ${marker.parsed.message}`] };
  const { sources, column } = marker.parsed;
  const findings: string[] = [];
  const members = new Map<string, Map<string, string[]>>();
  for (const name of sources) {
    const found = index.members(name);
    if (found) members.set(name, found);
    else findings.push(`unknown table source \`${name}\``);
  }
  if (findings.length) return { ...none, findings };
  const col = columnIndex(table, column);
  if (typeof col === "string") return { ...none, findings: [col] };
  const forms = columnForms(table, col);
  const accepted = new Set([...members.values()].flatMap((m) => [...m.values()].flat()));
  for (const form of new Set(forms)) {
    if (!accepted.has(form)) findings.push(`\`${form}\` is in no source of the table (${sources.join(", ")})`);
  }
  return { findings, forms, members };
}

/** The members of the sources that none of the forms match, as `member` of `source` pairs. */
function lacking(members: Map<string, Map<string, string[]>>, forms: Set<string>): string[] {
  const out: string[] = [];
  for (const [name, map] of members) {
    for (const [member, matches] of map) if (!matches.some((f) => forms.has(f))) out.push(`\`${member}\` of ${name}`);
  }
  return out;
}

/** The findings of one marked table: forms no source holds, and on a complete table the members the column lacks. */
export function checkTable(table: PageTable, index: SourceIndex): string[] {
  return checkPage([table], index).get(table)!;
}

/**
 * The findings of every marked table of one page, by table. Per-table form checks stay per table. A complete table's
 * members are checked against the forms of every complete table of the page with the same sources (sorted, joined);
 * the lacks are written once per group, on the group's first table, naming the group's marker lines.
 */
export function checkPage(pageTables: PageTable[], index: SourceIndex): Map<PageTable, string[]> {
  const out = new Map<PageTable, string[]>();
  const groups = new Map<string, { table: PageTable; checked: Checked }[]>();
  for (const table of pageTables) {
    const checked = checkForms(table, index);
    out.set(table, [...checked.findings]);
    const parsed = table.marker?.parsed;
    if (!parsed || parsed instanceof Error || !parsed.complete) continue;
    if (checked.findings.some((f) => f.startsWith("unknown table source") || f.startsWith("the table has no column"))) continue;
    const key = [...parsed.sources].sort().join("+");
    groups.set(key, [...(groups.get(key) ?? []), { table, checked }]);
  }
  for (const group of groups.values()) {
    const first = group[0]!;
    const held = new Set(group.flatMap((g) => g.checked.forms));
    const lacks = lacking(first.checked.members, held);
    if (!lacks.length) continue;
    const lead =
      group.length === 1
        ? "complete table lacks"
        : `complete tables at lines ${group.map((g) => g.table.marker!.line).join(", ")} lack`;
    out.get(first.table)!.push(...lacks.map((l) => `${lead} ${l}`));
  }
  return out;
}

/** Each page whose count of unmarked tables is above its record (no record counts as 0), as a finding. */
export function checkRecord(counts: Readonly<Record<string, number>>, record: Readonly<Record<string, number>>): string[] {
  return Object.entries(counts)
    .filter(([page, count]) => count > (record[page] ?? 0))
    .map(
      ([page, count]) =>
        `${page}: ${count} unmarked table(s), record ${record[page] ?? 0}. Fix: mark the new table with its source, or, ` +
        "when it teaches and lists no inventory, raise the record with npm run lint:table-sources -- --record",
    );
}

/** The record for these counts: each page with an unmarked table, sorted by page. */
export function recordOf(counts: Readonly<Record<string, number>>): Record<string, number> {
  return Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

/** A source whose members match forms of one column of an unmarked table. */
export type Candidate = { source: string; column: number; hits: number; forms: number; members: number };

/** The sources that match at least two forms of a column other than a Cue column, best first (most hits, then fewest members), at most `limit`. */
export function candidates(table: Table, index: SourceIndex, names: readonly string[], limit = 3): Candidate[] {
  const out: Candidate[] = [];
  const header = cells(table.header);
  for (let column = 0; column < header.length; column++) {
    // Cue letters are memory aids, not forms.
    if (plain(header[column]!) === "cue") continue;
    const forms = new Set(columnForms(table, column));
    if (forms.size < 2) continue;
    for (const source of names) {
      const map = index.members(source);
      if (!map) continue;
      const accepted = new Set([...map.values()].flat());
      const hits = [...forms].filter((f) => accepted.has(f)).length;
      if (hits >= 2) out.push({ source, column: column + 1, hits, forms: forms.size, members: map.size });
    }
  }
  return out.sort((a, b) => b.hits - a.hits || a.members - b.members).slice(0, limit);
}
