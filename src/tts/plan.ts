import { defaultFormInventory } from "../forms/inventory.js";
import { parse as peggyParse, SyntaxError as PeggySyntaxError } from "../generated/word-parser.js";
import { segmentUtterance, type TokenizeSegment } from "../parse/tokenize.js";
import type { MorphWord, PunctKind } from "../parse/types.js";
import { tryParseWord } from "../parse/try-parse.js";
import {
  isNativeSurface,
  toPhonemeWord,
  wordIpaPhones,
  type PhonemeWord,
} from "./phonemes.js";
import { numberWordToSpeechStressed } from "./numbers.js";
import { expandWritingSpan } from "./spans.js";
import { assertNever } from "../assert.js";
import { ENDING } from "../parse/ending-jobs.js";
import { POLAR_GROUP } from "../parse/construction-sets.js";
import { ROLE } from "../parse/role-jobs.js";

export type SkipReason = "foreign" | "writing" | "punct" | "error" | "shorthand";

export type BoundaryTag =
  | "period"
  | "qmark"
  | "bang"
  | "softM"
  | "xContinue"
  | "yTurn"
  | "islandEnter"
  | "islandExit";

export type SpeechToken =
  | { kind: "word"; raw: string; stress?: number[] }
  | { kind: "boundary"; tag: BoundaryTag; raw: string }
  | { kind: "skip"; raw: string; reason: SkipReason };

export type SpeechPlan = {
  tokens: SpeechToken[];
  spoken: string[];
  skipped: { raw: string; reason: SkipReason }[];
};

export type PhonemePlan = {
  words: PhonemeWord[];
  skipped: { raw: string; reason: SkipReason }[];
  /** Word-spaced IPA phoneme stream for a synthesizer (no syllable dots; boundary punctuation kept). */
  ipaPhonemes: string;
};

type FramingRole = "force" | "polar" | "vocative" | "linker" | "clauseJoin" | "hook" | "ordinary";

type SpeechSegment =
  | { kind: "word"; word: MorphWord }
  | { kind: "error"; raw: string }
  | { kind: "punct"; punct: PunctKind }
  | { kind: "islandEdge" };

function isNumberWord(word: MorphWord): boolean {
  const family = word.family;
  return family.kind === "number";
}

function classifyFramingRole(word: MorphWord): FramingRole {
  const { family, pos } = word;

  if (family.kind === "hook") return "hook";

  if (pos === ROLE.act) {
    if (family.kind === "joinMarker") {
      return Object.hasOwn(POLAR_GROUP, family.series) ? "polar" : "force";
    }
    return "vocative";
  }

  if (pos === ROLE.joiner) {
    if (family.kind === "content") return "linker";
    if (family.kind === "joinMarker") return "clauseJoin";
  }

  return "ordinary";
}

function isSoftFramingWord(word: MorphWord): boolean {
  const role = classifyFramingRole(word);
  return (role === "force" || role === "polar") && word.ending === ENDING.abstract;
}

export function expandWordToTokens(word: MorphWord): SpeechToken[] {
  const family = word.family;

  if (family.kind === "writingSpan") {
    return expandWritingSpan(word, expandWordToTokens);
  }

  if (family.kind === "foreign") {
    return [{ kind: "skip", raw: word.raw, reason: "foreign" }];
  }

  if (isNumberWord(word)) {
    const spoken = numberWordToSpeechStressed(word);
    return [{ kind: "word", raw: spoken.raw, stress: spoken.stress }];
  }

  if (!isNativeSurface(word.raw)) {
    return [{ kind: "skip", raw: word.raw, reason: "shorthand" }];
  }

  return [{ kind: "word", raw: word.raw }];
}

/** Batch whitespace-split chunks and parse with Peggy `words` (same as sentence tokenize). */
function speechSegmentsFromText(text: string): SpeechSegment[] {
  // default inventory: the text spoken is the tree's
  const raw = segmentUtterance(text, defaultFormInventory());
  const out: SpeechSegment[] = [];
  let wordBatch: string[] = [];

  function flushWords(): void {
    if (wordBatch.length === 0) return;
    const joined = wordBatch.join(" ");
    try {
      const parsed = peggyParse(joined, { startRule: "words" }) as MorphWord[];
      for (const word of parsed) out.push({ kind: "word", word });
    } catch (error) {
      // A batch the word grammar rejects is reparsed word by word, so only the rejected words become error skips.
      if (!(error instanceof PeggySyntaxError)) throw error;
      for (const text of wordBatch) out.push(wordSegment(text));
    }
    wordBatch = [];
  }

  for (const segment of raw) {
    if (segment.kind === "word") {
      wordBatch.push(segment.text);
      continue;
    }
    // Tone marks are prosody only: nothing to speak.
    if (segment.kind === "tone") continue;
    flushWords();
    if (segment.kind === "punct") out.push({ kind: "punct", punct: segment.punct });
    else out.push({ kind: "islandEdge" });
  }
  flushWords();
  return out;
}

function tokenizeSegmentsToSpeechSegments(segments: TokenizeSegment[]): SpeechSegment[] {
  const out: SpeechSegment[] = [];

  for (const segment of segments) {
    if (segment.kind === "tone") continue;
    if (segment.kind === "punct") {
      out.push({ kind: "punct", punct: segment.punct });
      continue;
    }
    if (segment.kind === "islandEdge") {
      out.push({ kind: "islandEdge" });
      continue;
    }
    out.push(wordSegment(segment.text));
  }

  return out;
}

/** A word segment, or an error segment (reported as an `error` skip) when the word grammar rejects the word. */
function wordSegment(text: string): SpeechSegment {
  const word = tryParseWord(text);
  return word ? { kind: "word", word } : { kind: "error", raw: text };
}

function speechTokensFromSegments(segments: SpeechSegment[]): SpeechToken[] {
  const tokens: SpeechToken[] = [];
  let softBodyPunct = false;
  let afterBodyEnd = false;
  let islandOpen = false;

  for (const segment of segments) {
    if (segment.kind === "punct") {
      const tag: BoundaryTag = softBodyPunct && segment.punct === "period" ? "softM" : segment.punct;
      tokens.push({ kind: "boundary", tag, raw: boundaryRaw(tag) });
      softBodyPunct = false;
      afterBodyEnd = true;
      continue;
    }

    if (segment.kind === "islandEdge") {
      if (!islandOpen) {
        tokens.push({ kind: "boundary", tag: "islandEnter", raw: "{" });
        islandOpen = true;
      } else {
        tokens.push({ kind: "boundary", tag: "islandExit", raw: "}" });
        islandOpen = false;
      }
      continue;
    }

    if (segment.kind === "error") {
      tokens.push({ kind: "skip", raw: segment.raw, reason: "error" });
      continue;
    }

    const role = classifyFramingRole(segment.word);

    if (role === "linker" || role === "clauseJoin") {
      tokens.push({ kind: "boundary", tag: "xContinue", raw: "" });
    } else if (afterBodyEnd && (role === "force" || role === "polar" || role === "vocative")) {
      tokens.push({ kind: "boundary", tag: "yTurn", raw: "" });
    }

    afterBodyEnd = false;

    if (isSoftFramingWord(segment.word)) {
      softBodyPunct = true;
    }

    tokens.push(...expandWordToTokens(segment.word));
  }

  return tokens;
}

export function toSpeech(segments: TokenizeSegment[]): SpeechToken[] {
  return speechTokensFromSegments(tokenizeSegmentsToSpeechSegments(segments));
}

export function toSpeechText(text: string): SpeechToken[] {
  return speechTokensFromSegments(speechSegmentsFromText(text));
}

function buildPlan(tokens: SpeechToken[]): SpeechPlan {
  return {
    tokens,
    spoken: tokens.filter((t): t is { kind: "word"; raw: string } => t.kind === "word").map((t) => t.raw),
    skipped: tokens.filter((t): t is { kind: "skip"; raw: string; reason: SkipReason } => t.kind === "skip"),
  };
}

export function previewSpeech(text: string): SpeechPlan {
  return buildPlan(toSpeechText(text));
}

function boundaryToPhoneme(tag: BoundaryTag): string {
  switch (tag) {
    case "qmark":
      return "?";
    case "bang":
      return "!";
    case "softM":
      return ",";
    case "xContinue":
    case "islandEnter":
    case "islandExit":
      return ",";
    case "yTurn":
      return "...";
    case "period":
      return ".";
    default:
      return assertNever(tag, "boundary tag");
  }
}

export function toPhonemes(plan: SpeechPlan): PhonemePlan {
  const words: PhonemeWord[] = [];
  const parts: IpaPart[] = [];
  let islandDepth = 0;

  for (const token of plan.tokens) {
    if (token.kind === "word") {
      const phoneme = toPhonemeWord(token.raw, token.stress);
      words.push(phoneme);
      parts.push({ word: phoneme, inIsland: islandDepth > 0 });
      continue;
    }

    if (token.kind === "boundary") {
      if (token.tag === "islandEnter") islandDepth++;
      else if (token.tag === "islandExit") islandDepth = Math.max(0, islandDepth - 1);
      parts.push({ punct: boundaryToPhoneme(token.tag) });
    }
  }

  return {
    words,
    skipped: plan.skipped,
    ipaPhonemes: renderIpaPhonemes(parts),
  };
}

type IpaPart = { word: PhonemeWord; inIsland: boolean; punct?: undefined } | { punct: string; word?: undefined };

/** Join word IPA with spaces; punctuation appended without extra spaces. */
export function renderIpaPhonemes(parts: IpaPart[]): string {
  if (parts.length === 0) return "";
  const chunks: string[] = [];
  let wordRun: string[] = [];
  let runInIsland = false;

  function flushWords(): void {
    if (wordRun.length === 0) return;
    chunks.push(wordRun.join(" "));
    wordRun = [];
  }

  for (const part of parts) {
    if (part.punct !== undefined) {
      flushWords();
      chunks.push(part.punct);
      continue;
    }

    if (wordRun.length > 0 && part.inIsland !== runInIsland) {
      flushWords();
    }

    runInIsland = part.inIsland;
    wordRun.push(wordIpaPhones(part.word));
  }

  flushWords();
  return chunks.join("");
}

export function previewPhonemes(text: string): PhonemePlan {
  return toPhonemes(previewSpeech(text));
}

function boundaryRaw(tag: BoundaryTag): string {
  return boundaryToPhoneme(tag);
}

export function skipLabel(reason: SkipReason): string {
  switch (reason) {
    case "foreign":
      return "foreign surface — not Ageben phonology";
    case "writing":
      return "writing-only span";
    case "shorthand":
      return "unexpanded writing shorthand";
    case "punct":
      return "punctuation";
    case "error":
      return "unparsed token";
  }
}
