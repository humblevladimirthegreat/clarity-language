/**
 * Turns utterance text into the Chevrotain token stream the sentence parser reads: it splits the text into words and
 * surface atoms (tone marks, island edges, end marks), parses and classifies the words, and lays each as a token.
 */

import { defaultFormInventory, type FormInventory, formOfJob, membersByJob, perInventory } from "../forms/inventory.js";
import type { MorphWord } from "./types.js";
import { classifyAll, markSameRoleWords, type ClassifyTables } from "./classify.js";
import { lowerNative, toneRunLength, writingSpanEnd } from "./span-scan.js";
import {
  lexWordToToken,
  surfaceAtomToToken,
  type SurfaceAtom,
} from "./tokens.js";
import type { IToken } from "chevrotain";
import type { LexWord, PunctKind } from "./types.js";
import { parseWordStream, type WordParser } from "./word.js";

/** One piece of a split utterance: a word's text, an island edge `{` / `}`, a tone mark, or an end mark. */
export type TokenizeSegment =
  | { kind: "word"; text: string; /** Where the word starts in the text as given, before trimming. */ start: number }
  | { kind: "islandEdge"; open: boolean; /** A role letter written against the brace, with no space (`z{`, `}z`). */ letter?: string }
  | { kind: "tone"; mark: string; attached: boolean }
  | { kind: "punct"; punct: PunctKind };

function peelTrailingPunct(raw: string): { word: string; punct?: PunctKind } {
  const last = raw.slice(-1);
  if (last === "." || last === "?" || last === "!") {
    const word = raw.slice(0, -1);
    if (!word) {
      return {
        word: "",
        punct: last === "." ? "period" : last === "?" ? "qmark" : "bang",
      };
    }
    return {
      word,
      punct: last === "." ? "period" : last === "?" ? "qmark" : "bang",
    };
  }
  return { word: raw };
}

/**
 * The words that are a role letter alone, as one written against an island's brace is, in an inventory: each role
 * letter (`form.roleLetter`) and the left-bound `gl-` (the adjective's letter, then the hosted mark).
 */
const loneRoleLetters = perInventory((inventory): ReadonlySet<string> => {
  const adjective = formOfJob(inventory, "form.roleLetter", "adjective") + formOfJob(inventory, "form.wordMark", "hosted");
  return new Set([...Object.values(membersByJob(inventory, "form.roleLetter")), adjective]);
});

/** Split utterance text into Peggy words and peeled surface atoms, its role letters and spans as `inventory` spells them. */
export function segmentUtterance(text: string, inventory: FormInventory = defaultFormInventory()): TokenizeSegment[] { // default inventory: a caller that names none reads the tree's words
  const roleLetter = loneRoleLetters(inventory);
  const trimmed = lowerNative(text.trim());
  if (!trimmed) return [];
  const lead = text.length - text.trimStart().length; // the whitespace `trim` drops: word starts are offsets into `text`

  const segments: TokenizeSegment[] = [];
  let i = 0;
  let end = -1;
  while (i < trimmed.length) {
    while (i < trimmed.length && /\s/.test(trimmed[i]!)) i += 1;
    if (i >= trimmed.length) break;

    // Where the last segment ended is where this one starts: the two are written with no space between.
    const last = segments.at(-1);
    const glued = last !== undefined && i === end;
    if (trimmed[i] === "{" || trimmed[i] === "}") {
      const open = trimmed[i] === "{";
      const letter = open && glued && last.kind === "word" && roleLetter.has(last.text) ? last.text : undefined;
      segments.push({ kind: "islandEdge", open, ...(letter ? { letter } : {}) });
      i += 1;
      end = i;
      continue;
    }

    // Tone mark: prosody token. Read the whole run so a stack (`!?`) reaches enforce whole.
    const tone = toneRunLength(trimmed, i);
    if (tone) {
      const next = trimmed[i + tone];
      segments.push({ kind: "tone", mark: trimmed.slice(i, i + tone), attached: next !== undefined && !/\s/.test(next) });
      i += tone;
      end = i;
      continue;
    }

    const spanEnd = writingSpanEnd(trimmed, i, inventory);
    if (spanEnd !== undefined) {
      segments.push({ kind: "word", text: trimmed.slice(i, spanEnd), start: lead + i });
      i = spanEnd;
      end = i;
      continue;
    }

    let j = i;
    while (j < trimmed.length && !/\s/.test(trimmed[j]!) && trimmed[j] !== "{" && trimmed[j] !== "}") {
      j += 1;
    }
    const { word, punct } = peelTrailingPunct(trimmed.slice(i, j));
    if (glued && last.kind === "islandEdge" && !last.open && roleLetter.has(word)) last.letter = word;
    if (word) segments.push({ kind: "word", text: word, start: lead + i });
    if (punct) segments.push({ kind: "punct", punct });
    i = j;
    end = i;
  }

  return segments;
}

function parseMorphWords(segments: TokenizeSegment[], parser: WordParser): MorphWord[] {
  const wordTexts = segments
    .filter((s): s is Extract<TokenizeSegment, { kind: "word" }> => s.kind === "word")
    .map((s) => s.text);
  return parseWordStream(wordTexts, parser);
}

/** Each word segment's sentence, counted by the end marks before it. */
export function sentenceIndexes(segments: TokenizeSegment[]): number[] {
  const out: number[] = [];
  let sentence = 0;
  for (const segment of segments) {
    if (segment.kind === "word") out.push(sentence);
    else if (segment.kind === "punct") sentence += 1;
  }
  return out;
}

/**
 * The token stream for utterance text: each word parsed and classified against `tables` (a listed citation in a
 * clause read as a same-role word), with tone marks, island edges and end marks as their own tokens.
 */
export function tokenizeUtterance(text: string, tables: ClassifyTables): IToken[] {
  const segments = segmentUtterance(text, tables.inventory);
  const morphWords = parseMorphWords(segments, tables.wordParser);
  const classified = markSameRoleWords(classifyAll(morphWords, tables), sentenceIndexes(segments), tables);

  const tokens: IToken[] = [];
  let morphIndex = 0;
  let offset = 0;

  for (const segment of segments) {
    if (segment.kind === "word") {
      const word = classified[morphIndex++];
      if (!word) throw new Error(`Missing classified word for ${segment.text}`);
      tokens.push(lexWordToToken(word, offset, tables.inventory));
      offset += word.raw.length;
      continue;
    }

    if (segment.kind === "tone") {
      const atom: SurfaceAtom = { kind: "tone", mark: segment.mark, attached: segment.attached };
      tokens.push(surfaceAtomToToken(atom, offset));
      offset += segment.mark.length;
      continue;
    }

    if (segment.kind === "islandEdge") {
      const atom: SurfaceAtom = { kind: "islandEdge", open: segment.open };
      tokens.push(surfaceAtomToToken(atom, offset));
      offset += 1;
      continue;
    }

    const atom: SurfaceAtom = { kind: "punct", punct: segment.punct };
    tokens.push(surfaceAtomToToken(atom, offset));
    offset += 1;
  }

  return tokens;
}

/** Tokens for already classified words, with offsets as if one space separated each word. */
export function tokensFromLexWords(words: LexWord[], inventory: FormInventory): IToken[] {
  let offset = 0;
  return words.map((word) => {
    const token = lexWordToToken(word, offset, inventory);
    offset += word.raw.length + 1;
    return token;
  });
}

/** A token for one end mark (`.`, `?` or `!`) at `offset`. */
export function punctToken(punct: PunctKind, offset = 0): IToken {
  const atom: SurfaceAtom = { kind: "punct", punct };
  return surfaceAtomToToken(atom, offset);
}
