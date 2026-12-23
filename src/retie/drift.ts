/**
 * Checks a retie runs on each page before `--write`: which roots the docs use, bare resumes
 * whose reading changed, and lint findings the retie would add.
 */
import { basename } from "node:path";

import { withLexiconClosedRoots } from "../closed-roots.js";
import { ENGLISH_IN_CODE } from "../english-in-code.js";
import { lintAgebenSpans } from "../lint/ageben-docs.js";
import { lintAgebenMarkdown } from "../lint/ageben-words.js";
import { formatMorphGlossFinding, lintMorphGlossMarkdown } from "../lint/morph-gloss-docs.js";
import { formatNumberSpeechFinding, lintNumberSpeechMarkdown, NUMBER_SPEECH_FILES } from "../lint/number-speech-docs.js";
import { lintRetieFormat } from "../lint/retie-format.js";
import { formatWordBankFinding, lintWordBankMarkdown } from "../lint/word-bank-docs.js";
import { hasClosedOverlay, type ClassifyTables } from "../parse/classify.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { tryParseWord, unlessRejected } from "../parse/try-parse.js";
import { retieCore } from "./rebuild.js";
import { antecedentStemRoots } from "./resume.js";
import { fillSelfFor, type RetieTables } from "./tables.js";
import { forEachMarkdownCodeToken, lineNumberAt, peelChunk } from "./tokens.js";

/** A bare resume whose reading the retie changed: `was` → `reads`, and `keep` restores `was` when some spelling does. */
export type BareResumeDrift = { index: number; from: string; to: string; was: string; reads: string; keep?: string | undefined };

/** Content roots of non-resume words in the docs. */
export function rootsInUse(texts: string[]): Set<string> {
  const roots = new Set<string>();
  for (const text of texts) {
    forEachMarkdownCodeToken(text, ({ chunk }) => {
      const { core } = peelChunk(chunk);
      const word = tryParseWord(core);
      // Not an Ageben word.
      if (!word) return;
      for (const root of antecedentStemRoots(word)) roots.add(root);
    });
  }
  return roots;
}

/**
 * Bare resumes (a code span that is just the word, as in prose) whose reading the retie changed:
 * with no earlier word to bind, a resume reads as its stem's root, and the retie may have made that
 * stem another row's root (`zodogar` ←dog became ←door). A resume inside a sentence is covered by the
 * per-span bind check. Code spans pair up by position: the retie never adds or removes one.
 */
export function bareResumeDrift(
  before: string,
  after: string,
  map: ReadonlyMap<string, string>,
  tables: RetieTables,
  english: ReadonlySet<string>,
  /** English names the follow pass respells (`Azawan` → `Uzuzen`): a resume of the house cast keeps its reading. */
  names: ReadonlyMap<string, string> = new Map(),
): BareResumeDrift[] {
  const renamed = (gloss: string) => gloss.replace(/(?<![A-Za-z])[A-Z][a-z]+(?![A-Za-z])/g, (name) => names.get(name) ?? name);
  const bare = (text: string) => {
    const tokens: { chunk: string; index: number; block: number }[] = [];
    forEachMarkdownCodeToken(text, (token) => tokens.push(token));
    const perBlock = new Map<number, number>();
    for (const token of tokens) perBlock.set(token.block, (perBlock.get(token.block) ?? 0) + 1);
    return new Map(tokens.filter((token) => perBlock.get(token.block) === 1).map((token) => [token.block, token]));
  };
  // A spelling the parser rejects is reported as such; any other failure is a bug and throws.
  const gloss = (core: string, t: ClassifyTables) => unlessRejected(() => morphGlossLine(`${core}.`, t)) ?? "(does not parse)";
  const beforeBare = bare(before);
  const out: BareResumeDrift[] = [];
  for (const [block, token] of bare(after)) {
    const { core } = peelChunk(token.chunk);
    const previous = beforeBare.get(block);
    const from = previous ? peelChunk(previous.chunk).core : "";
    if (!core || !from || english.has(core) || ENGLISH_IN_CODE.has(core)) continue;
    const word = tryParseWord(core);
    if (!word || word.ending !== ENDING.resume || word.family.kind !== "content" || hasClosedOverlay(word, tables.current)) continue;
    const was = gloss(from, tables.old);
    const reads = gloss(core, tables.current);
    // Nothing to keep when the old spelling did not parse (a coined form in a proposal).
    if (renamed(was) === reads || was === "(does not parse)") continue;
    // The spelling that keeps the old reading when that reading was the stem's own root (`zerar` ←ear → `zemar`).
    let keep: string | undefined;
    const old = tryParseWord(from);
    if (old && old.family.kind === "content" && old.family.roots.every((root) => tables.old.published.has(root))) {
      const next = retieCore(from, map);
      if (next && next !== core && gloss(next, tables.current) === was) keep = next;
    }
    out.push({ index: token.index, from, to: core, was, reads, keep });
  }
  return out;
}

/**
 * Respell bare resumes the retie left as they were although their reading moved (`bodor` ←door
 * now reads ←attest): the spelling that keeps the old reading (`boyer`) is the right one, since an
 * unchanged spelling followed nothing. Drifts the retie did respell, or with no such spelling, stay
 * for review.
 */
export function applyResumeKeeps(after: string, drifts: readonly BareResumeDrift[]): { text: string; applied: BareResumeDrift[]; left: BareResumeDrift[] } {
  const applied: BareResumeDrift[] = [];
  const left: BareResumeDrift[] = [];
  let text = after;
  // From the end, so earlier indexes stay valid.
  for (const drift of [...drifts].sort((a, b) => b.index - a.index)) {
    const at = drift.keep && drift.from === drift.to ? text.indexOf(drift.to, drift.index) : -1;
    if (at < 0 || at > drift.index + 4) {
      left.push(drift);
      continue;
    }
    text = text.slice(0, at) + drift.keep! + text.slice(at + drift.to.length);
    applied.push(drift);
  }
  return { text, applied: applied.reverse(), left: left.reverse() };
}

/** Doc-lint findings for one page (same checks as `npm run build`, minus site-wide ones). */
export function lintPage(rel: string, source: string, tables: ClassifyTables): string[] {
  // Template fillers and bank specials spell closed roots as `tables` does (the pre-retie lexicon for a baseline).
  return withLexiconClosedRoots(tables.published, () => lintPageIn(rel, source, tables));
}

function lintPageIn(rel: string, source: string, tables: ClassifyTables): string[] {
  const text = fillSelfFor(source, tables);
  const out: string[] = [];
  for (const issue of lintAgebenMarkdown(text, tables)) {
    out.push(`${rel}:${lineNumberAt(text, issue.index)}  \`${issue.token}\`  ${issue.kind}  (${issue.detail})`);
  }
  for (const issue of lintAgebenSpans(text, tables)) {
    out.push(`${rel}:${lineNumberAt(text, issue.index)}  \`${issue.text}\`  ${issue.kind}  (${issue.detail})`);
  }
  for (const finding of lintMorphGlossMarkdown(text, tables).findings) {
    out.push(formatMorphGlossFinding(rel, finding));
  }
  for (const finding of lintWordBankMarkdown(source, tables)) {
    out.push(formatWordBankFinding(rel, finding));
  }
  for (const finding of lintRetieFormat(text, tables)) {
    out.push(`${rel}:${lineNumberAt(text, finding.index)}  retie-format  (${finding.detail})`);
  }
  // The build checks pronunciation rows on the number pages only.
  if (NUMBER_SPEECH_FILES.includes(basename(rel))) {
    for (const finding of lintNumberSpeechMarkdown(text)) {
      out.push(formatNumberSpeechFinding(rel, finding));
    }
  }
  return out;
}

/**
 * Lint findings a retie adds to a grammar page: the page before the retie against the old
 * lexicon, the page after against the current one.
 * Findings are compared without line numbers, so moved lines are not new.
 */
export function newLintFindings(rel: string, before: string, after: string, old: ClassifyTables, current: ClassifyTables): string[] {
  const key = (finding: string) => finding.replace(/^[^\s]+:\d+\s+/, "").replace(/\s+/g, " ");
  const baseline = new Map<string, number>();
  for (const finding of lintPage(rel, before, old)) {
    baseline.set(key(finding), (baseline.get(key(finding)) ?? 0) + 1);
  }
  return lintPage(rel, after, current).filter((finding) => {
    const left = baseline.get(key(finding)) ?? 0;
    if (left > 0) {
      baseline.set(key(finding), left - 1);
      return false;
    }
    return true;
  });
}
