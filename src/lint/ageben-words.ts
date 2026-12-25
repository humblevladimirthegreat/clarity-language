/** The word-level `lint:ageben` check: each code word of a doc page must parse as a word and use lexicon roots. It never parses a sentence. */

import { ENGLISH_IN_CODE } from "../english-in-code.js";
import type { FormInventory } from "../forms/inventory.js";
import { type ClassifyTables, knownLexiconRoots, classifiedShape, unknownLexiconContentRoots, missingAbstractSense, classify, lexiconContentRoots } from "../parse/classify.js";
import { peelWordChunk } from "../parse/peel.js";
import { wholeStem } from "../forms/word-reads.js";
import { endingPattern, PLAIN_ENDINGS } from "../forms/word-endings.js";
import { tryParseWord, isParseRejection } from "../parse/try-parse.js";
import { parseWord, WordParseError } from "../forms/word.js";
import { forEachMarkdownCodeToken } from "../retie/tokens.js";
import { isAgebenRootShape } from "../root-shape.js";
import { ENDING } from "../grammar/jobs.generated.js";

export type AgebenLintKind = "parse" | "unknown-root";

export type AgebenLintIssue = {
  token: string;
  index: number;
  kind: AgebenLintKind;
  detail: string;
};

/** Letters, digits, and morph glyphs that can appear in a spelled Ageben word. */
const WORD_CHAR_RE = /^[aeouhtwdjybgzmnvlrx0-9+\-#_.,=@~^%±[\]{}()]+$/;

const TEACHING_GLOSS_RE = /^(?:th|[zdbvgwhxy])-(?:[a-z@]+$|[<[{(])/;

/** Mid-word x family fragments (`x`, `xa`, `ax`), not full words. */
const X_FRAGMENT_RE = /^[aeou]?x[aeou]?$/;

const POS = "zdbvgwhxy";

const BRACKET_PAIRS = [
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
  ["<", ">"],
] as const;

/** Same peel as retie ([peel.ts](../parse/peel.ts)). */
export const peelLintChunk = peelWordChunk;

function withoutForeignPayloads(core: string): string {
  return core.replace(/<[^>]*>/g, "");
}

function unmatchedBrackets(core: string): boolean {
  for (const [open, close] of BRACKET_PAIRS) {
    let depth = 0;
    for (const ch of core) {
      if (ch === open) depth += 1;
      else if (ch === close) {
        depth -= 1;
        if (depth < 0) return true;
      }
    }
    if (depth !== 0) return true;
  }
  return false;
}

function hasMorphGlyph(core: string): boolean {
  return /[x<>[\]{}+#_%]/.test(core);
}

/** PoS + published-shaped root, no ending — lemma citation like `thegera`. */
function prefixedBareRoot(core: string): string | null {
  if (core.length < 4) return null;
  const posLen = core.startsWith("th") ? 2 : POS.includes(core[0]!) ? 1 : 0;
  if (posLen === 0) return null;
  const rest = core.slice(posLen);
  if (isAgebenRootShape(rest) && rest.length >= 3) return rest;
  return null;
}

/**
 * Worth reporting a parse failure: morph glyphs, or PoS/citation + CV body + ending.
 * English in backticks (`and`, `would`, `dog`) does not match.
 */
/** `j` standing where `y` would make a native word (`jal`, `agaja`). Payloads `<…>` keep their own spelling. */
function nativeJIsAgeben(core: string): boolean {
  if (!withoutForeignPayloads(core).includes("j")) return false;
  const asY = core.replace(/<[^>]*>|j/g, (m) => (m === "j" ? "y" : m));
  if (tryParseWord(asY) !== undefined) return true;
  return looksLikeFullSpelledWord(asY) || isAgebenRootShape(asY);
}

/** Roots with an ending, a plural `-x` or none after it, as a word with a role letter or a citation spells them. */
const wordBody = (): string => `[aeou](?:[hwdybgzmnvlr][aeou])+${endingPattern([...PLAIN_ENDINGS, ENDING.nameInstance])}x?`;

export function looksLikeFullSpelledWord(core: string): boolean {
  if (unmatchedBrackets(core)) return false;
  if (/^(?:th|[zdbvgwhxy])[+#_]$/.test(core)) return false;
  if (hasMorphGlyph(core)) return true;
  return new RegExp(`^(?:th|[zdbvgwhxy])?${wordBody()}$`).test(core);
}

/** Full-word candidate: skip fragments, IPA, slash PoS, teaching glosses, placeholders. */
export function isAgebenLintCandidate(core: string): boolean {
  if (!core) return false;
  if (core.includes("/")) return false;
  if (core.startsWith("-")) return false;
  if (core === "gl-" || core === "bl-") return false;
  if (core.includes("…") || core.includes("...")) return false;
  if (TEACHING_GLOSS_RE.test(core)) return false;
  if (X_FRAGMENT_RE.test(core)) return false;
  if (ENGLISH_IN_CODE.has(core)) return false;
  if (unmatchedBrackets(core)) return false;
  const stripped = withoutForeignPayloads(core);
  if (/[A-Z]/.test(stripped)) return false;
  if (!WORD_CHAR_RE.test(stripped)) return false;
  if (!/^(?:th|[zdbvgwhxyjaeou])/.test(core)) return false; // leading j still enters, so the j lint can reject it
  return true;
}

export function lintAgebenToken(
  core: string,
  tables: ClassifyTables,
  known: ReadonlySet<string> = knownLexiconRoots(tables),
  resumeStems: ReadonlySet<string> = new Set(),
): { kind: AgebenLintKind; detail: string } | null {
  if (!isAgebenLintCandidate(core)) {
    return null;
  }
  if (nativeJIsAgeben(core)) {
    return { kind: "parse", detail: "`j` is not a letter; write `y`" };
  }

  if (isAgebenRootShape(core) && core.length >= 3) {
    if (!known.has(core)) {
      return { kind: "unknown-root", detail: `not in the lexicon: ${core}` };
    }
    return null;
  }

  const prefixed = prefixedBareRoot(core);
  if (prefixed) {
    if (!known.has(prefixed)) {
      return { kind: "unknown-root", detail: `not in the lexicon: ${prefixed}` };
    }
    return null;
  }

  let word;
  try {
    word = classifiedShape(parseWord(core, tables.wordParser), tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    if (!looksLikeFullSpelledWord(core)) {
      return null;
    }
    const detail = error instanceof WordParseError ? error.message : String(error);
    return { kind: "parse", detail };
  }

  // A resume (-r) of a stem outside the lexicon is fine when its antecedent appears earlier in the block.
  const missing = unknownLexiconContentRoots(word, known, tables.inventory).filter(
    (root) => !(word.ending === ENDING.resume && resumeStems.has(root)),
  );
  if (missing.length > 0) {
    return { kind: "unknown-root", detail: `not in the lexicon: ${missing.join(", ")}` };
  }
  const noAbstract = missingAbstractSense(word, tables);
  if (noAbstract && !hasOverlay(word, tables)) {
    return { kind: "unknown-root", detail: `-m on a root with no abstract sense: ${noAbstract}` };
  }
  return null;
}

export function lintAgebenMarkdown(text: string, tables: ClassifyTables): AgebenLintIssue[] {
  const known = knownLexiconRoots(tables);
  const issues: AgebenLintIssue[] = [];

  let currentBlock = -1;
  let resumeStems = new Set<string>();

  forEachMarkdownCodeToken(text, ({ chunk, index, block }) => {
    if (block !== currentBlock) {
      currentBlock = block;
      resumeStems = new Set();
    }
    const { prefix, core } = peelLintChunk(chunk);
    if (!core) {
      return;
    }
    const hit = lintAgebenToken(core, tables, known, resumeStems);
    collectResumeStems(core, known, resumeStems, tables.inventory);
    if (!hit) {
      return;
    }
    issues.push({
      token: core,
      index: index + prefix.length,
      kind: hit.kind,
      detail: hit.detail,
    });
  });

  // HTML <code> spans are not markdown code; check their words too.
  for (const match of text.matchAll(HTML_CODE_RE)) {
    const base = match.index! + "<code>".length;
    const htmlStems = new Set<string>();
    for (const chunk of match[1]!.matchAll(/\S+/g)) {
      const { prefix, core } = peelLintChunk(decodeEntities(chunk[0]));
      if (!core) continue;
      const hit = lintAgebenToken(core, tables, known, htmlStems);
      collectResumeStems(core, known, htmlStems, tables.inventory);
      if (hit) issues.push({ token: core, index: base + chunk.index! + prefix.length, ...hit });
    }
  }

  return issues;
}

export function hasOverlay(word: Parameters<typeof classify>[0], tables: ClassifyTables): boolean {
  return classify(word, tables).overlay !== undefined;
}

/** Whole stems (`owogala` of `vowogalal`) a later **-r** in the block can resume ([pronouns.md](docs/grammar/pronouns.md#resume-r)). */
export function collectResumeStems(core: string, known: ReadonlySet<string>, into: Set<string>, inventory: FormInventory): void {
  if (!isAgebenLintCandidate(core)) return;
  const word = tryParseWord(core);
  if (!word) return;
  const roots = lexiconContentRoots(word, known, inventory);
  if (roots.length > 0 && roots.every((root) => known.has(root))) into.add(wholeStem(word, inventory));
}

export const HTML_CODE_RE = /<code>([\s\S]*?)<\/code>/g;

export function decodeEntities(text: string): string {
  return text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
}
