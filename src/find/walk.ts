/**
 * Files find can rewrite: Markdown spans, source string literals, and TSV cells.
 * Same skip set as retie for `src/retie/` (its fixtures keep their own maps).
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";

import { classify, type ClassifyTables } from "../parse/classify.js";
import { peelWordChunk } from "../parse/peel.js";
import { unlessRejected } from "../parse/try-parse.js";
import { parseWord } from "../parse/word.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { reservedEntries } from "../grammar/render-reserved.js";
import { REPO_ROOT } from "../repo-paths.js";
import { sourceLiterals, vueLiterals } from "../retie/source.js";
import {
  collectBodySpan,
  collectPageSpans,
  type FindParser,
  type Example,
  type PageSpans,
  type UnparsedSpan,
} from "./examples.js";
import { matchesTerm, type Term } from "./query.js";
import { spliceWord, type FieldMaps } from "./rewrite.js";

const SOURCE_FILE = /\.(?:ts|mts|mjs|vue)$/;
/** An Ageben Spec file (src/spec/). */
const SPEC_FILE = ".spec.ab";
/** `--write` skips these unless `--tests`: assertions next to Ageben literals do not move. */
const TEST_FILE = /\.(?:test|spec)\.[cm]?[jt]sx?$/;
const SKIP_DIR_NAMES = new Set(["node_modules", "cache", "dist"]);
/** Path prefixes under the repo that a directory walk never enters. */
const SKIP_WALK_PREFIXES = ["src/retie", "src/generated", "src/find/fixtures"];

export type FindQuery =
  | { kind: "word"; term: Term }
  | { kind: "seq"; terms: Term[] }
  | { kind: "construction"; test: (id: string) => boolean }
  /** `--over F --under G`: some clause orders a frame F over a frame G (`family` or `family/member`; a lone side matches any partner). */
  | { kind: "scope"; over?: string; under?: string }
  /** `--unordered`: some clause has a pair no rule orders yet. */
  | { kind: "unordered" };

function posixRel(file: string): string {
  return relative(REPO_ROOT, file).split(sep).join("/");
}

function skippedWalkPath(file: string): boolean {
  const rel = posixRel(file);
  return SKIP_WALK_PREFIXES.some((prefix) => rel === prefix || rel.startsWith(`${prefix}/`));
}

/** True for `*.test.ts` / `*.spec.ts` (and the .mts/.mjs/.tsx twins). `--write` skips these unless `--tests`. */
export function isFindTestFile(file: string): boolean {
  return TEST_FILE.test(basename(file));
}

/** Markdown, TypeScript/Vue, TSV and Ageben Spec (`*.spec.ab`) under `path`. A file path is returned as is. */
export function listFindFiles(path: string): string[] {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [path];
  const out: string[] = [];
  for (const name of readdirSync(path)) {
    if (name.startsWith(".") || SKIP_DIR_NAMES.has(name)) continue;
    const full = join(path, name);
    if (skippedWalkPath(full)) continue;
    if (statSync(full).isDirectory()) {
      out.push(...listFindFiles(full));
    } else if ((name.endsWith(".md") || name.endsWith(".tsv") || name.endsWith(SPEC_FILE) || SOURCE_FILE.test(name)) && !name.endsWith(".d.ts")) {
      out.push(full);
    }
  }
  return out.sort();
}

function isExample(span: Example | UnparsedSpan): span is Example {
  return "words" in span;
}

function collectLiteralSpans(source: string, fileName: string, tables: ClassifyTables, parser?: FindParser): PageSpans {
  const examples: Example[] = [];
  const unparsed: UnparsedSpan[] = [];
  const literals = fileName.endsWith(".vue") ? vueLiterals(source) : sourceLiterals(source, fileName);
  for (const literal of literals) {
    if (literal.escaped || literal.regex) continue;
    const span = collectBodySpan(literal.body, literal.index, tables, parser);
    if (isExample(span)) examples.push(span);
    else unparsed.push(span);
  }
  return { examples, unparsed };
}

/** An Ageben Spec file's sentences (src/spec/file.ts): each line that is not blank, a `#` comment, an `@` label or an `=` English line. */
function collectSpecSpans(text: string, tables: ClassifyTables, parser?: FindParser): PageSpans {
  const examples: Example[] = [];
  const unparsed: UnparsedSpan[] = [];
  let offset = 0;
  for (const line of text.split("\n")) {
    if (line.trim() && !/^\s*[#@=]/.test(line)) {
      const span = collectBodySpan(line, offset, tables, parser);
      if (isExample(span)) examples.push(span);
      else unparsed.push(span);
    }
    offset += line.length + 1;
  }
  return { examples, unparsed };
}

function collectTsvSpans(text: string, tables: ClassifyTables, parser?: FindParser): PageSpans {
  const examples: Example[] = [];
  const unparsed: UnparsedSpan[] = [];
  let offset = 0;
  for (const line of text.split("\n")) {
    let colAt = offset;
    for (const cell of line.split("\t")) {
      if (cell && !cell.startsWith("#")) {
        const span = collectBodySpan(cell, colAt, tables, parser);
        if (isExample(span)) examples.push(span);
        else unparsed.push(span);
      }
      colAt += cell.length + 1;
    }
    offset += line.length + 1;
  }
  return { examples, unparsed };
}

/** Pages whose every span is deliberately wrong (rejected or reserved spellings), keyed by repo path; the value is `Example.fixed`. */
const FIXED_PAGES = new Map([
  ["docs/meta/unassigned-reserved.md", "unassigned-reserved.md"],
  ["docs/meta/design-decisions.md", "design-decisions.md"],
]);

/** The folder whose literals may spell a row's rejected form. */
const ROW_SOURCE_DIR = "src/grammar/";

let rejectedSpellings: Map<string, string> | undefined;

/**
 * Every `reject` witness of the grammar rows, by text: `reservation row` for a spelling of a row
 * `reservedEntries` lists (status `open` or `closed`), else `reject witness`. Built once.
 */
function rejectedSpellingReasons(): Map<string, string> {
  if (rejectedSpellings) return rejectedSpellings;
  const out = new Map<string, string>();
  for (const file of GRAMMAR_FILES) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      for (const witness of row.reject) out.set((typeof witness === "string" ? witness : witness.text).trim(), "reject witness");
    }
  }
  for (const entry of reservedEntries(GRAMMAR_FILES)) {
    for (const spelling of entry.spellings) out.set(spelling.trim(), "reservation row");
  }
  rejectedSpellings = out;
  return out;
}

/** Why the file's examples may not be rewritten: the whole page (`FIXED_PAGES`) or each `src/grammar/` literal that spells a rejected form. */
function markFixed(file: string, spans: PageSpans): PageSpans {
  const rel = posixRel(file);
  const page = FIXED_PAGES.get(rel);
  if (page) return { ...spans, examples: spans.examples.map((e) => ({ ...e, fixed: page })) };
  if (!rel.startsWith(ROW_SOURCE_DIR) || !SOURCE_FILE.test(rel)) return spans;
  const reasons = rejectedSpellingReasons();
  const examples = spans.examples.map((e) => {
    const reason = e.fixed ?? reasons.get(e.source.trim());
    return reason ? { ...e, fixed: reason } : e;
  });
  return { ...spans, examples };
}

/**
 * Parsed Ageben bodies in a Markdown page, a source file, or a TSV. An example that is deliberately wrong
 * (`Example.fixed`) is still returned, so it matches and lists; no edit rewrites it.
 */
export function collectFileSpans(file: string, text: string, tables: ClassifyTables, parser?: FindParser): PageSpans {
  if (file.endsWith(".md")) return markFixed(file, collectPageSpans(text, tables, parser));
  if (file.endsWith(".tsv")) return collectTsvSpans(text, tables, parser);
  if (file.endsWith(SPEC_FILE)) return collectSpecSpans(text, tables, parser);
  if (SOURCE_FILE.test(file)) return markFixed(file, collectLiteralSpans(text, file, tables, parser));
  return { examples: [], unparsed: [] };
}

function chunkMightHit(core: string, queries: FindQuery[], maps: FieldMaps | undefined, tables: ClassifyTables): boolean {
  const word = unlessRejected(() => classify(parseWord(core, tables.wordParser), tables));
  if (!word) return false;
  const item = { word, unit: "", position: 0 };
  for (const query of queries) {
    if (query.kind === "word" && matchesTerm(item, query.term)) return true;
  }
  return !!maps && spliceWord(word, maps).kind === "changed";
}

/**
 * Whether an unparsed span is worth listing: some chunk parses as a word the
 * query or map would have rewritten. Lone letters and English stay quiet.
 */
export function skipWorthListing(
  span: UnparsedSpan,
  queries: FindQuery[],
  maps: FieldMaps | undefined,
  tables: ClassifyTables,
): boolean {
  if (!maps) return false;
  for (const chunk of span.text.split(/\s+/)) {
    const { core } = peelWordChunk(chunk);
    if (core && chunkMightHit(core, queries, maps, tables)) return true;
  }
  return false;
}
