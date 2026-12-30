/**
 * The `lint:ageben` checks on the Ageben in doc pages: each code word must parse and use lexicon roots,
 * each code span must parse as its class (sentence, phrase, template, fragment), and bare roots and
 * native-looking opaque payloads are listed so a retie does not leave them stale.
 */

import {
  classifiedShape,
  classify,
  type ClassifyTables,
} from "../parse/classify.js";
import { toneRunLength } from "../forms/span-scan.js";
import { wordConstructions } from "../parse/construction-trace.js";
import { corpusParse } from "../parse/corpus-parse.js";
import { parseWithTables } from "../parse/parse-core.js";
import { visitResult } from "../parse/ast-walk.js";
import type { LexWord, ParseResult } from "../parse/types.js";
import { classifyTokenBranch } from "../parse/tokens.js";
import { parseWord } from "../forms/word.js";
import { actWordJob } from "../forms/word-codes.js";
import { isParseRejection, unlessRejected } from "../parse/try-parse.js";
import { traceFragment, traceTemplate, TraceError } from "./template-trace.js";
import { fixPromptRanges } from "./practice-items.js";
import { forEachMarkdownCodeSpan, type MarkdownCodeSpan } from "../retie/tokens.js";
import { isAgebenRootShape } from "../root-shape.js";
import { isAgebenLintCandidate, peelLintChunk, looksLikeFullSpelledWord, decodeEntities, HTML_CODE_RE } from "./ageben-words.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";
import { asSpelling } from "../forms/spelling.js";
import { memberText } from "../forms/set-jobs.js";

/**
 * Whole-span checks ([grammar-docs.md § Marking Ageben](../../docs/meta/grammar-docs.md#marking-ageben)).
 *
 * Every code span gets exactly one class, and no class skips silently:
 * - **sentence**: ends in `.` / `?` / `!` and starts with an Ageben word → must parse as a sentence.
 * - **phrase**: two or more words, all Ageben-shaped, no final mark → must parse (or be marked a fragment). A phrase of
 *   act and polar words alone, with no body (`yal yel`), names the run rather than saying it: a mention, checked as
 *   words only ({@link isActWordMention}).
 * - **template**: has `…` / `...` or an all-caps placeholder (`A am B`, `DIR th ANCHOR`) → slots are filled
 *   with sample words and it must parse ([template-trace.ts](template-trace.ts)).
 * - **word**: one word → the per-word lint ({@link lintAgebenMarkdown}) covers it.
 * - **english**: no Ageben-shaped word at all (placeholders alone, like `ROOT` or `NUM`, count as English).
 * - **marked-fragment**: `<!-- lint: fragment -->` right before the span → parsed with context supplied
 *   around it. `<!-- lint: skip -->` is not allowed.
 * - **marked-error**: `<!-- lint: error -->` right before the wrong form in a **Fix it** prompt
 *   ([practice-items.ts](practice-items.ts)) → need not parse, and its constructions are not used.
 *   Anywhere else the marker fails.
 * - **marked-moved**: `<!-- lint: moved -->` right before a sentence that leaves its act's default order on purpose
 *   → checked like any sentence, with no word-order warning ([word-order.ts](word-order.ts)). It fails on a span that is
 *   not a sentence; the docs lint also fails it on a sentence already in default order.
 * Anything else (Ageben and non-Ageben words mixed, no final mark) is **unclassified** and fails.
 * Fenced blocks need an info string: `ageben` (each line is checked like a span) or `text` (notation,
 * not Ageben: a line that reads as an Ageben phrase or sentence fails).
 */
export type AgebenSpanClass =
  | "sentence"
  | "phrase"
  | "template"
  | "word"
  | "english"
  | "marked-fragment"
  | "marked-error"
  | "marked-moved"
  | "text-fence";

/**
 * Why a span fails the whole-span lint: its class did not parse (`sentence`, `phrase`, `template`,
 * `fragment`), it mixes Ageben and other words, it has an unhosted join, or a fence or marker is wrong.
 */
export type AgebenSpanIssueKind =
  | "sentence"
  | "phrase"
  | "template"
  | "fragment"
  | "unclassified"
  | "unhosted-join"
  | "unmarked-fence"
  | "ageben-in-text-fence"
  | "bad-marker";

export type AgebenSpanIssue = {
  text: string;
  index: number;
  kind: AgebenSpanIssueKind;
  detail: string;
};

export type AgebenSpanStats = Record<AgebenSpanClass, number>;

export function emptySpanStats(): AgebenSpanStats {
  return {
    sentence: 0,
    phrase: 0,
    template: 0,
    word: 0,
    english: 0,
    "marked-fragment": 0,
    "marked-error": 0,
    "marked-moved": 0,
    "text-fence": 0,
  };
}

export const LINT_MARKER_RE = /^lint:\s*(\S+)$/;
const SPAN_NEUTRAL = new Set(["|"]);
const PLACEHOLDER_RE = /^[A-Z][A-Z0-9₀-₉]*$/;

export function spanWords(text: string): string[] {
  return text
    .split(/\s+/)
    // A free-standing tone mark (`%`, `?!`) is prosody, not a word.
    .filter((chunk) => chunk && toneRunLength(chunk, 0) !== chunk.length)
    .map((chunk) => peelLintChunk(chunk.replace(/<[^>]*>/g, "<>").replace(/[[\](){}]/g, "")).core)
    .filter((core) => core && !SPAN_NEUTRAL.has(core));
}

/** Class of one span (or one line of an `ageben` fence), before parsing. */
export function classifyAgebenSpan(text: string): AgebenSpanClass | "unclassified" {
  const trimmed = text.trim();
  const words = spanWords(trimmed);
  if (words.length === 0) return "english";
  const ageben = words.filter(isAgebenLintCandidate);
  if (/[.?!]$/.test(trimmed) && isAgebenLintCandidate(words[0]!)) return "sentence";
  if (/…|\.\.\./.test(trimmed) || words.some((w) => PLACEHOLDER_RE.test(w))) {
    // Placeholders alone (`ROOT`, `NUM`, `…`) name a slot, with no Ageben to trace.
    const rest = trimmed.replace(/…|\.\.\.|[A-Z][A-Z0-9₀-₉]*/g, "");
    return /[a-z]/.test(rest) ? "template" : "english";
  }
  if (ageben.length === 0) return "english";
  if (words.length === 1) return "word";
  if (ageben.length === words.length) return "phrase";
  return "unclassified";
}

/** Receives each construction ID a span exercises, with the span's offset in the page and its text. */
export type ConstructionSink = (id: string, index: number, text?: string) => void;

function parseSpan(text: string, index: number, tables: ClassifyTables, used?: ConstructionSink): ParseResult | string {
  try {
    const result = used ? corpusParse(text.trim(), tables) : parseWithTables(text.trim(), tables);
    for (const id of result.constructions ?? []) used!(id, index, text.trim());
    return result;
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return error.message.split("\n")[0]!;
  }
}

const HOST_POS = new Set<Pos>([ROLE.adjective, ROLE.adverb, ROLE.stance]);

/**
 * A plain `/b/` join with no items right after a `/ɡ/`, `/h/`, or `/th/` word (`hewom bar`). It parses as the verb's
 * recipient, but it is nearly always a slip for the host's complement (`hewom blar`, clause.md#extra-nouns), so an
 * example that means the recipient puts it elsewhere in the clause.
 */
export function unhostedJoins(result: ParseResult): { host: LexWord; join: LexWord }[] {
  const byAt = new Map<number, LexWord>();
  const index = (word: LexWord) => word.at !== undefined && byAt.set(word.at, word);
  // A host can parse as a join on its own (`gan bar` read alone), so joins count as hosts too.
  visitResult(result, { word: index, join: index });
  const out: { host: LexWord; join: LexWord }[] = [];
  visitResult(result, {
    join(join, site) {
      if (site.kind !== "np" || site.index !== 0 || site.coord.parts[0]!.items.length > 0) return;
      if (join.pos !== ROLE.extraNoun || join.bl || join.at === undefined) return;
      const host = byAt.get(join.at - 1);
      if (host?.pos && HOST_POS.has(host.pos) && !host.bl) out.push({ host, join });
    },
  });
  return out;
}

/**
 * A period-less run of act and polar words with no body (`yal yel`, `yel yul`): a page names the pair, it does not say
 * it, so the span is checked as words only. A run with a final period is a sentence and parses (`yal yel.` is refused,
 * `actNoBody`).
 */
export function isActWordMention(text: string, tables: ClassifyTables): boolean {
  const trimmed = text.trim();
  if (/[.?!]$/.test(trimmed)) return false;
  const words = spanWords(trimmed);
  return words.length > 1 && words.every((word) => actWordJob(asSpelling(word), tables.inventory) !== undefined);
}

/** Receives each sentence span that parses, with its parse; `moved` when it follows `<!-- lint: moved -->`. */
export type SentenceSink = (text: string, index: number, result: ParseResult, moved?: boolean) => void;

function lintSpanText(
  text: string,
  index: number,
  tables: ClassifyTables,
  stats: AgebenSpanStats,
  issues: AgebenSpanIssue[],
  used?: ConstructionSink,
  sentences?: SentenceSink,
): void {
  const cls = classifyAgebenSpan(text);
  if (cls === "unclassified") {
    issues.push({
      text,
      index,
      kind: "unclassified",
      detail: "mixes Ageben and other words; fix it, or mark it <!-- lint: fragment -->",
    });
    return;
  }
  stats[cls] += 1;
  if (cls === "word" && used) addWordSpanConstructions(text, index, tables, used);
  if (cls === "template") {
    lintTraced(text, index, "template", () => traceTemplate(text, tables), issues, used);
    return;
  }
  if (cls !== "sentence" && cls !== "phrase") return;
  if (cls === "phrase" && isActWordMention(text, tables)) {
    for (const word of spanWords(text)) for (const id of wordSpanConstructions(word, tables)) used?.(id, index, text.trim());
    return;
  }
  const parsed = parseSpan(text, index, tables, used);
  if (typeof parsed !== "string") {
    if (cls === "sentence") sentences?.(text.trim(), index, parsed);
    for (const { host, join } of unhostedJoins(parsed)) {
      issues.push({
        text,
        index,
        kind: "unhosted-join",
        detail: `\`${join.raw}\` right after \`${host.raw}\` is the recipient, not its complement; write \`${memberText("form.roleLetter", ROLE.extraNoun)}${memberText("form.wordMark", "hosted")}${join.raw.slice(1)}\` to complete \`${host.raw}\`, or move a recipient elsewhere in the clause`,
      });
    }
    return;
  }
  const failure = parsed;
  issues.push({
    text,
    index,
    kind: cls,
    detail:
      cls === "phrase"
        ? `${failure}; if this is an intentional fragment, mark it <!-- lint: fragment -->`
        : failure,
  });
}

/** A template or fragment: traced by filling in around it; fails when no filling parses. */
function lintTraced(
  text: string,
  index: number,
  kind: "template" | "fragment",
  trace: () => string[],
  issues: AgebenSpanIssue[],
  used?: ConstructionSink,
): void {
  try {
    for (const id of trace()) used?.(id, index, text.trim());
  } catch (error) {
    if (!(error instanceof TraceError)) throw error;
    issues.push({ text, index, kind, detail: error.message });
  }
}

/** A single-word span exercises its word-level and slot constructions (`word.*`, `token.*`); empty when it does not parse. */
export function wordSpanConstructions(text: string, tables: ClassifyTables): string[] {
  const { core } = peelLintChunk(text.trim());
  if (!isAgebenLintCandidate(core)) return [];
  // A word that does not parse exercises nothing here: the per-word lint reports it.
  const word = unlessRejected(() => classify(parseWord(core, tables.wordParser), tables));
  if (!word) return [];
  return [`token.${classifyTokenBranch(word).branch}`, ...wordConstructions(word)];
}

function addWordSpanConstructions(text: string, index: number, tables: ClassifyTables, used: ConstructionSink): void {
  for (const id of wordSpanConstructions(text, tables)) used(id, index, text.trim());
}

/** How {@link walkAgebenSpans} hands out a page's code spans. */
export type AgebenSpanVisitor = {
  /** Span text the lint checks as Ageben: inline spans, `ageben` fence lines, and `<code>` bodies. */
  text: (text: string, index: number) => void;
  /** A span preceded by a `<!-- lint: … -->` marker (`marker` is the text after `lint:`, or undefined if malformed). */
  marked?: (span: MarkdownCodeSpan, marker: string | undefined) => void;
  /**
   * A span preceded by `<!-- lint: moved -->`: an ordinary example placed out of default order on purpose. Without
   * this visitor it goes to `text` like any other span.
   */
  moved?: (text: string, index: number) => void;
  /** A fence with a non-`ageben` info string. */
  otherFence?: (span: MarkdownCodeSpan) => void;
  /** A fence with no info string. */
  unmarkedFence?: (span: MarkdownCodeSpan) => void;
};

/** Walk a page's code spans the way the docs lint reads them. */
export function walkAgebenSpans(text: string, visit: AgebenSpanVisitor): void {
  forEachMarkdownCodeSpan(text, (span) => {
    if (span.marker?.startsWith("lint:")) {
      const marker = LINT_MARKER_RE.exec(span.marker)?.[1];
      if (marker === "moved" && span.kind !== "fence") (visit.moved ?? visit.text)(span.text, span.index);
      else visit.marked?.(span, marker);
      return;
    }
    if (span.kind === "fence") {
      const info = span.info.split(/\s+/)[0] ?? "";
      if (info === "ageben") {
        let offset = 0;
        for (const line of span.text.split("\n")) {
          if (line.trim()) visit.text(line, span.index + offset);
          offset += line.length + 1;
        }
      } else if (info) {
        visit.otherFence?.(span);
      } else {
        visit.unmarkedFence?.(span);
      }
      return;
    }
    // A table cell writes `|` as `\|`, and Ageben has no backslash, so an inline span reads it as the `|` it shows.
    visit.text(span.text.replaceAll("\\|", "|"), span.index);
  });

  // HTML <code> (used where a span holds `<…>`, which Vue would read as a tag).
  for (const match of text.matchAll(HTML_CODE_RE)) {
    visit.text(decodeEntities(match[1]!), match.index! + "<code>".length);
  }
}

/**
 * Lint code spans. When `used` is given, it receives the construction IDs
 * ([the row registry](../grammar/registry.ts)) the page's examples exercise; `sentences` receives each sentence
 * that parses.
 */
export function lintAgebenSpans(
  text: string,
  tables: ClassifyTables,
  stats: AgebenSpanStats = emptySpanStats(),
  used?: ConstructionSink,
  sentences?: SentenceSink,
): AgebenSpanIssue[] {
  const issues: AgebenSpanIssue[] = [];
  let fixPrompts: { start: number; end: number }[] | undefined;

  walkAgebenSpans(text, {
    text: (body, index) => lintSpanText(body, index, tables, stats, issues, used, sentences),
    moved: (body, index) => {
      if (classifyAgebenSpan(body) === "sentence") {
        stats["marked-moved"] += 1;
        const sink: SentenceSink | undefined = sentences && ((t, i, r) => sentences(t, i, r, true));
        lintSpanText(body, index, tables, stats, issues, used, sink);
      } else {
        issues.push({
          text: body,
          index,
          kind: "bad-marker",
          detail: "<!-- lint: moved --> is only for a sentence that leaves its act's default order on purpose",
        });
      }
    },
    marked: (span, marker) => {
      if (marker === "fragment") {
        stats["marked-fragment"] += 1;
        lintTraced(span.text, span.index, "fragment", () => traceFragment(span.text, tables), issues, used);
      } else if (marker === "error") {
        fixPrompts ??= fixPromptRanges(text);
        if (fixPrompts.some((r) => span.index >= r.start && span.index < r.end)) {
          stats["marked-error"] += 1;
        } else {
          issues.push({
            text: span.text,
            index: span.index,
            kind: "bad-marker",
            detail: "<!-- lint: error --> is only for the wrong form in a Fix it prompt of a ### Practice checkpoint",
          });
        }
      } else if (marker === "skip") {
        issues.push({
          text: span.text,
          index: span.index,
          kind: "bad-marker",
          detail: "<!-- lint: skip --> is not allowed; make the span parse, or write it another way",
        });
      } else {
        issues.push({ text: span.text, index: span.index, kind: "bad-marker", detail: `unknown marker: ${span.marker}` });
      }
    },
    otherFence: (span) => {
      stats["text-fence"] += 1;
      let offset = 0;
      for (const line of span.text.split("\n")) {
        const cls = line.trim() ? classifyAgebenSpan(line) : "english";
        if (cls === "sentence" || cls === "phrase") {
          issues.push({
            text: line,
            index: span.index + offset,
            kind: "ageben-in-text-fence",
            detail: "reads as Ageben; put it in an ```ageben fence",
          });
        }
        offset += line.length + 1;
      }
    },
    unmarkedFence: (span) => {
      issues.push({
        text: span.text.split("\n")[0] ?? "",
        index: span.index,
        kind: "unmarked-fence",
        detail: "fenced block needs an info string: ```ageben (checked) or ```text (not Ageben)",
      });
    },
  });

  return issues;
}

export type BareRootIssue = { text: string; index: number; root: string };

/**
 * A code span naming a root with no ending (`eze`, or PoS + root `theha`) reads as English to
 * the span lint, so a respelled root would go stale unseen. The root must be published (or a
 * listed compound stem). Single vowels after `th` are the sake / reach seam, not roots.
 */
export function lintBareRoots(text: string, tables: ClassifyTables): BareRootIssue[] {
  const issues: BareRootIssue[] = [];
  walkAgebenSpans(text, {
    text: (span, index) => {
      const m = /^(?:th|[zdbvgwhxy])?([aeou][a-z]+)$/.exec(span.trim());
      const root = m?.[1];
      if (!root || !isAgebenRootShape(root)) return;
      if (tables.published.has(root) || tables.compounds.has(root)) return;
      issues.push({ text: span.trim(), index, root });
    },
  });
  return issues;
}

export type NativeOpaqueIssue = { text: string; index: number; payload: string };

/** One word of an opaque payload spelled like Ageben: a root shape, or a word that parses. */
function readsAsAgebenWord(word: string, tables: ClassifyTables): boolean {
  if (!/^[a-z]+$/.test(word) || !isAgebenLintCandidate(word)) return false;
  if (isAgebenRootShape(word) || looksLikeFullSpelledWord(word)) return true;
  return unlessRejected(() => classifiedShape(parseWord(word, tables.wordParser), tables)) !== undefined;
}

/**
 * An opaque `<…>` payload is foreign text ([spans.md](../../docs/grammar/spans.md#loans)), so a retie never
 * moves it. A payload spelled like Ageben would go stale unseen: Ageben goes in a cite `[…]`.
 */
export function lintNativeOpaque(text: string, tables: ClassifyTables): NativeOpaqueIssue[] {
  const issues: NativeOpaqueIssue[] = [];
  walkAgebenSpans(text, {
    text: (span, index) => {
      for (const match of span.matchAll(/<([^<>\n]+)>/g)) {
        const words = match[1]!.split(/\s+/).map((w) => w.replace(/[.,?!]+$/, "")).filter(Boolean);
        if (words.length > 0 && words.every((w) => readsAsAgebenWord(w, tables))) {
          issues.push({ text: span.trim(), index, payload: match[1]! });
        }
      }
    },
  });
  return issues;
}
