/**
 * Fragments on the grammar pages: a backtick span that parses as no word, such as an
 * ending (`-n`) or a series vowel (`ua`), so the respeller (respell.ts) cannot tell from its letters which set it is a
 * member of. A fragment resolves by its section's sets; one that does not takes a mark naming its member.
 *
 * What counts as a fragment, and why:
 * - **Inline code spans only.** An `ageben` fence holds one sentence per line, which the docs lint parses whole, and a
 *   `text` fence is notation, so no fence line is a fragment.
 * - **One token.** A span of two or more tokens is a phrase, sentence or template, which the docs lint parses as one,
 *   or a span marked `<!-- lint: fragment -->`, which it traces in context; one mark names one member, so it can tie
 *   only a one-token span.
 * - **Native letters only**, after one leading and one trailing `-` are stripped: `a e o u b d g v z m n h w y l r x`
 *   and `th`, lowercase. Uppercase (`ROOT`), digits, `#`, `/th/`, IPA, `{member}` templates, `…` and any other mark
 *   make the span English or notation, which a retie does not respell.
 * - **Parses as no word.** A span that `tryParseWord` reads (`al`, `yol`) is a word, and the respeller respells it by
 *   its parse. A span with a `-` never parses, so `-al` is a fragment though `al` is a word.
 * - **No bare root.** Letters of a root's shape, alone or after a part-of-speech letter (`ogoze`, `thago`), name a
 *   root, which the lexicon retie respells and `lintBareRoots` (lint/ageben-docs.ts) checks; no closed set holds it.
 * - **Spans after a `<!-- lint: … -->` marker are skipped**: the docs lint owns them (a marked fragment is a mixed
 *   span it traces, a marked error a wrong form on purpose).
 * - **Generated blocks are skipped** (`<!-- generated: … -->` to `<!-- /generated -->`, and the `grammar-rows`
 *   comment): they are written again from rows and data.
 * - **Agent summaries count**, flagged `summary`: a retie respells a summary as its page's prose.
 *
 * A fragment's letters are a member's spelling when a form table (`FORM_TABLES`) or a data set (`DATA_FORMS`) spells
 * one of its members so. Two members are one form when one is `same` as the other (transitively) with no `drop` or
 * `dropStart`, so a spelling shared that way is no ambiguity. A section's sets are the sets every grammar file that
 * judges the page (`prose.judged`) names in a `set` or `notSet` field anywhere in its rows.
 *
 * The mark is `<!-- form: <set>.<job> -->` right after the span on the same line, or `<!-- form: none -->` for letters
 * that are no member's spelling (a letter or an onset named in prose).
 */
import { GRAMMAR_FILES } from "../grammar/index.js";
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import { pageSections, sectionAt, type Section } from "../lint/learning-order.js";
import { tryParseWord } from "../parse/try-parse.js";
import { isAgebenRootShape } from "../root-shape.js";
import { lineIndex, transformMarkdown } from "../retie/tokens.js";
import { FORM_TABLES, formsByJob } from "./tables.js";

/** A member as a `"<set>.<job>"` reference: a set name holds dots, a job none. */
export type MemberRef = string;

/** Where an unmarked fragment stands: resolved by one member of its section's sets, or not, and why. */
export type FragmentBucket = "resolved" | "ambiguous" | "other-set" | "no-set";

/** One fragment on a page. */
export type Fragment = {
  /** The span as written (`-n`). */
  span: string;
  /** Its letters, one leading and one trailing `-` stripped (`n`). */
  letters: string;
  /** Offset of the span's text in the page. */
  index: number;
  line: number;
  /** The slug of the heading the span sits under (`""` before the first). */
  section: string;
  /** In an agent summary. */
  summary: boolean;
  /** The mark after the span (`parser.ENDINGS.named`, `none`), if any. */
  mark?: string;
  /** The members of the section's sets this spelling names, one per form. */
  candidates: MemberRef[];
  /** Every member of any set this spelling names, one per form. */
  anySet: MemberRef[];
  /** The bucket with the mark left aside. */
  bucket: FragmentBucket;
};

/** Why a fragment or a mark fails the check. */
export type FragmentIssue = { index: number; line: number; span: string; detail: string };

/** The sets a page's sections draw on: by page under the judged rule, and by section's anchors under the cites rule. */
export type SectionSets = (page: string, section: Section, anchors: ReadonlyMap<string, Section>) => ReadonlySet<string>;

const NATIVE_RE = /^(?:[aeoubdgvzmnhwylrx]|th)+$/;
/** A root, alone or after a part-of-speech letter: the shape `lintBareRoots` reads. */
const BARE_ROOT_RE = /^(?:th|[zdbvgwhxy])?([aeou][a-z]+)$/;
const MARK_RE = /^[ \t]*<!--\s*form:\s*(\S+)\s*-->/;
const MARK_ANYWHERE_RE = /<!--\s*form:\s*(\S*)\s*-->/g;
const GENERATED_RE = /<!-- generated:[^]*?<!-- \/generated -->/g;
const SUMMARY_RE = /<!--\s*Agent summary:[^]*?-->/g;

type Spelling = { ref: MemberRef; form: string };

function spellings(): Spelling[] {
  const out: Spelling[] = [];
  for (const table of FORM_TABLES) {
    for (const [job, form] of Object.entries(formsByJob(table))) out.push({ ref: `${table.name}.${job}`, form });
  }
  for (const [set, jobs] of Object.entries(DATA_FORMS)) {
    for (const [job, form] of Object.entries(jobs)) out.push({ ref: `${set}.${job}`, form });
  }
  return out;
}

/** Each member's form: the member it is `same` as, followed to the end, where no `drop` or `dropStart` cuts it. */
function formRoots(): Map<MemberRef, MemberRef> {
  const parent = new Map<MemberRef, MemberRef>();
  const find = (ref: MemberRef): MemberRef => {
    const up = parent.get(ref);
    return up === undefined || up === ref ? ref : find(up);
  };
  for (const table of FORM_TABLES) {
    for (const member of table.members) {
      if (!("same" in member) || member.drop !== undefined || member.dropStart !== undefined) continue;
      const a = find(`${table.name}.${member.job}`);
      const b = find(member.same);
      if (a !== b) parent.set(a, b);
    }
  }
  const roots = new Map<MemberRef, MemberRef>();
  for (const ref of parent.keys()) roots.set(ref, find(ref));
  return roots;
}

let cache: { byForm: Map<string, MemberRef[]>; root: (ref: MemberRef) => MemberRef; refs: Map<MemberRef, string> } | undefined;

function spellingIndex() {
  if (cache) return cache;
  const byForm = new Map<string, MemberRef[]>();
  const refs = new Map<MemberRef, string>();
  for (const { ref, form } of spellings()) {
    byForm.set(form, [...(byForm.get(form) ?? []), ref]);
    refs.set(ref, form);
  }
  const roots = formRoots();
  cache = { byForm, root: (ref) => roots.get(ref) ?? ref, refs };
  return cache;
}

/** The set of a `"<set>.<job>"` reference. */
export function refSet(ref: MemberRef): string {
  return ref.slice(0, ref.lastIndexOf("."));
}

/** The members `letters` spells, in `sets` when given, one per form (the first of each form's members kept). */
export function membersSpelled(letters: string, sets?: ReadonlySet<string>): MemberRef[] {
  const { byForm, root } = spellingIndex();
  const seen = new Set<MemberRef>();
  const out: MemberRef[] = [];
  for (const ref of byForm.get(letters) ?? []) {
    if (sets && !sets.has(refSet(ref))) continue;
    const form = root(ref);
    if (seen.has(form)) continue;
    seen.add(form);
    out.push(ref);
  }
  return out;
}

/** Every set name a value names in a `set` or `notSet` field, at any depth. */
function setsNamed(value: unknown, out: Set<string>): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) setsNamed(item, out);
  } else if (value && typeof value === "object") {
    for (const [key, field] of Object.entries(value)) {
      if ((key === "set" || key === "notSet") && typeof field === "string") out.add(field);
      else setsNamed(field, out);
    }
  }
  return out;
}

/** The judged rule: a page's sets are those every file judging it names. */
export function judgedSets(files: readonly GrammarFile[] = GRAMMAR_FILES): SectionSets {
  const byPage = new Map<string, Set<string>>();
  for (const file of files) {
    const named = setsNamed({ ...file, prose: undefined, summaries: undefined }, new Set());
    for (const page of file.prose?.judged ?? []) {
      const sets = byPage.get(page) ?? new Set<string>();
      for (const set of named) sets.add(set);
      byPage.set(page, sets);
    }
  }
  return (page) => byPage.get(page) ?? new Set();
}

/**
 * The cites rule, for comparison: a section's sets are those named by the rows (any object with a `cite` or `cites`)
 * whose cites land in it or in a section it sits under.
 */
export function citedSets(files: readonly GrammarFile[] = GRAMMAR_FILES): SectionSets {
  const byAnchor = new Map<string, Set<string>>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (!value || typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    const cites = [record["cite"], record["cites"]].flat().filter((c): c is { anchor: string } => !!c && typeof c === "object" && typeof (c as { anchor?: unknown }).anchor === "string");
    if (cites.length > 0) {
      const named = setsNamed(record, new Set());
      for (const { anchor } of cites) {
        const sets = byAnchor.get(anchor) ?? new Set<string>();
        for (const set of named) sets.add(set);
        byAnchor.set(anchor, sets);
      }
    }
    for (const field of Object.values(record)) walk(field);
  };
  for (const file of files) walk({ ...file, prose: undefined, summaries: undefined });
  return (page, section, anchors) => {
    const out = new Set<string>();
    for (const [anchor, sets] of byAnchor) {
      const [citedPage, id] = anchor.split("#");
      if (citedPage !== page || id === undefined) continue;
      const at = anchors.get(id);
      if (at && at.offset <= section.offset && section.offset < at.end) for (const set of sets) out.add(set);
    }
    return out;
  };
}

function ranges(text: string, re: RegExp): [number, number][] {
  return [...text.matchAll(re)].map((m) => [m.index!, m.index! + m[0].length]);
}

const inside = (spans: readonly [number, number][], at: number) => spans.some(([from, to]) => from <= at && at < to);

/** Whether a span's text is a fragment, and its letters. */
export function fragmentLetters(span: string): string | undefined {
  if (/\s/.test(span.trim())) return undefined;
  const token = span.trim();
  const letters = token.replace(/^-/, "").replace(/-$/, "");
  if (!NATIVE_RE.test(letters)) return undefined;
  if (token === letters && tryParseWord(token)) return undefined;
  const root = BARE_ROOT_RE.exec(letters)?.[1];
  if (root !== undefined && isAgebenRootShape(root)) return undefined;
  return letters;
}

type PageSpan = { text: string; index: number; marker?: string | undefined; summary: boolean };

function inlineSpans(text: string): PageSpan[] {
  const generated = ranges(text, GENERATED_RE);
  const summaries = ranges(text, SUMMARY_RE);
  const out: PageSpan[] = [];
  transformMarkdown(
    text,
    0,
    (code, index, meta) => {
      if (meta.kind === "inline" && !inside(generated, index)) out.push({ text: code, index, marker: meta.marker, summary: inside(summaries, index) });
      return code;
    },
    (prose) => prose,
    { summaries: true },
  );
  return out;
}

/** The mark right after a span whose text ends at `end` (its closing backticks follow). */
function markAfter(text: string, end: number): { mark: string; at: number } | undefined {
  let close = end;
  while (text[close] === "`") close += 1;
  const m = MARK_RE.exec(text.slice(close));
  return m ? { mark: m[1]!, at: close + m[0].indexOf("<!--") } : undefined;
}

/** The fragments of one page (`page` is its file name, `joins.md`), under `rule` (the judged rule by default). */
export function pageFragments(text: string, page: string, rule: SectionSets = judgedSets()): Fragment[] {
  const { sections, anchors } = pageSections(page, text);
  const lines = lineIndex(text);
  const { byForm } = spellingIndex();
  const out: Fragment[] = [];
  for (const span of inlineSpans(text)) {
    if (span.marker?.startsWith("lint:")) continue;
    const letters = fragmentLetters(span.text);
    if (letters === undefined) continue;
    const section = sectionAt(sections, span.index);
    const candidates = membersSpelled(letters, rule(page, section, anchors));
    const anySet = membersSpelled(letters);
    const bucket: FragmentBucket =
      candidates.length === 1 ? "resolved" : candidates.length > 1 ? "ambiguous" : byForm.has(letters) ? "other-set" : "no-set";
    const mark = markAfter(text, span.index + span.text.length)?.mark;
    out.push({
      span: span.text,
      letters,
      index: span.index,
      line: lines(span.index),
      section: section.slug,
      summary: span.summary,
      ...(mark !== undefined ? { mark } : {}),
      candidates,
      anySet,
      bucket,
    });
  }
  return out;
}

/** What is wrong with a mark on a fragment whose letters are `letters`, or undefined. */
function markProblem(mark: string, letters: string): string | undefined {
  const { refs, byForm } = spellingIndex();
  if (mark === "none") return byForm.has(letters) ? `form: none, but ${letters} spells ${byForm.get(letters)!.join(", ")}` : undefined;
  const form = refs.get(mark);
  if (form === undefined) return `form: ${mark} names no member of a spelling set`;
  if (form !== letters) return `form: ${mark} is spelled ${form}, not ${letters}`;
  return undefined;
}

/**
 * The fragment check on one page (`path` ends in its file name): an unmarked fragment that does not resolve by its
 * section's sets, a mark that names no member or one spelled otherwise, and a mark on no fragment.
 */
export function fragmentIssues(text: string, path: string, rule: SectionSets = judgedSets()): FragmentIssue[] {
  const page = path.replaceAll("\\", "/").split("/").at(-1)!;
  const lines = lineIndex(text);
  const issues: FragmentIssue[] = [];
  const usedMarks = new Set<number>();
  for (const fragment of pageFragments(text, page, rule)) {
    const after = markAfter(text, fragment.index + fragment.span.length);
    const at = { index: fragment.index, line: fragment.line, span: fragment.span };
    if (after) {
      usedMarks.add(after.at);
      const problem = markProblem(after.mark, fragment.letters);
      if (problem) issues.push({ ...at, detail: problem });
    } else if (fragment.bucket !== "resolved") {
      const which = fragment.bucket === "ambiguous" ? `fits ${fragment.candidates.join(", ")}` : fragment.bucket === "other-set" ? `fits none of its section's sets (${fragment.anySet.join(", ")})` : "spells no member";
      issues.push({ ...at, detail: `fragment ${fragment.span} does not resolve: ${which}; mark it <!-- form: <set>.<job> -->${fragment.bucket === "no-set" ? " or <!-- form: none -->" : ""}` });
    }
  }
  const generated = ranges(text, GENERATED_RE);
  for (const m of text.matchAll(MARK_ANYWHERE_RE)) {
    if (usedMarks.has(m.index!) || inside(generated, m.index!)) continue;
    issues.push({ index: m.index!, line: lines(m.index!), span: m[0], detail: "a form mark follows no fragment" });
  }
  return issues.sort((a, b) => a.index - b.index);
}
