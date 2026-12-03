// Grammar-absolutes prose check (`npm run grammar-rows -- --prose [PAGE…]`). With no page, the build runs it on the
// pages the grammar files judge (`prose.judged`).
//
// Every prose sentence of a grammar page with an absolute (*always*, *never*, *only*, *every*, *no*) gets a verdict:
// - backed: a row that the row check runs (a rejection row, a closed exception, or a row with witnesses) has a cite
//   that quotes the sentence (the quote lies inside the sentence, or the sentence inside the quote, compared as the
//   cite check compares them: `normalizeQuote`, src/grammar/check.ts). A row backs it only while the engine rejects
//   each of its reject witnesses: a witness that parses with a word the lexicon lacks (an unlisted compound) is not
//   accepted, as `parse.mjs --check-lexicon` reports it.
// - noise or pending: an entry in some file's `prose.noise` or `prose.pending` quotes it, the same way.
// A sentence with none of these has no verdict: on a page some file judges, that fails. Each noise and pending entry's
// quote is checked like a cite (`verdictProblems`), so a reworded sentence loses its verdict.
// A sentence counts as `cited` when it sits in a section some row cites (the report on an unjudged page counts those);
// a section's span runs to its next heading of the same or a higher level, as the cite check's does.
// Prose only: front matter, HTML comments (the generated blocks, agent summaries), fenced code, block quotes (the
// examples), tables, headings and a `## See also` section are skipped. Inline code is kept, masked, so a sentence
// never splits inside it.
import { citesIn, normalizeQuote, splitAnchor } from "../grammar/check.js";
import type { ConstructionRow, GrammarFile, ProseVerdict, Reject, WordRule } from "../grammar/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { parseWithTables } from "../parse/parse-core.js";
import { unknownWordsWith } from "../parse/unknown-words.js";
import { pageSections } from "./learning-order.js";

/** What a cite's row gives the check: a rejection, a closed exception, witnesses; `[]` for a row with none (a family, a pair exception, a solver rule). */
export type Backing = "rejection" | "closed" | "witness";

/** One cite of a grammar row, with what its row runs and the texts its row rejects. */
export type RowCite = { file: string; row: string; anchor: string; quote?: string; backing: Backing[]; rejects: string[] };

/** A stored verdict: a row's cite backs the sentence, or a `prose.noise` or `prose.pending` entry quotes it. */
export type Verdict = "backed" | "noise" | "pending";

/**
 * One sentence with an absolute. With no verdict: `accepted`, only rows whose reject witnesses the engine accepts
 * would back it; `quotedOnly`, only rows that run nothing quote it; `unquoted`, nothing quotes it.
 */
export type AbsoluteFinding = {
  page: string;
  section: string;
  line: number;
  words: string[];
  sentence: string;
  /** In a section some row cites. */
  cited: boolean;
  verdict: Verdict | "accepted" | "quotedOnly" | "unquoted";
  /** The rows or entries behind the verdict. */
  rows: string[];
};

/** A `prose.noise` or `prose.pending` entry, with its file. */
export type VerdictEntry = ProseVerdict & { file: string; kind: "noise" | "pending" };

/** A noise or pending entry, or a judged page, that fails its check. */
export type VerdictProblem = { file: string; entry: string; message: string };

export type AbsoluteOptions = {
  /** The noise and pending entries (`proseVerdicts`). */
  verdicts?: readonly VerdictEntry[];
  /** Whether the engine accepts a text (`acceptedWith`); without it, every reject witness counts as rejected. */
  accepted?: (text: string) => boolean;
};

export const hasVerdict = (f: AbsoluteFinding): boolean => f.verdict === "backed" || f.verdict === "noise" || f.verdict === "pending";

const ABSOLUTE = /\b(always|never|only|every|no)\b/gi;

/** What a construction row or word rule runs. */
function backingOf(row: ConstructionRow | WordRule): Backing[] {
  const out: Backing[] = [];
  if (row.rejection || row.status === "open" || row.status === "closed") out.push("rejection");
  if (row.status === "closed" || ("exceptions" in row && row.exceptions?.some((e) => e.status === "closed"))) out.push("closed");
  if (row.accept.length || row.reject.length || ("same" in row && row.same?.length) || ("differ" in row && row.differ?.length)) out.push("witness");
  return out;
}

const rejectText = (r: Reject) => (typeof r === "string" ? r : r.text);

/** Every cite of the files' rows (expand set rows first: expandFiles), with what its row runs. */
export function rowCites(files: readonly GrammarFile[]): RowCite[] {
  const out: RowCite[] = [];
  const add = (file: string, row: string, value: unknown, backing: Backing[], rejects: string[] = []) => {
    for (const c of citesIn(value)) out.push({ file, row, anchor: c.anchor, ...(c.quote !== undefined ? { quote: c.quote } : {}), backing, rejects });
  };
  for (const f of files) {
    for (const r of f.wordRules ?? []) add(f.file, r.id, r, backingOf(r), r.reject.map(rejectText));
    for (const r of f.constructions ?? []) add(f.file, r.id, r, backingOf(r), r.reject.map(rejectText));
    for (const r of f.families ?? []) add(f.file, `family ${r.family}`, r, []);
    for (const r of f.everyProgram ?? []) add(f.file, `every ${r.id}`, r, []);
    for (const r of f.pairExceptions ?? []) add(f.file, "pair exception", r, []);
  }
  return out;
}

/** Every noise and pending entry of the files. */
export function proseVerdicts(files: readonly GrammarFile[]): VerdictEntry[] {
  return files.flatMap((f) => [
    ...(f.prose?.noise ?? []).map((v): VerdictEntry => ({ ...v, file: f.file, kind: "noise" })),
    ...(f.prose?.pending ?? []).map((v): VerdictEntry => ({ ...v, file: f.file, kind: "pending" })),
  ]);
}

/** The pages the files judge, each with the files that judge it, in page order. */
export function judgedPages(files: readonly GrammarFile[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const f of files) for (const page of f.prose?.judged ?? []) out.set(page, [...(out.get(page) ?? []), f.file]);
  return new Map([...out].sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Each noise and pending entry checked like a cite (its anchor names a page and a heading there, and that section
 * holds its quote), and each judged page that is not a page. `readPage` gives a page's Markdown, or undefined.
 */
export function verdictProblems(files: readonly GrammarFile[], readPage: (page: string) => string | undefined): VerdictProblem[] {
  const out: VerdictProblem[] = [];
  const sections = new Map<string, ReturnType<typeof pageSections> & { markdown: string } | undefined>();
  const sectionsOf = (page: string) => {
    if (!sections.has(page)) {
      const markdown = readPage(page);
      sections.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return sections.get(page);
  };
  for (const f of files) for (const page of f.prose?.judged ?? []) if (!sectionsOf(page)) out.push({ file: f.file, entry: `judged ${page}`, message: `no page ${page}` });
  for (const v of proseVerdicts(files)) {
    const problem = (message: string) => out.push({ file: v.file, entry: `${v.kind} ${v.anchor}`, message });
    const { page, id } = splitAnchor(v.anchor);
    if (!page) {
      problem(`${v.anchor}: names no page; write page.md#${id}`);
      continue;
    }
    const s = sectionsOf(page);
    const section = s?.anchors.get(id);
    if (!s) problem(`${v.anchor}: no page ${page}`);
    else if (!section) problem(`${v.anchor}: no such anchor on ${page}`);
    else if (!normalizeQuote(v.quote)) problem(`${v.anchor}: the quote is empty`);
    else if (!normalizeQuote(s.markdown.slice(section.offset, section.end)).includes(normalizeQuote(v.quote)))
      problem(`${v.anchor}: the section no longer holds "${v.quote}"`);
    if (!v.why.trim()) problem(`${v.anchor}: says no why`);
  }
  return out;
}

/**
 * Whether the engine accepts a text: it parses, and every word in it is in the lexicon. A text that parses only with a
 * word the lexicon lacks (an unlisted compound) is not accepted, as `parse.mjs --check-lexicon` reports it.
 */
export function acceptedWith(tables: ClassifyTables): (text: string) => boolean {
  const memo = new Map<string, boolean>();
  return (text) => {
    let ok = memo.get(text);
    if (ok === undefined) {
      try {
        ok = unknownWordsWith(parseWithTables(text, tables), tables).length === 0;
      } catch {
        ok = false;
      }
      memo.set(text, ok);
    }
    return ok;
  };
}

type Span = { start: number; end: number };

/** The page's prose spans: the text outside front matter, comments, fences, block quotes, tables and headings. */
function proseSpans(markdown: string): Span[] {
  const spans: Span[] = [];
  let at = 0;
  let fence = false;
  let comment = false;
  let front = markdown.startsWith("---\n");
  let first = true;
  for (const line of markdown.split("\n")) {
    const start = at;
    at += line.length + 1;
    const trimmed = line.trim();
    if (front) {
      if (!first && trimmed === "---") front = false;
      first = false;
      continue;
    }
    if (comment) {
      if (trimmed.includes("-->")) comment = false;
      continue;
    }
    if (trimmed.startsWith("<!--")) {
      comment = !trimmed.includes("-->");
      continue;
    }
    if (/^(```|~~~)/.test(trimmed)) {
      fence = !fence;
      continue;
    }
    if (fence || trimmed === "" || /^(#|>|\|)/.test(trimmed)) continue;
    spans.push({ start, end: start + line.length });
  }
  return spans;
}

/** Inline code masked with `x`, so a sentence never splits inside it; the offsets stay. */
const maskCode = (text: string) => text.replace(/`[^`\n]*`/g, (m) => "`" + "x".repeat(m.length - 2) + "`");

/** The sentences of a paragraph run, with their offsets: split after `.`, `?`, `!` (and a closing mark) before a space. */
function sentences(markdown: string, spans: Span[]): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  // Join the lines of one paragraph: consecutive spans whose gap is one newline.
  const runs: Span[] = [];
  for (const s of spans) {
    const last = runs[runs.length - 1];
    if (last && s.start === last.end + 1) last.end = s.end;
    else runs.push({ ...s });
  }
  for (const run of runs) {
    const raw = markdown.slice(run.start, run.end);
    const masked = maskCode(raw);
    let from = 0;
    const cut = /[.?!][*_)"”]*\s+(?=[A-Z*_`("“])|\n\s*(?=[-*+] |\d+\. )/g;
    for (let m = cut.exec(masked); ; m = cut.exec(masked)) {
      const to = m ? m.index + m[0].length : raw.length;
      const text = raw.slice(from, to).trim();
      if (text) out.push({ start: run.start + from + (raw.slice(from, to).length - raw.slice(from, to).trimStart().length), text });
      if (!m) break;
      from = to;
    }
  }
  return out;
}

/** The absolute words of a sentence outside its inline code, lowercased. */
function absolutes(sentence: string): string[] {
  const words = maskCode(sentence).replace(/`x*`/g, "").match(ABSOLUTE) ?? [];
  return [...new Set(words.map((w) => w.toLowerCase()))];
}

/** Whether a quote and a sentence quote each other, compared as the cite check compares them. */
function quotes(quote: string | undefined, norm: string): boolean {
  if (quote === undefined) return false;
  const q = normalizeQuote(quote);
  return q.length > 0 && (norm.includes(q) || q.includes(norm));
}

/** Each prose sentence of `page` with an absolute, and its verdict. */
export function grammarAbsolutes(page: string, markdown: string, cites: readonly RowCite[], options: AbsoluteOptions = {}): AbsoluteFinding[] {
  const { sections, anchors } = pageSections(page, markdown);
  const onPage = cites.filter((c) => splitAnchor(c.anchor).page === page);
  const entries = (options.verdicts ?? []).filter((v) => splitAnchor(v.anchor).page === page);
  const citedSections = [...new Set(onPage.map((c) => anchors.get(splitAnchor(c.anchor).id)))].filter((s) => s !== undefined);
  // A sentence belongs to the innermost section that holds it.
  const owner = (offset: number) => sections.filter((s) => s.offset <= offset && offset < s.end).sort((a, b) => b.offset - a.offset)[0];
  const cited = (offset: number) => citedSections.some((s) => s.offset <= offset && offset < s.end);
  const lineAt = (offset: number) => markdown.slice(0, offset).split("\n").length;
  const rowName = (c: RowCite) => `${c.row} (${c.backing.join("+") || "cite only"})`;
  const out: AbsoluteFinding[] = [];
  for (const s of sentences(markdown, proseSpans(markdown))) {
    const section = owner(s.start);
    if (section?.ignored) continue;
    const words = absolutes(s.text);
    if (words.length === 0) continue;
    const norm = normalizeQuote(s.text);
    const quoting = onPage.filter((c) => quotes(c.quote, norm));
    const backing = quoting.filter((c) => c.backing.length > 0);
    const holding = backing.filter((c) => !options.accepted || !c.rejects.some(options.accepted));
    const entry = entries.filter((v) => quotes(v.quote, norm));
    const base = { page, section: section?.slug ?? "", line: lineAt(s.start), words, sentence: s.text, cited: cited(s.start) };
    if (holding.length) out.push({ ...base, verdict: "backed", rows: [...new Set(holding.map(rowName))] });
    else if (entry.length) {
      const kind = entry.some((v) => v.kind === "pending") ? "pending" : "noise";
      out.push({ ...base, verdict: kind, rows: entry.map((v) => `${v.kind} (${v.file}): ${v.why}`) });
    } else if (backing.length) {
      const accepted = backing.flatMap((c) => c.rejects.filter(options.accepted!).map((t) => `${c.row}: \`${t}\` is accepted`));
      out.push({ ...base, verdict: "accepted", rows: [...new Set(accepted)] });
    } else out.push({ ...base, verdict: quoting.length ? "quotedOnly" : "unquoted", rows: [...new Set(quoting.map(rowName))] });
  }
  return out;
}
