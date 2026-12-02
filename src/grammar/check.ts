/**
 * The row check of the grammar tables (`npm run grammar-rows -- --check`, scripts/grammar-rows.ts). For each row of a
 * grammar file: every `accept` text parses and every `reject` text fails with the row's rejection id; every `same` and
 * `differ` pair holds (`sameReadings`; `unsettled` is a finding either way); every cite's anchor resolves and its
 * section still holds the quoted sentence; every solver template uses only the placeholders in `PLACEHOLDERS`.
 * Coverage (`--page`): every construction id, rejection id, classification row and pair row whose anchor is on the
 * page is named by some row. The registries come in as plain lists ({@link CoverageRegistries}), so the check reads no
 * file itself: the script reads the pages and the registries and passes them in.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { REJECTIONS } from "../parse/constructions.js";
import { ConstructionError } from "../parse/enforce.js";
import { parseWithTables } from "../parse/parse-core.js";
import { sameReadings } from "../interpret/equal.js";
import { pageSections, type PageSections } from "../lint/learning-order.js";
import { PLACEHOLDERS, type ConstructionRow, type GrammarFile, type Reject, type SolverRule, type WordRule } from "./types.js";

export type FindingKind = "accept" | "reject" | "same" | "differ" | "cite" | "placeholder";

/** One thing a row claims that does not hold today. */
export type Finding = { file: string; row: string; kind: FindingKind; message: string };

export type CheckResult = { rows: number; findings: Finding[] };

/** What the check reads: the parser tables, and a grammar page's Markdown by file name (undefined: no such page). */
export type CheckDeps = { tables: ClassifyTables; readPage: (page: string) => string | undefined };

/** Check every row of the given grammar files. */
export function checkGrammarFiles(files: readonly GrammarFile[], deps: CheckDeps): CheckResult {
  const pages = new Map<string, PageSections & { markdown: string } | undefined>();
  const sectionsOf = (page: string) => {
    if (!pages.has(page)) {
      const markdown = deps.readPage(page);
      pages.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return pages.get(page);
  };
  let rows = 0;
  const findings: Finding[] = [];
  for (const file of files) {
    const add = (row: string, kind: FindingKind, message: string) => findings.push({ file: file.file, row, kind, message });
    const rowsOf: [string, unknown][] = [
      ...(file.wordRules ?? []).map((r): [string, unknown] => [r.id, r]),
      ...(file.constructions ?? []).map((r): [string, unknown] => [r.id, r]),
      ...(file.families ?? []).map((r): [string, unknown] => [`family ${r.family}`, r]),
      ...(file.everyProgram ?? []).map((r): [string, unknown] => [r.id, r]),
      ...(file.pairExceptions ?? []).map((r): [string, unknown] => [`pair ${r.over}/${r.under}`, r]),
    ];
    rows += rowsOf.length;
    for (const r of file.wordRules ?? []) checkWitnesses(r, r.rejection, deps.tables, add);
    for (const r of file.constructions ?? []) {
      checkWitnesses(r, constructionRejection(r), deps.tables, add);
      for (const [a, b] of r.same ?? []) checkPair(r.id, "same", a, b, deps.tables, add);
      for (const [a, b] of r.differ ?? []) checkPair(r.id, "differ", a, b, deps.tables, add);
      if (r.solve && "rules" in r.solve) for (const rule of r.solve.rules) checkRule(r.id, rule, add);
    }
    for (const r of file.everyProgram ?? []) checkRule(r.id, r.rule, add);
    for (const r of file.pairExceptions ?? []) if (Array.isArray(r.rules)) for (const rule of r.rules) checkRule(`pair ${r.over}/${r.under}`, rule, add);
    for (const [row, value] of rowsOf) {
      for (const cite of citesIn(value)) {
        const message = citeProblem(cite, file.page, sectionsOf);
        if (message) add(row, "cite", message);
      }
    }
  }
  return { rows, findings };
}

/**
 * The rejection id a construction row's plain-string rejects must fail with: its `rejection`, else its `id` when that
 * is a rejection id. Undefined: any parse error passes (a row with no rejection id of its own).
 */
function constructionRejection(row: ConstructionRow): string | undefined {
  return row.rejection ?? (row.id in REJECTIONS ? row.id : undefined);
}

type Add = (row: string, kind: FindingKind, message: string) => void;

function checkWitnesses(row: WordRule | ConstructionRow, rejection: string | undefined, tables: ClassifyTables, add: Add): void {
  for (const text of row.accept) {
    const error = parseError(text, tables);
    if (error) add(row.id, "accept", `\`${text}\` does not parse: ${firstLine(error)}`);
  }
  for (const reject of row.reject) {
    const { text, expected } = rejectOf(reject, rejection);
    const error = parseError(text, tables);
    if (!error) add(row.id, "reject", `\`${text}\` parses; it should fail${expected ? ` with ${expected}` : ""}`);
    else if (expected && !(error instanceof ConstructionError && error.rejection === expected)) {
      const got = error instanceof ConstructionError ? error.rejection : "no rejection id";
      add(row.id, "reject", `\`${text}\` fails with ${got}, not ${expected}: ${firstLine(error)}`);
    }
  }
}

function rejectOf(reject: Reject, rejection: string | undefined): { text: string; expected: string | undefined } {
  return typeof reject === "string" ? { text: reject, expected: rejection } : { text: reject.text, expected: reject.rejection };
}

function parseError(text: string, tables: ClassifyTables): unknown {
  try {
    parseWithTables(text, tables);
    return undefined;
  } catch (error) {
    return error ?? new Error("unknown error");
  }
}

const firstLine = (error: unknown) => (error instanceof Error ? error.message : String(error)).split("\n")[0]!;

function checkPair(row: string, kind: "same" | "differ", a: string, b: string, tables: ClassifyTables, add: Add): void {
  const result = sameReadings(a, b, tables);
  const pair = `\`${a}\` / \`${b}\``;
  if (result.error) add(row, kind, `${pair}: ${result.error}`);
  else if (result.verdict === "unsettled") add(row, kind, `${pair}: unsettled (${(result.pairs ?? []).map((p) => p.join(" vs ")).join("; ")})`);
  else if (kind === "same" && result.verdict !== "same") add(row, kind, `${pair}: read differently`);
  else if (kind === "differ" && result.verdict !== "different") add(row, kind, `${pair}: read the same`);
}

// ---------------------------------------------------------------- cites

type Cite = { anchor: string; quote?: string };

/** Every cite in a row: any object with a string `anchor` (and a `quote` when the row quotes the page). */
export function citesIn(value: unknown): Cite[] {
  if (Array.isArray(value)) return value.flatMap(citesIn);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const own: Cite[] = typeof obj.anchor === "string" ? [{ anchor: obj.anchor, ...(typeof obj.quote === "string" ? { quote: obj.quote } : {}) }] : [];
  return [...own, ...Object.entries(obj).flatMap(([k, v]) => (k === "anchor" || k === "quote" ? [] : citesIn(v)))];
}

/**
 * Split an anchor into page and id. `page.md#id` names its page; a bare `id` is on the grammar file's own page.
 */
export function splitAnchor(anchor: string, ownPage: string): { page: string; id: string } {
  const hash = anchor.indexOf("#");
  if (hash < 0) return { page: ownPage, id: anchor };
  return { page: anchor.slice(0, hash) || ownPage, id: anchor.slice(hash + 1) };
}

/** A quote and a section compared with whitespace and Markdown emphasis (`*`, `_`) removed. */
export function normalizeQuote(text: string): string {
  return text.replace(/[\s*_]+/g, "");
}

function citeProblem(cite: Cite, ownPage: string, sectionsOf: (page: string) => (PageSections & { markdown: string }) | undefined): string | undefined {
  const { page, id } = splitAnchor(cite.anchor, ownPage);
  const sections = sectionsOf(page);
  if (!sections) return `${cite.anchor}: no page ${page}`;
  const section = sections.anchors.get(id);
  if (!section) return `${cite.anchor}: no such anchor on ${page}`;
  if (cite.quote === undefined) return undefined;
  const text = normalizeQuote(sections.markdown.slice(section.offset, section.end));
  if (!text.includes(normalizeQuote(cite.quote))) return `${cite.anchor}: the section no longer holds "${cite.quote}"`;
  return undefined;
}

// ---------------------------------------------------------------- placeholders

/**
 * The tokens of a solver template that are shaped like a placeholder and are not in `PLACEHOLDERS`. The rule: a bare
 * capitalized name (`Id`, `Cond`, `P`, `P1`, `Q`, `N`, `G`, `X`) cannot be told from a logic variable, so it stays as
 * written and is not checked. A token of a placeholder's shape is checked against the list with its spaces removed:
 * `T[…]` (one or two brackets), `c(…)`, `o(…)`, `i(…)` (a lone `c`, `o` or `i` before a parenthesis), anything ending
 * in `@to`, and `…` with what follows it.
 */
export function badPlaceholders(template: string): string[] {
  const allowed = new Set<string>(PLACEHOLDERS);
  const shapes = [/(?<![\w@])T\s*\[[^\]]*\](?:\s*\[[^\]]*\])?/g, /(?<![\w@])[coi]\s*\([^()]*\)/g, /[\w\]\)]*@to\b/g, /…\w*/g];
  const bad: string[] = [];
  for (const shape of shapes) {
    for (const m of template.matchAll(shape)) {
      const token = m[0].replace(/\s+/g, "");
      if (!allowed.has(token) && !bad.includes(token)) bad.push(token);
    }
  }
  return bad;
}

function checkRule(row: string, rule: SolverRule, add: Add): void {
  for (const template of [rule.head, ...rule.body]) {
    for (const token of badPlaceholders(template)) add(row, "placeholder", `\`${token}\` in \`${template}\` is not a placeholder (PLACEHOLDERS)`);
  }
}

// ---------------------------------------------------------------- coverage

export type CoverageKind = "construction" | "rejection" | "class" | "pair";

/** The registries coverage reads, each entry an id with the anchors it rests on. Pair ids are `a×b`. */
export type CoverageRegistries = Record<CoverageKind, { id: string; anchors: string[] }[]>;

export type CoverageItem = { kind: CoverageKind; id: string; named: boolean };

/** Every registry entry with an anchor on `page`, and whether some row of `files` names it. */
export function coverage(page: string, files: readonly GrammarFile[], registries: CoverageRegistries): CoverageItem[] {
  const named = namedIds(files);
  const out: CoverageItem[] = [];
  for (const kind of ["construction", "rejection", "class", "pair"] as const) {
    const seen = new Set<string>();
    for (const entry of registries[kind]) {
      if (seen.has(entry.id) || !entry.anchors.some((a) => a.split("#")[0] === page)) continue;
      seen.add(entry.id);
      out.push({ kind, id: entry.id, named: named[kind].has(entry.id) });
    }
  }
  return out;
}

const familyOf = (ref: string) => ref.split(".")[0]!;
export const pairId = (a: string, b: string) => [a, b].sort().join("×");

/**
 * The ids rows name. Construction: a word rule's or construction row's `id`. Rejection: a row's `rejection`, a
 * construction row's `id`, a reject's own `rejection`. Class: a row's `reads.classKey`, a family row's form keys.
 * Pair (families sorted): a pair exception's two families, a member case's family and `with`, a family's `composesWith`.
 */
export function namedIds(files: readonly GrammarFile[]): Record<CoverageKind, Set<string>> {
  const named: Record<CoverageKind, Set<string>> = { construction: new Set(), rejection: new Set(), class: new Set(), pair: new Set() };
  const rejects = (list: Reject[]) => {
    for (const r of list) if (typeof r !== "string") named.rejection.add(r.rejection);
  };
  for (const file of files) {
    for (const r of file.wordRules ?? []) {
      named.construction.add(r.id);
      named.rejection.add(r.rejection);
      rejects(r.reject);
    }
    for (const r of file.constructions ?? []) {
      named.construction.add(r.id);
      named.rejection.add(r.id);
      if (r.rejection) named.rejection.add(r.rejection);
      if (r.reads?.classKey) named.class.add(r.reads.classKey);
      rejects(r.reject);
    }
    for (const f of file.families ?? []) {
      for (const form of f.forms) named.class.add(form.key);
      for (const m of f.members ?? []) for (const c of m.cases ?? []) named.pair.add(pairId(f.family, c.with));
      for (const other of f.composesWith ?? []) named.pair.add(pairId(f.family, other));
    }
    for (const p of file.pairExceptions ?? []) named.pair.add(pairId(familyOf(p.over), familyOf(p.under)));
  }
  return named;
}
