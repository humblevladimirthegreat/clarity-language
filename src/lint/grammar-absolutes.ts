// Grammar-absolutes prose check (`npm run grammar-rows -- --prose PAGE…`): report only, never in the build.
//
// In each section of a grammar page that some grammar row cites, every prose sentence with an absolute (*always*,
// *never*, *only*, *every*, *no*) should rest on a row that the row check runs: a rejection row, a closed exception,
// or a row with witnesses, whose cite quotes the sentence (the quote lies inside the sentence, or the sentence inside
// the quote, compared as the cite check compares them: `normalizeQuote`, src/grammar/check.ts). A cited section's
// span runs to its next heading of the same or a higher level, as the cite check's does.
// Prose only: front matter, HTML comments (the generated blocks, agent summaries), fenced code, block quotes (the
// examples), tables and headings are skipped. Inline code is kept, masked, so a sentence never splits inside it.
import { citesIn, normalizeQuote, splitAnchor } from "../grammar/check.js";
import type { ConstructionRow, GrammarFile, WordRule } from "../grammar/types.js";
import { pageSections } from "./learning-order.js";

/** What a cite's row gives the check: a rejection, a closed exception, witnesses; `[]` for a row with none (a family, a pair exception, a solver rule). */
export type Backing = "rejection" | "closed" | "witness";

/** One cite of a grammar row, with what its row runs. */
export type RowCite = { file: string; row: string; anchor: string; quote?: string; backing: Backing[] };

/**
 * One sentence with an absolute in a cited section. `backed`: a backing row quotes it; `quotedOnly`: only rows that
 * run nothing quote it; `unquoted`: no row's cite quotes it.
 */
export type AbsoluteFinding = {
  page: string;
  section: string;
  line: number;
  words: string[];
  sentence: string;
  verdict: "backed" | "quotedOnly" | "unquoted";
  rows: string[];
};

const ABSOLUTE = /\b(always|never|only|every|no)\b/gi;

/** What a construction row or word rule runs. */
function backingOf(row: ConstructionRow | WordRule): Backing[] {
  const out: Backing[] = [];
  if (row.rejection || row.status === "open" || row.status === "closed") out.push("rejection");
  if (row.status === "closed" || ("exceptions" in row && row.exceptions?.some((e) => e.status === "closed"))) out.push("closed");
  if (row.accept.length || row.reject.length || ("same" in row && row.same?.length) || ("differ" in row && row.differ?.length)) out.push("witness");
  return out;
}

/** Every cite of the files' rows (expand set rows first: expandFiles), with what its row runs. */
export function rowCites(files: readonly GrammarFile[]): RowCite[] {
  const out: RowCite[] = [];
  const add = (file: string, row: string, value: unknown, backing: Backing[]) => {
    for (const c of citesIn(value)) out.push({ file, row, anchor: c.anchor, ...(c.quote !== undefined ? { quote: c.quote } : {}), backing });
  };
  for (const f of files) {
    for (const r of f.wordRules ?? []) add(f.file, r.id, r, backingOf(r));
    for (const r of f.constructions ?? []) add(f.file, r.id, r, backingOf(r));
    for (const r of f.families ?? []) add(f.file, `family ${r.family}`, r, []);
    for (const r of f.everyProgram ?? []) add(f.file, `every ${r.id}`, r, []);
    for (const r of f.pairExceptions ?? []) add(f.file, "pair exception", r, []);
  }
  return out;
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

/** Each sentence with an absolute in a section of `page` that a row cites, and the rows that quote it. */
export function grammarAbsolutes(page: string, markdown: string, cites: readonly RowCite[]): AbsoluteFinding[] {
  const sections = pageSections(page, markdown);
  const onPage = cites.filter((c) => splitAnchor(c.anchor).page === page);
  const cited = new Map<number, { slug: string; start: number; end: number }>();
  for (const c of onPage) {
    const s = sections.anchors.get(splitAnchor(c.anchor).id);
    if (s && !cited.has(s.offset)) cited.set(s.offset, { slug: s.slug, start: s.offset, end: s.end });
  }
  // A sentence belongs to the innermost cited section that holds it.
  const owner = (offset: number) =>
    [...cited.values()].filter((s) => s.start <= offset && offset < s.end).sort((a, b) => b.start - a.start)[0];
  const lineAt = (offset: number) => markdown.slice(0, offset).split("\n").length;
  const out: AbsoluteFinding[] = [];
  for (const s of sentences(markdown, proseSpans(markdown))) {
    const section = owner(s.start);
    if (!section) continue;
    const words = absolutes(s.text);
    if (words.length === 0) continue;
    const norm = normalizeQuote(s.text);
    const quoting = onPage.filter((c) => {
      if (c.quote === undefined) return false;
      const q = normalizeQuote(c.quote);
      return q.length > 0 && (norm.includes(q) || q.includes(norm));
    });
    const backing = quoting.filter((c) => c.backing.length > 0);
    const verdict = backing.length ? "backed" : quoting.length ? "quotedOnly" : "unquoted";
    const rows = [...new Set((backing.length ? backing : quoting).map((c) => `${c.row} (${c.backing.join("+") || "cite only"})`))];
    out.push({ page, section: section.slug, line: lineAt(s.start), words, sentence: s.text, verdict, rows });
  }
  return out;
}
