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
// Prose only: front matter, HTML comments (the generated blocks, agent summaries), a trait badge's generated region
// (trait-badge.ts), fenced code, block quotes (the examples), tables, headings and a `## See also` section are
// skipped. Inline code is kept, masked, so a sentence never splits inside it.
// The agent summaries get the same verdicts from their own entries (`summaries` of a grammar file;
// summary-verdicts.ts), and `formTriggers` reads the prose sentences that pair a backticked form with a word of order
// or requirement (the form-trigger report, never a gate).
import { citesIn, normalizeQuote, sectionQuoteText, splitAnchor } from "../grammar/check.js";
import { BADGE_END, BADGE_START } from "../grammar/trait-badge.js";
import type { ConstructionRow, GrammarFile, ProseVerdict, Reject, WordRule } from "../grammar/types.js";
import { headingSummaries } from "./agent-summaries.js";
import { pageSections, type Section } from "./learning-order.js";
import { lineIndex } from "../retie/tokens.js";
import { stripFormTags } from "../forms/form-tag.js";

/** Whether the engine accepts a text; it lives with the row check, which counts reject witnesses the same way. */
export { acceptedWith } from "../grammar/check.js";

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

/** A `prose.noise` or `prose.pending` entry (or a `summaries` one), with its file. */
export type VerdictEntry = ProseVerdict & { file: string; kind: "noise" | "pending" };

/** Which verdicts of a grammar file: those on prose sentences, or those on agent summary sentences. */
export type VerdictKey = "prose" | "summaries";

/** A verdict, or why a sentence has none, and the rows or entries behind it. */
export type Judged = { verdict: AbsoluteFinding["verdict"]; rows: string[] };

/** A noise or pending entry, or a judged page, that fails its check. */
export type VerdictProblem = { file: string; entry: string; message: string };

export type AbsoluteOptions = {
  /** The noise and pending entries (`proseVerdicts`). */
  verdicts?: readonly VerdictEntry[];
  /** Whether the engine accepts a text (`acceptedWith`); without it, every reject witness counts as rejected. */
  accepted?: (text: string) => boolean;
};

export const hasVerdict = (f: Pick<AbsoluteFinding, "verdict">): boolean => f.verdict === "backed" || f.verdict === "noise" || f.verdict === "pending";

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

/** Every noise and pending entry of the files (`prose`, or the summary entries under `summaries`) that quotes its page; one that owns its sentence (`says`, summary-text.ts) is no verdict. */
export function proseVerdicts(files: readonly GrammarFile[], key: VerdictKey = "prose"): VerdictEntry[] {
  return files.flatMap((f) => {
    const held = f[key];
    if (!held) return [];
    return (["noise", "pending"] as const).flatMap((kind) => held[kind].flatMap((v): VerdictEntry[] => ("quote" in v ? [{ ...v, file: f.file, kind }] : [])));
  });
}

/** The pages the files judge (`prose`, or their summaries under `summaries`), each with the files that judge it, in page order. */
export function judgedPages(files: readonly GrammarFile[], key: VerdictKey = "prose"): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const f of files) for (const page of f[key]?.judged ?? []) out.set(page, [...(out.get(page) ?? []), f.file]);
  return new Map([...out].sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Each noise and pending entry checked like a cite (its anchor names a page and a heading there, and that section
 * holds its quote), and each judged page that is not a page. `readPage` gives a page's Markdown, or undefined. Under
 * `summaries`, the quote must lie in the agent summary right under the section's heading, so a reworded summary
 * sentence loses its verdict.
 */
export function verdictProblems(files: readonly GrammarFile[], readPage: (page: string) => string | undefined, key: VerdictKey = "prose"): VerdictProblem[] {
  const out: VerdictProblem[] = [];
  const sections = new Map<string, ReturnType<typeof pageSections> & { markdown: string } | undefined>();
  const sectionsOf = (page: string) => {
    if (!sections.has(page)) {
      const markdown = readPage(page);
      sections.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return sections.get(page);
  };
  for (const f of files) for (const page of f[key]?.judged ?? []) if (!sectionsOf(page)) out.push({ file: f.file, entry: `judged ${page}`, message: `no page ${page}` });
  // The page's agent summaries, read once per page.
  const summaries = new Map<object, ReturnType<typeof headingSummaries>>();
  const summariesOf = (s: NonNullable<ReturnType<typeof sectionsOf>>) => {
    let found = summaries.get(s);
    if (!found) summaries.set(s, (found = headingSummaries(s.markdown)));
    return found;
  };
  /** The section's text, or the summary right under its heading, normalized as the cite check normalizes it. */
  const held = (s: NonNullable<ReturnType<typeof sectionsOf>>, section: Section): string =>
    key === "prose"
      ? sectionQuoteText(s, section)
      : normalizeQuote(summariesOf(s).find((h) => h.heading.offset === section.offset)?.text ?? "");
  const holder = key === "prose" ? "section" : "summary";
  for (const v of proseVerdicts(files, key)) {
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
    else if (!held(s, section).includes(normalizeQuote(v.quote))) problem(`${v.anchor}: the ${holder} no longer holds "${v.quote}"`);
    if (!v.why.trim()) problem(`${v.anchor}: says no why`);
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
  let badge = false;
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
    if (badge || trimmed === BADGE_START) {
      badge = trimmed !== BADGE_END;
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

/** An italic run on one line, `*…*` or `_…_` (never bold `**…**`, nor a `_` inside a word). */
const ITALIC = /(?<!\*)\*(?![\s*])[^*\n]*?(?<!\s)\*(?!\*)|(?<![_\w])_(?![\s_])[^_\n]*?(?<!\s)_(?![_\w])/g;

/** Sentence ends (`.`, `?`, `!`) inside italics masked with `x`, after {@link maskCode}; the offsets stay. */
const maskItalics = (text: string) => text.replace(ITALIC, (m) => m.replace(/[.?!]/g, "x"));

/**
 * The sentences of one run of text, with their offsets in it: split after `.`, `?`, `!` (and a closing mark) before a
 * space and a capital, an emphasis mark, a backtick, a paren or a quote, never inside inline code or italics or after
 * *e.g.* or *i.e.*, and before a list item on a line of its own. `→`, `≈` and `;` split nothing. A sentence whose last
 * mark sits inside italics (`*A trace remains!* Next.`) therefore joins the next one.
 */
export function splitSentences(raw: string): { start: number; text: string }[] {
  return splitTagged(raw).map((s) => ({ start: s.start, text: stripFormTags(s.text) }));
}

/** The sentences of {@link splitSentences} with their fragment tags kept, as a grammar file owns them. */
export function splitTagged(raw: string): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  const masked = maskItalics(maskCode(raw));
  let from = 0;
  const cut = /(?<!\b(?:e\.g|i\.e))[.?!][*_)"”]*\s+(?=[A-Z*_`("“])|\n\s*(?=[-*+] |\d+\. )/g;
  for (let m = cut.exec(masked); ; m = cut.exec(masked)) {
    const to = m ? m.index + m[0].length : raw.length;
    const text = raw.slice(from, to).trim();
    if (text) out.push({ start: from + (raw.slice(from, to).length - raw.slice(from, to).trimStart().length), text });
    if (!m) break;
    from = to;
  }
  return out;
}

/** The sentences of a paragraph run, with their offsets ({@link splitSentences}). */
function sentences(markdown: string, spans: Span[]): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  // Join the lines of one paragraph: consecutive spans whose gap is one newline.
  const runs: Span[] = [];
  for (const s of spans) {
    const last = runs[runs.length - 1];
    if (last && s.start === last.end + 1) last.end = s.end;
    else runs.push({ ...s });
  }
  for (const run of runs) for (const s of splitSentences(markdown.slice(run.start, run.end))) out.push({ start: run.start + s.start, text: s.text });
  return out;
}

/** Every prose sentence of a page, with its offset: what {@link grammarAbsolutes} and {@link formTriggers} read. */
export const proseSentences = (markdown: string): { start: number; text: string }[] => sentences(markdown, proseSpans(markdown));

/** The words of `pattern` in a sentence outside its inline code and link targets, lowercased. */
function wordsOf(sentence: string, pattern: RegExp): string[] {
  const words = maskCode(stripFormTags(sentence)).replace(/\]\([^)]*\)/g, "]").replace(/`x*`/g, "").match(pattern) ?? [];
  return [...new Set(words.map((w) => w.toLowerCase()))];
}

/** The absolute words of a sentence outside its inline code, lowercased. */
const absolutes = (sentence: string): string[] => wordsOf(sentence, ABSOLUTE);

/** The words of order or requirement the form-trigger report looks for. */
const TRIGGER = /\b(before|after|must|cannot|instead|default)\b/gi;

/** A sentence's trigger words, when it also holds a backticked form or letter; none otherwise. */
const triggers = (sentence: string): string[] => (/`[^`\n]+`/.test(sentence) ? wordsOf(sentence, TRIGGER) : []);

/** Whether a quote already normalized (`q`, from {@link normalizedQuotes}) and a sentence quote each other, compared as the cite check compares them. */
export function quotesNormalized(q: string | undefined, norm: string): boolean {
  return q !== undefined && q.length > 0 && (norm.includes(q) || q.includes(norm));
}

/** A page's cites and entries, each paired with its normalized quote (`q`, undefined for a cite with no quote). */
export type NormalizedQuotes = {
  cites: readonly { cite: RowCite; q: string | undefined }[];
  entries: readonly { entry: VerdictEntry; q: string }[];
};

/** The cites and entries on a page with their quotes normalized, built once per page for {@link judgeSentence}. */
export function normalizedQuotes(onPage: readonly RowCite[], entries: readonly VerdictEntry[]): NormalizedQuotes {
  return {
    cites: onPage.map((cite) => ({ cite, q: cite.quote === undefined ? undefined : normalizeQuote(cite.quote) })),
    entries: entries.map((entry) => ({ entry, q: normalizeQuote(entry.quote) })),
  };
}

const rowName = (c: RowCite) => `${c.row} (${c.backing.join("+") || "cite only"})`;

/**
 * The verdict of one sentence (`text`) on a page: backed by a row's cite on the page that quotes it while the engine
 * rejects each of the row's reject witnesses, else noise or pending by an entry on the page that quotes it, else why it
 * has none. `page` holds the page's cites and entries with their quotes normalized ({@link normalizedQuotes}).
 */
export function judgeSentence(text: string, page: NormalizedQuotes, accepted?: (text: string) => boolean): Judged {
  const norm = normalizeQuote(text);
  const quoting = page.cites.filter((c) => quotesNormalized(c.q, norm)).map((c) => c.cite);
  const backing = quoting.filter((c) => c.backing.length > 0);
  const holding = backing.filter((c) => !accepted || !c.rejects.some(accepted));
  const entry = page.entries.filter((v) => quotesNormalized(v.q, norm)).map((v) => v.entry);
  if (holding.length) return { verdict: "backed", rows: [...new Set(holding.map(rowName))] };
  if (entry.length) {
    const kind = entry.some((v) => v.kind === "pending") ? "pending" : "noise";
    return { verdict: kind, rows: entry.map((v) => `${v.kind} (${v.file}): ${v.why}`) };
  }
  if (backing.length) {
    const rejected = backing.flatMap((c) => c.rejects.filter(accepted!).map((t) => `${c.row}: \`${t}\` is accepted`));
    return { verdict: "accepted", rows: [...new Set(rejected)] };
  }
  return { verdict: quoting.length ? "quotedOnly" : "unquoted", rows: [...new Set(quoting.map(rowName))] };
}

/** Each list's items grouped by the page their anchor names, in list order; built when a list is first asked for. */
const citesByPage = new WeakMap<readonly RowCite[], Map<string, RowCite[]>>();
const entriesByPage = new WeakMap<readonly VerdictEntry[], Map<string, VerdictEntry[]>>();

function byPage<T extends { anchor: string }>(index: WeakMap<readonly T[], Map<string, T[]>>, items: readonly T[], page: string): T[] {
  let groups = index.get(items);
  if (!groups) {
    groups = new Map();
    for (const item of items) {
      const key = splitAnchor(item.anchor).page;
      const group = groups.get(key);
      if (group) group.push(item);
      else groups.set(key, [item]);
    }
    index.set(items, groups);
  }
  return groups.get(page)?.slice() ?? [];
}

/** The cites and the entries of `options` that name `page`. */
export function onPage(page: string, cites: readonly RowCite[], options: AbsoluteOptions): { cites: RowCite[]; entries: VerdictEntry[] } {
  return {
    cites: byPage(citesByPage, cites, page),
    entries: options.verdicts ? byPage(entriesByPage, options.verdicts, page) : [],
  };
}

/** Each prose sentence of `page` with an absolute, and its verdict. */
export function grammarAbsolutes(page: string, markdown: string, cites: readonly RowCite[], options: AbsoluteOptions = {}): AbsoluteFinding[] {
  return proseFindings(page, markdown, cites, options, absolutes);
}

/**
 * The form-trigger report: each prose sentence of `page` that holds a backticked form or letter and a word of order or
 * requirement (*before*, *after*, *must*, *cannot*, *instead*, *default*), with its verdict, as the prose check gives
 * one; `words` are its trigger words.
 */
export function formTriggers(page: string, markdown: string, cites: readonly RowCite[], options: AbsoluteOptions = {}): AbsoluteFinding[] {
  return proseFindings(page, markdown, cites, options, triggers);
}

/** Each prose sentence of `page` for which `pick` gives words, and its verdict. */
function proseFindings(page: string, markdown: string, cites: readonly RowCite[], options: AbsoluteOptions, pick: (sentence: string) => string[]): AbsoluteFinding[] {
  const { sections, anchors } = pageSections(page, markdown);
  const { cites: onPageCites, entries } = onPage(page, cites, options);
  const normalized = normalizedQuotes(onPageCites, entries);
  const citedSections = [...new Set(onPageCites.map((c) => anchors.get(splitAnchor(c.anchor).id)))].filter((s) => s !== undefined);
  // A sentence belongs to the innermost section that holds it.
  const owner = (offset: number) => sections.filter((s) => s.offset <= offset && offset < s.end).sort((a, b) => b.offset - a.offset)[0];
  const cited = (offset: number) => citedSections.some((s) => s.offset <= offset && offset < s.end);
  const lineAt = lineIndex(markdown);
  const out: AbsoluteFinding[] = [];
  for (const s of proseSentences(markdown)) {
    const section = owner(s.start);
    if (section?.ignored) continue;
    const words = pick(s.text);
    if (words.length === 0) continue;
    const base = { page, section: section?.slug ?? "", line: lineAt(s.start), words, sentence: s.text, cited: cited(s.start) };
    out.push({ ...base, ...judgeSentence(s.text, normalized, options.accepted) });
  }
  return out;
}
