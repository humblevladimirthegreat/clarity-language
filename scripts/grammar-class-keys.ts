/**
 * The move of the classification keys onto the grammar rows (grammar-tables-close-tables, K1): a script that lives until
 * P3 deletes it, with the classification table and the Construction ids table of docs/meta/interpreter.md.
 *
 * Run:
 *   npx --no-install tsx scripts/grammar-class-keys.ts --check
 *       compares what the rows give (`rowIdKeys`, `rowClasses`, `frameKeyRows`, `classNotes`) with what stands today:
 *       `constructionKey` for each id of `constructionRegistry()`, the classification table's class, anchor and note,
 *       and the Construction ids table; prints how many agree and each line that differs; exits 1 on any difference
 *   npx --no-install tsx scripts/grammar-class-keys.ts --move [--write]
 *       the text each row gains (`idKey`, `reads.classAnchor`, `reads.classNote`, a frame form's `note`), and the rows it
 *       cannot place; with `--write` it writes them into the row files
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { citesOf, expandRows } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { constructionRegistry } from "../src/grammar/registry.js";
import type { ConstructionRow, GrammarFile } from "../src/grammar/types.js";
import { constructionKey } from "../src/interpret/classes.js";
import { classNotes, MEMBER_JOBS, rowClasses, rowIdKeys } from "../src/interpret/read-rows.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { frameKeyRows, rowAnchor } from "../src/parse/scope-rows.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { clip } from "./lib/build-output.ts";

/** A row of the classification table: its key, class, first anchor (empty for an empty cell) and note. */
export type TableRow = { key: string; cls: string; anchor: string; note: string };

/** The text between a heading and the next H2 (or the end of the page). */
function section(page: string, heading: string): string {
  const start = page.indexOf(`\n${heading}\n`);
  if (start < 0) throw new Error(`interpreter.md: no ${heading}`);
  const end = page.indexOf("\n## ", start + heading.length + 1);
  return page.slice(start, end < 0 ? undefined : end);
}

/** The classification table, with an empty anchor cell kept (`lexReading:unknown`), as classes.test.ts reads it. */
export function parseClassTable(page: string): TableRow[] {
  const out: TableRow[] = [];
  for (const m of section(page, "## Classification table").matchAll(/^\| (\w+) \| `([^`]+)` \| ([^|]+?) \|([^|]*?)\|(.*)\|$/gm)) {
    out.push({ key: `${m[1]}:${m[2]}`, cls: m[3]!.trim(), anchor: m[4]!.trim().match(/^`([^`]+)`/)?.[1] ?? "", note: m[5]!.trim() });
  }
  return out;
}

/** The Construction ids table: each key's ids in the order listed. */
export function parseIdTable(page: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const m of section(page, "## Construction ids").matchAll(/^\| `([^`]+)` \| (.*) \|$/gm)) {
    out.set(m[1]!, [...m[2]!.matchAll(/`([^`]+)`/g)].map((id) => id[1]!));
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// Text edits on a row file

/** A row file's text cannot take the edit; the reason says why. */
export class NotPlaced extends Error {}

/** The index past a string, comment or other single character at `i` (literal files: no regex literals, no `${`). */
function skip(text: string, i: number): number {
  const c = text[i];
  if (c === '"' || c === "'" || c === "`") {
    let j = i + 1;
    while (j < text.length && text[j] !== c) j += text[j] === "\\" ? 2 : 1;
    return j + 1;
  }
  if (c === "/" && text[i + 1] === "/") {
    const end = text.indexOf("\n", i);
    return end < 0 ? text.length : end;
  }
  if (c === "/" && text[i + 1] === "*") return text.indexOf("*/", i + 2) + 2;
  return i + 1;
}

/** The index of the bracket that closes the one at `open`. */
function closeOf(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; ) {
    const c = text[i];
    if (c === "{" || c === "[" || c === "(") depth++;
    else if (c === "}" || c === "]" || c === ")") {
      depth--;
      if (depth === 0) return i;
    }
    i = skip(text, i);
  }
  throw new NotPlaced(`no close for the bracket at ${open}`);
}

/** The `{` of the innermost object that holds `at`. */
function enclosingObject(text: string, at: number): number {
  const stack: number[] = [];
  for (let i = 0; i < at; ) {
    const c = text[i];
    if (c === "{" || c === "[" || c === "(") stack.push(i);
    else if (c === "}" || c === "]" || c === ")") stack.pop();
    i = skip(text, i);
  }
  const open = stack.at(-1);
  if (open === undefined || text[open] !== "{") throw new NotPlaced(`no object holds the text at ${at}`);
  return open;
}

/** The index of the value of property `name` at the top level of the object between `open` and `close`, if any. */
function propValue(text: string, open: number, close: number, name: string): number | undefined {
  let depth = 0;
  for (let i = open; i < close; ) {
    const c = text[i];
    if (c === "{" || c === "[" || c === "(") depth++;
    else if (c === "}" || c === "]" || c === ")") depth--;
    else if (depth === 1 && text.startsWith(`${name}:`, i) && /[\s{,]/.test(text[i - 1]!)) {
      let v = i + name.length + 1;
      while (text[v] === " ") v++;
      return v;
    }
    i = skip(text, i);
  }
  return undefined;
}

/** The top-level entries of the object between `open` and `close`, each trimmed, without its comma. */
function entries(text: string, open: number, close: number): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = open + 1;
  for (let i = open + 1; i < close; ) {
    const c = text[i];
    if (c === "{" || c === "[" || c === "(") depth++;
    else if (c === "}" || c === "]" || c === ")") depth--;
    else if (c === "," && depth === 0) {
      out.push(text.slice(start, i).trim());
      start = i + 1;
    }
    i = skip(text, i);
  }
  const last = text.slice(start, close).trim();
  if (last) out.push(last);
  return out;
}

const lineStart = (text: string, i: number): number => text.lastIndexOf("\n", i - 1) + 1;
const indentAt = (text: string, i: number): string => text.slice(lineStart(text, i)).match(/^[ \t]*/)![0];

/** A one-line object is kept on one line while it fits; past this it takes one entry per line. */
export const WIDTH = 160;

/**
 * `field: value` added as the object's last entry: on its own line in an object written over several lines; inline in
 * a one-line object while the line fits `width` (or always, with `width` Infinity), else the object written out one
 * entry per line.
 */
function addEntry(text: string, open: number, field: string, value: string, width: number): string {
  const close = closeOf(text, open);
  const entry = `${field}: ${JSON.stringify(value)}`;
  const indent = indentAt(text, open);
  if (text.slice(open, close).includes("\n")) {
    const closeLine = lineStart(text, close);
    if (text.slice(closeLine, close).trim() !== "") throw new NotPlaced(`the object at ${open} closes after an entry on its line`);
    const before = text.slice(0, closeLine).trimEnd();
    const comma = before.endsWith(",") || before.endsWith("{") ? "" : ",";
    return `${before}${comma}\n${indent}  ${entry},\n${text.slice(closeLine)}`;
  }
  const all = [...entries(text, open, close), entry];
  const inline = `{ ${all.join(", ")} }`;
  const lineEnd = text.indexOf("\n", close);
  const rest = text.slice(close + 1, lineEnd < 0 ? undefined : lineEnd);
  if (open - lineStart(text, open) + inline.length + rest.length <= width) return text.slice(0, open) + inline + text.slice(close + 1);
  return `${text.slice(0, open)}{\n${all.map((e) => `${indent}  ${e},\n`).join("")}${indent}}${text.slice(close + 1)}`;
}

/** The offset of a row's `id: "<id>",` line, which must stand alone, once. */
function idLine(text: string, id: string): RegExpExecArray {
  const re = new RegExp(`^([ \\t]*)id: ${JSON.stringify(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")},[ \\t]*$`, "gm");
  const found = [...text.matchAll(re)];
  if (found.length === 1) return found[0]!;
  if (found.length > 1) throw new NotPlaced(`the id line ${id} stands ${found.length} times`);
  throw new NotPlaced(text.includes(`id: ${JSON.stringify(id)}`) ? `row ${id} is on one line` : `no id line ${id}`);
}

/** The text with `idKey: "<key>",` under the row's `id` line. */
export function insertIdKey(text: string, id: string, key: string): string {
  const m = idLine(text, id);
  const end = m.index + m[0].length;
  return `${text.slice(0, end)}\n${m[1]}idKey: ${JSON.stringify(key)},${text.slice(end)}`;
}

/** The text with `<field>: "<value>"` added to the `reads` of the row with that id. */
export function insertReadsField(text: string, id: string, field: "classAnchor" | "classNote", value: string, width = WIDTH): string {
  const m = idLine(text, id);
  const open = enclosingObject(text, m.index + m[1]!.length);
  const reads = propValue(text, open, closeOf(text, open), "reads");
  if (reads === undefined || text[reads] !== "{") throw new NotPlaced(`row ${id} has no reads object`);
  return addEntry(text, reads, field, value, width);
}

/** The text with `note: "<note>"` on the one family form `{ key: "<key>", … }`, which stays on one line. */
export function insertFormNote(text: string, key: string, note: string): string {
  const found = [...text.matchAll(new RegExp(`\\{ key: ${JSON.stringify(key).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")},`, "g"))];
  if (found.length !== 1) throw new NotPlaced(`the form of ${key} stands ${found.length} times`);
  return addEntry(text, found[0]!.index, "note", note, Infinity);
}

// ---------------------------------------------------------------------------------------------------------------------
// The move

/** One text a row file gains. */
export type Gain = { file: string; id: string; field: "idKey" | "classAnchor" | "classNote" | "note"; value: string };
/** The move: what each row gains, and what the script cannot place, each with its reason. */
export type Move = { gains: Gain[]; notPlaced: string[] };

/** The rows of the files as written and as expanded, each expanded row with the row it is written as. */
type Placed = { row: ConstructionRow; file: GrammarFile; written: ConstructionRow; member: boolean };

function expanded(files: readonly GrammarFile[]): Placed[] {
  return files.flatMap((file) =>
    (file.constructions ?? []).flatMap((written): Placed[] =>
      written.eachMember
        ? expandRows([written], MEMBER_JOBS).map((row) => ({ row, file, written, member: true }))
        : [{ row: written, file, written, member: false }],
    ),
  );
}

/** A row written out under a member row's id replaces the generated one (expand.ts). */
function withoutReplaced(rows: Placed[]): Placed[] {
  const written = new Set(rows.filter((p) => !p.member).map((p) => p.row.id));
  return rows.filter((p) => !p.member || !written.has(p.row.id));
}

/** The anchor a row gives its key today: its `classAnchor`, else its first cite's. */
function rowKeyAnchor(p: Placed): string | undefined {
  if (p.row.reads?.classAnchor !== undefined) return p.row.reads.classAnchor;
  const cite = citesOf(p.row.cite)[0];
  return cite && rowAnchor(cite.anchor, p.file);
}

/**
 * What each row gains so that the rows give the table and `constructionKey`, from the files and the table. Only a row
 * whose id is a construction id (`ids`, the registry's) takes an `idKey`.
 */
export function planMove(files: readonly GrammarFile[], table: readonly TableRow[], ids: ReadonlySet<string>, keyOf: (id: string) => string | undefined): Move {
  const rows = withoutReplaced(expanded(files));
  const gains: Gain[] = [];
  const notPlaced: string[] = [];
  const gain = (p: Placed, field: Gain["field"], value: string): void => {
    if (!gains.some((g) => g.file === p.file.file && g.id === p.written.id && g.field === field)) gains.push({ file: p.file.file, id: p.written.id, field, value });
  };
  for (const p of rows) {
    if (!ids.has(p.row.id) || p.row.reads?.classKey !== undefined || p.row.idKey !== undefined) continue;
    const key = keyOf(p.row.id);
    if (key === undefined) notPlaced.push(`${p.row.id}: idKey: constructionKey gives no key`);
    else if (p.member) notPlaced.push(`${p.row.id}: idKey ${key}: a member of set row ${p.written.id}, which needs a {member} template or the row written out`);
    else gain(p, "idKey", key);
  }
  for (const t of table) {
    if (t.cls.startsWith("frame:")) {
      if (!t.note) continue;
      const file = files.find((f) => (f.families ?? []).some((fam) => fam.forms.some((form) => form.key === t.key)));
      const form = file?.families?.flatMap((fam) => fam.forms).find((f) => f.key === t.key);
      if (!file || !form) notPlaced.push(`${t.key}: note: no family form states the key`);
      else if (form.note !== t.note) gains.push({ file: file.file, id: t.key, field: "note", value: t.note });
      continue;
    }
    const stating = rows.filter((p) => p.row.reads?.classKey === t.key);
    if (stating.length === 0) {
      notPlaced.push(`${t.key}: no row states the key`);
      continue;
    }
    for (const p of stating) if (p.row.reads!.class === t.cls && rowKeyAnchor(p) !== t.anchor) gain(p, "classAnchor", t.anchor);
    const noted = stating.find((p) => p.row.reads!.classNote !== undefined);
    if (t.note && !noted) gain(stating[0]!, "classNote", t.note);
  }
  return { gains, notPlaced };
}

/** The row files' texts with the gains written in; a gain the text cannot take moves to `notPlaced`. */
export function applyMove(texts: Map<string, string>, move: Move): { texts: Map<string, string>; notPlaced: string[] } {
  const out = new Map(texts);
  const notPlaced = [...move.notPlaced];
  for (const g of move.gains) {
    const text = out.get(g.file)!;
    try {
      if (g.field === "idKey") out.set(g.file, insertIdKey(text, g.id, g.value));
      else if (g.field === "note") out.set(g.file, insertFormNote(text, g.id, g.value));
      else out.set(g.file, insertReadsField(text, g.id, g.field, g.value));
    } catch (e) {
      if (!(e instanceof NotPlaced)) throw e;
      notPlaced.push(`${g.id}: ${g.field}: ${e.message}`);
    }
  }
  return { texts: out, notPlaced };
}

// ---------------------------------------------------------------------------------------------------------------------
// The check

/** How many agree and the lines that differ, per part. */
type Part = { name: string; agree: number; differ: string[] };

function check(page: string): Part[] {
  const overlays = [...loadDefaultTables().overlays.values()];
  const registry = [...constructionRegistry(overlays).keys()];
  const idKeys = rowIdKeys();
  const ids: Part = { name: "construction ids", agree: 0, differ: [] };
  for (const id of registry) {
    const today = constructionKey(id, overlays);
    const rows = idKeys.get(id);
    if (rows === today) ids.agree++;
    else ids.differ.push(`${id}: rows ${rows ?? "(none)"}, constructionKey ${today ?? "(none)"}`);
  }

  const classes = rowClasses();
  const frames = frameKeyRows();
  let notes: Map<string, string>;
  const classPart: Part = { name: "class and anchor", agree: 0, differ: [] };
  const notePart: Part = { name: "notes", agree: 0, differ: [] };
  try {
    notes = classNotes();
  } catch (e) {
    notes = new Map();
    notePart.differ.push(`classNotes: ${(e as Error).message}`);
  }
  for (const t of parseClassTable(page)) {
    const given = t.cls.startsWith("frame:")
      ? (frames.get(t.key) ?? []).map((f) => ({ cls: `frame:${f.family}`, anchor: f.anchor }))
      : (classes.get(t.key) ?? []).map((c) => ({ cls: c.cls as string, anchor: c.anchor }));
    const wrong = given.filter((g) => g.cls !== t.cls || g.anchor !== t.anchor);
    if (given.length > 0 && wrong.length === 0) classPart.agree++;
    else if (given.length === 0) classPart.differ.push(`${t.key}: no row states it (table ${t.cls} ${t.anchor || '""'})`);
    else classPart.differ.push(`${t.key}: rows ${wrong.map((g) => `${g.cls} ${g.anchor || '""'}`).join(" / ")}, table ${t.cls} ${t.anchor || '""'}`);
    const note = notes.get(t.key) ?? "";
    if (note === t.note) notePart.agree++;
    else notePart.differ.push(`${t.key}: rows ${JSON.stringify(note)}, table ${JSON.stringify(t.note)}`);
  }

  const listed = parseIdTable(page);
  const byKey = new Map<string, Set<string>>();
  for (const id of registry) {
    const key = idKeys.get(id);
    if (key !== undefined) byKey.set(key, (byKey.get(key) ?? new Set()).add(id));
  }
  const idTable: Part = { name: "Construction ids table", agree: 0, differ: [] };
  for (const key of new Set([...listed.keys(), ...byKey.keys()])) {
    const table = new Set(listed.get(key) ?? []);
    const rows = byKey.get(key) ?? new Set<string>();
    const onlyTable = [...table].filter((id) => !rows.has(id));
    const onlyRows = [...rows].filter((id) => !table.has(id));
    if (onlyTable.length === 0 && onlyRows.length === 0) idTable.agree++;
    else idTable.differ.push(`${key}: table only ${onlyTable.join(", ") || "-"}; rows only ${onlyRows.join(", ") || "-"}`);
  }
  return [ids, classPart, notePart, idTable];
}

const LIMIT = 40;

function main(argv: string[]): number {
  const page = readFileSync(join(REPO_ROOT, "docs", "meta", "interpreter.md"), "utf8");
  if (argv.includes("--check")) {
    const parts = check(page);
    for (const p of parts) {
      console.log(`${p.name}: ${p.agree} agree, ${p.differ.length} differ`);
      for (const line of p.differ.slice(0, LIMIT)) console.log(clip(`  ${line}`));
      if (p.differ.length > LIMIT) console.log(`  … ${p.differ.length - LIMIT} more`);
    }
    return parts.some((p) => p.differ.length > 0) ? 1 : 0;
  }
  if (argv.includes("--move")) {
    const overlays = [...loadDefaultTables().overlays.values()];
    const ids = new Set(constructionRegistry(overlays).keys());
    const move = planMove(GRAMMAR_FILES, parseClassTable(page), ids, (id) => constructionKey(id, overlays));
    const texts = new Map([...new Set(move.gains.map((g) => g.file))].map((f) => [f, readFileSync(join(REPO_ROOT, f), "utf8")]));
    const applied = applyMove(texts, move);
    const counts = new Map<string, number>();
    for (const g of move.gains) counts.set(g.field, (counts.get(g.field) ?? 0) + 1);
    for (const g of move.gains) console.log(clip(`${g.file}: ${g.id}: ${g.field}: ${JSON.stringify(g.value)}`));
    console.log(`gains: ${[...counts].map(([f, n]) => `${f} ${n}`).join(", ")}`);
    console.log(`not placed: ${applied.notPlaced.length}`);
    for (const line of applied.notPlaced) console.log(clip(`  ${line}`));
    if (argv.includes("--write")) {
      for (const [file, text] of applied.texts) if (text !== texts.get(file)) writeFileSync(join(REPO_ROOT, file), text);
      console.log(`wrote ${[...applied.texts].filter(([f, t]) => t !== texts.get(f)).length} files`);
    }
    return 0;
  }
  console.error("usage: grammar-class-keys.ts --check | --move [--write]");
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
