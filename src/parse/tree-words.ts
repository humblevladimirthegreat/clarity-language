/**
 * Every word a parse tree holds, found by its shape and not by a list of fields: a field a new construction adds is met
 * here with no edit. So it is what the word accounting compares with (interpreter.md#every-word): the text's tokens with
 * the tree ({@link accountTokens}), the tree with the readings (`src/interpret/coverage.ts`), and the tree with the walk
 * the engines share ({@link unwalkedWords}).
 */
import type { IToken } from "chevrotain";

import { invariant } from "../assert.js";
import { isLexWordPayload, type TokenPayload } from "./tokens.js";
import { visitResult } from "./ast-walk.js";
import type { LexWord, ParseResult, Utterance } from "./types.js";

/**
 * Where a word sits in the parse tree: field names from the utterance down, indices dropped (`left.interjections`), with
 * its utterance and the body it is read in (a left edge's words are read with the first body).
 */
export type TreeWord = { word: LexWord; slot: string; utterance: number; body: number };

function isWord(value: unknown): value is LexWord {
  return typeof value === "object" && value !== null && typeof (value as LexWord).raw === "string" && "family" in value && "reading" in value;
}

/** Every `LexWord` in the utterances, once each, in text order, with the first tree slot it sits in. */
export function wordsInTree(utterances: readonly Utterance[]): TreeWord[] {
  const seen = new Map<LexWord, TreeWord>();
  const walk = (value: unknown, path: string, utterance: number, body: number): void => {
    if (value === null || typeof value !== "object") return;
    if (Array.isArray(value)) {
      for (const item of value) walk(item, path, utterance, body);
      return;
    }
    if (isWord(value)) {
      if (!seen.has(value)) seen.set(value, { word: value, slot: path, utterance, body });
      return;
    }
    for (const [name, child] of Object.entries(value)) walk(child, path ? `${path}.${name}` : name, utterance, body);
  };
  utterances.forEach((utterance, i) => {
    const { bodies, ...edge } = utterance;
    walk(edge, "", i, 0);
    bodies.forEach((body, j) => walk(body, "bodies", i, j));
  });
  return [...seen.values()].sort((a, b) => (a.word.at ?? 0) - (b.word.at ?? 0));
}

/** Every `LexWord` a part of the tree holds, once each, in text order: `value` a word, a unit, or a list of either. */
export function wordsUnder(value: unknown): LexWord[] {
  const words = new Set<LexWord>();
  const walk = (one: unknown): void => {
    if (one === null || typeof one !== "object") return;
    if (isWord(one)) words.add(one);
    else for (const child of Object.values(one)) walk(child);
  };
  walk(value);
  return [...words].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
}

/** Adds the place (`at`) of each word under `value` to `held`: {@link wordsInTree} with no slot, for a check that runs on every parse. */
function addPlaces(value: unknown, held: Set<number | undefined>): void {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const item of value) addPlaces(item, held);
  } else if (isWord(value)) held.add(value.at);
  else for (const child of Object.values(value)) addPlaces(child, held);
}

/**
 * Throws when the tree lacks a word the sentence grammar accepted: a builder that lost a word would hand every engine a
 * different sentence from the one written, with nothing to show it. A lost word is a bug in the builder
 * (`sentence-build.ts`), never a rejection of the text (code-layout.md#fail-loudly).
 */
export function accountTokens(tokens: readonly IToken[], utterances: readonly Utterance[]): void {
  const held = new Set<number | undefined>();
  addPlaces(utterances, held);
  const words = tokens.flatMap(({ payload }) => (isLexWordPayload(payload as TokenPayload) ? [payload as LexWord] : []));
  const [lost, ...more] = words.filter((word) => !held.has(word.at));
  invariant(!lost, () => `the tree builder dropped "${lost!.raw}"${more.length ? ` and ${more.length} more` : ""} of "${tokens.map((token) => token.image).join(" ")}" (tree-words.ts)`);
}

/** The words of the tree the shared walk (`ast-walk.ts`) never visits: none, or an engine built on the walk misses them. */
export function unwalkedWords(result: ParseResult): TreeWord[] {
  const walked = new Set<LexWord>();
  const see = (word: LexWord): void => void walked.add(word);
  visitResult(result, { word: see, join: see });
  return wordsInTree(result.utterances).filter(({ word }) => !walked.has(word));
}
