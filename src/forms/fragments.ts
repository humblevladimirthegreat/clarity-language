/**
 * Fragments on the grammar pages: a backtick span that parses as no word, such as an
 * ending (`-n`) or a series vowel (`ua`), so the respeller (respell.ts) cannot tell from its letters which set it is a
 * member of. Each fragment carries a tag naming its member, which a closed-form retie respells it by (retie.ts).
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
 * one of its members so. Two members are one form when one is `same` as the other whole (transitively, with no
 * `part`), so a spelling shared that way is no ambiguity. A section's sets are the sets every grammar file that
 * judges the page (`prose.judged`) names in a `set` or `notSet` field anywhere in its rows.
 *
 * The tag is an attribute right after the span's closing backticks, `` `-r`{data-form=SET.JOB} ``, or
 * `{data-form=none}` for a fragment that names no form (a letter taught as a sound), or a sequence tag for one that
 * spells two forms in a row (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, src/forms/form-tag.ts),
 * whose parts may be written marks that spell the span's hyphens (`-e-`: the minus, then the exponent-down `e-`). The site renders
 * it as `<code data-form="…">`, so the page reads the same.
 */
import { resolve } from "node:path";

import { invariant } from "../assert.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import { pageSections, sectionAt, type Section } from "../lint/learning-order.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { WordParser } from "./word.js";
import { grammarFile, REPO_ROOT } from "../repo-paths.js";
import { isAgebenRootShape } from "../root-shape.js";
import { lineIndex, transformMarkdown } from "../retie/tokens.js";
import { tagParts } from "./form-tag.js";
import { FORM_TABLES, formsByJob } from "./tables.js";

/** A member as a `"<set>.<job>"` reference: a set name holds dots, a job none. */
export type MemberRef = string;

/** Where a fragment stands, its tag left aside: resolved by one member of its section's sets, or not, and why. */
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
  /** The tag after the span (`parser.ENDINGS.named`, `none`), if any. */
  tag?: string;
  /** The members of the section's sets this spelling names, one per form. */
  candidates: MemberRef[];
  /** Every member of any set this spelling names, one per form. */
  anySet: MemberRef[];
  /** The bucket with the tag left aside. */
  bucket: FragmentBucket;
};

/** Why a fragment or its tag fails the check. */
export type FragmentIssue = { index: number; line: number; span: string; detail: string };

/** The sets a page's sections draw on: by page under the judged rule, and by section's anchors under the cites rule. */
export type SectionSets = (page: string, section: Section, anchors: ReadonlyMap<string, Section>) => ReadonlySet<string>;

const NATIVE_RE = /^(?:[aeoubdgvzmnhwylrx]|th)+$/;
/** A root, alone or after a part-of-speech letter: the shape `lintBareRoots` reads. */
const BARE_ROOT_RE = /^(?:th|[zdbvgwhxy])?([aeou][a-z]+)$/;
/** A fragment's tag, right after its closing backticks: `{data-form=SET.JOB}`. */
const TAG_RE = /^\{data-form=([^\s{}]+)\}/;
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

/** Each member's form: the member it is `same` as, followed to the end, where it names the whole of it. */
function formRoots(): Map<MemberRef, MemberRef> {
  const parent = new Map<MemberRef, MemberRef>();
  const find = (ref: MemberRef): MemberRef => {
    const up = parent.get(ref);
    return up === undefined || up === ref ? ref : find(up);
  };
  for (const table of FORM_TABLES) {
    for (const member of table.members) {
      if (!("same" in member) || member.part !== undefined) continue;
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

/**
 * The members `letters` spells that are one form with `ref`, `ref` first: those `membersSpelled` hides behind it, such
 * as `form.wordMark.hosted` behind `form.letter.lateral`, which a tag may name instead.
 */
export function sameFormMembers(letters: string, ref: MemberRef): MemberRef[] {
  const { byForm, root } = spellingIndex();
  const form = root(ref);
  return [ref, ...(byForm.get(letters) ?? []).filter((other) => other !== ref && root(other) === form)];
}

/** The set of the alphabet's letters, which a one-letter fragment always spells. */
export const LETTER_SET = "form.letter";

export const isLetterRef = (ref: MemberRef): boolean => refSet(ref) === LETTER_SET;

/** The page whose bare letters are root tails, which spell the plain letter and no role letter, ending or digit. */
export const ROOT_TAIL_PAGE = "root-tails.md";

/** The marks that stand before another form in a word, so that the two together may spell a third (`the`, `mx`). */
const LEADING_MARKS: readonly MemberRef[] = ["form.wordMark.reachSeam", "form.wordMark.compoundSeam", "form.wordMark.roleMarker"];
const PLURAL: MemberRef = "form.pluralMark.plural";
const HOSTED: MemberRef = "form.wordMark.hosted";

/** The spelling of a member the inventory holds. */
function spellingOf(ref: MemberRef): string {
  const spelling = memberSpelling(ref);
  invariant(spelling !== undefined, `fragments: ${ref} names no member of a spelling set`);
  return spelling;
}

/** Two forms in a row that spell `letters`: a leading mark and a member, or a member and the plural. */
function markSequences(letters: string): MemberRef[] {
  const out: MemberRef[] = [];
  /** The member a part names: a mark or a series vowel hidden behind its letter, else the first that is no letter. */
  const part = (piece: string): MemberRef | undefined => {
    const members = membersSpelled(piece);
    return hiddenMembers(piece)[0] ?? members.find((ref) => !isLetterRef(ref)) ?? members[0];
  };
  for (const mark of LEADING_MARKS) {
    const spelling = spellingOf(mark);
    if (!letters.startsWith(spelling)) continue;
    const rest = part(letters.slice(spelling.length));
    if (rest !== undefined) out.push(`${mark}+${rest}`);
  }
  const plural = spellingOf(PLURAL);
  if (letters.endsWith(plural)) {
    const head = part(letters.slice(0, -plural.length));
    if (head !== undefined) out.push(`${head}+${PLURAL}`);
  }
  return out;
}

/**
 * The members one form with a letter `letters` spells, the letter left out: a seam, the plural, the role marker, the
 * hosted `l`, or a single series vowel. `membersSpelled` keeps the letter for them all, so a rule that sets the letter
 * aside never weighs them.
 */
export function hiddenMembers(letters: string): MemberRef[] {
  return membersSpelled(letters)
    .filter(isLetterRef)
    .flatMap((ref) => sameFormMembers(letters, ref))
    .filter((ref) => !isLetterRef(ref));
}

/**
 * What a fragment on `page` may spell that no rule weighs, so that only its sentence says which it is: a member hidden
 * behind the letter ({@link hiddenMembers}), two forms in a row that spell a third (`the`, the reach seam and a series
 * vowel, beside the group separator), or on {@link ROOT_TAIL_PAGE} the plain letters of a root's tail. Empty for a
 * fragment with no such reading, and for `-l`, since a hosted `l` stands after its letter and never ends a word.
 */
export function secondReadings(fragment: Pick<Fragment, "span" | "letters">, page: string): string[] {
  const { span, letters } = fragment;
  const hidden = span.startsWith("-") && letters === spellingOf(HOSTED) ? [] : hiddenMembers(letters);
  if (hidden.length > 0) return hidden;
  if (letters.length > 1) {
    const sequences = markSequences(letters);
    if (sequences.length > 0) return sequences;
  }
  if (page !== ROOT_TAIL_PAGE || span.startsWith("-")) return [];
  const plain = [...letters.matchAll(/th|./g)].map(([letter]) => membersSpelled(letter).find(isLetterRef));
  invariant(plain.every((ref) => ref !== undefined), `fragments: ${letters} holds a letter ${LETTER_SET} does not spell`);
  return [plain.join("+")];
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
export function fragmentLetters(span: string, parser?: WordParser): string | undefined {
  if (/\s/.test(span.trim())) return undefined;
  const token = span.trim();
  const letters = token.replace(/^-/, "").replace(/-$/, "");
  if (!NATIVE_RE.test(letters)) return undefined;
  if (token === letters && tryParseWord(token, parser)) return undefined;
  if (isBareRoot(letters)) return undefined;
  return letters;
}

/** Whether a token's letters are native ones only, whatever digits and marks stand among them: `b_#22,7l`, never `npm`. */
export function hasNativeLetters(token: string): boolean {
  return NATIVE_RE.test(token.replace(/[^\p{L}]/gu, ""));
}

/** Whether `letters` are a root's shape, alone or after a role letter (`ogoze`, `thago`), which no closed set holds. */
export function isBareRoot(letters: string): boolean {
  const root = BARE_ROOT_RE.exec(letters)?.[1];
  return root !== undefined && isAgebenRootShape(root);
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

/** The tag right after a span whose text ends at `end` (its closing backticks follow), and where the tag starts. */
export function tagAfter(text: string, end: number): { tag: string; at: number } | undefined {
  let close = end;
  while (text[close] === "`") close += 1;
  const m = TAG_RE.exec(text.slice(close, close + 200));
  return m ? { tag: m[1]!, at: close } : undefined;
}

/** A member's spelling in the tree's inventory, by its `"<set>.<job>"` reference; undefined when it names none. */
export function memberSpelling(ref: MemberRef): string | undefined {
  return spellingIndex().refs.get(ref);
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
    const tag = tagAfter(text, span.index + span.text.length)?.tag;
    out.push({
      span: span.text,
      letters,
      index: span.index,
      line: lines(span.index),
      section: section.slug,
      summary: span.summary,
      ...(tag !== undefined ? { tag } : {}),
      candidates,
      anySet,
      bucket,
    });
  }
  return out;
}

/**
 * What a tag's parts, joined in order, must spell on a fragment: its letters, or the span as written when the joined
 * spelling holds a `-`, which only a written mark's member spells (the minus and the exponent-down mark of `-e-`).
 */
export function joinTarget(joined: string, span: string, letters: string): string {
  return joined.includes("-") ? span.trim() : letters;
}

/**
 * What is wrong with a tag on a fragment whose letters are `letters` (written as `span`), or undefined: a part that
 * names no member, a literal part that is no native letters, a tag of literal parts alone (it names no form, so it is
 * `none`), or parts whose spellings joined in order are not the letters ({@link joinTarget}).
 */
export function tagProblem(tag: string, letters: string, span: string = letters): string | undefined {
  const parts = tagParts(tag);
  if (parts.length === 0) return undefined;
  let joined = "";
  for (const part of parts) {
    if ("literal" in part) {
      if (!NATIVE_RE.test(part.literal)) return `data-form=${tag}: the literal part '${part.literal}' is no native letters`;
      joined += part.literal;
      continue;
    }
    const form = memberSpelling(part.ref);
    if (form === undefined) return parts.length === 1 ? `data-form=${tag} names no member of a spelling set` : `data-form=${tag}: ${part.ref} names no member of a spelling set`;
    joined += form;
  }
  if (parts.every((part) => "literal" in part)) return `data-form=${tag} names no member; a fragment that names no form is tagged none`;
  const target = joinTarget(joined, span, letters);
  if (joined !== target) return `data-form=${tag} is spelled ${joined}, not ${target}`;
  return undefined;
}

/**
 * Whether the page at `path` (from the repo root, or absolute) is the stage page its file name stands for. A family
 * file judges a page by its name, which a Claritish lesson or a cheat sheet may share with a stage page: only
 * the stage page takes the sets of the files that judge the name.
 */
export function isNamedPage(path: string): boolean {
  const page = path.replaceAll("\\", "/").split("/").at(-1)!;
  return grammarFile(page) === resolve(REPO_ROOT, path);
}

/** What the check's message for an untagged fragment names: the tagger, and its hand-tag mode. */
export const TAGGER_HINT = "tag it with npm run forms -- --tag-fragments --write, or by hand with --tag-fragments --apply FILE";

/**
 * The fragment check on one page (`path` from the repo root, or absolute): a fragment with no tag (the tagger and its
 * candidates named, its section's first), a tag that names no member, and a fragment spelled otherwise than its tag's
 * member, or a sequence tag whose parts joined are. A page is judged by its path ({@link isNamedPage}): one that only
 * shares a stage page's name takes no section sets, so its candidates are any set's.
 */
export function fragmentIssues(text: string, path: string, rule: SectionSets = judgedSets()): FragmentIssue[] {
  const page = path.replaceAll("\\", "/").split("/").at(-1)!;
  const sets: SectionSets = isNamedPage(path) ? rule : () => new Set();
  const issues: FragmentIssue[] = [];
  for (const fragment of pageFragments(text, page, sets)) {
    const at = { index: fragment.index, line: fragment.line, span: fragment.span };
    if (fragment.tag !== undefined) {
      const problem = tagProblem(fragment.tag, fragment.letters, fragment.span);
      if (problem) issues.push({ ...at, detail: problem });
      continue;
    }
    const candidates = fragment.candidates.length > 0 ? fragment.candidates : fragment.anySet;
    const which = candidates.length > 0 ? `candidates ${candidates.map((ref) => `{data-form=${ref}}`).join(", ")}` : "it spells no member: {data-form=none}";
    issues.push({ ...at, detail: `fragment ${fragment.span} has no tag: ${TAGGER_HINT}; ${which}` });
  }
  return issues;
}
