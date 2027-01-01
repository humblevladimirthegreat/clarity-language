/**
 * The game's voice: every Ageben line it shows starts as a morph gloss, is spelled by gloss-inverse,
 * and is parsed (one tree, lexicon roots) before it is shown, as doc examples are at build time.
 * Fixed lines arrive spelled from the build ([build.ts](./build.ts)); generated lines are spelled here,
 * with the index grown one root at a time.
 */
import { classify, type ClassifyTables } from "../parse/classify.js";
import { GlossSpellError } from "../forms/gloss-assemble.js";
import { glossToAgeben, indexRootForms, seriesGlossIndex, type GlossIndex } from "../parse/gloss-inverse.js";
import { morphGlossFor } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import type { Ending, LexWord, ParseResult } from "../parse/types.js";
import { memberSpelling } from "../forms/set-jobs.js";
import { parseWords } from "../forms/word.js";
import { checkLine, closed } from "../interpret/reply.js";
import type { Spoken } from "./types.js";
import { frontText, type LeafFront } from "../forms/leaf-front.js";

export type Voice = {
  /** Spell a gloss, parse it, and list what reading it needs; undefined when it does not spell or parses two ways. */
  say(gloss: string, english: string): Spoken | undefined;
  /** The gloss of one word: front + root + ending (`z-←book` for the subject, the book root, `r`), with no front a citation. */
  leaf(front: LeafFront | undefined, root: string, ending: Ending): string;
  /** Make the index spell `root` (callers that build glosses from labels, such as a typed gloss). */
  learn(root: string): void;
  index: GlossIndex;
};

/** Content roots a line uses (for gating): each word's stem roots, and the host of a mid-word `x` word. */
export function lineRoots(result: ParseResult): string[] {
  const roots = new Set<string>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(visit);
    const word = value as Partial<LexWord>;
    if (typeof word.raw === "string" && word.family) {
      if (word.family.kind === "content") word.family.roots.forEach((r) => roots.add(r));
      if (word.family.kind === "x") [...word.family.leftRoots, ...(word.family.rightRoots ?? [])].forEach((r) => roots.add(r));
    }
    for (const [key, child] of Object.entries(value)) if (key !== "antecedent" && key !== "resolve") visit(child);
  };
  visit(result.utterances);
  return [...roots];
}

/**
 * Words the lexicon does not know (reading `unknown`). Browser-safe: unlike parse/lexicon-check.ts it does
 * not look inside written spans, which the engine cannot read yet anyway.
 */
export function unknownWordsIn(result: ParseResult): string[] {
  const found = new Set<string>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) return value.forEach(visit);
    const word = value as Partial<LexWord>;
    if (typeof word.raw === "string" && word.reading === "unknown" && word.family?.kind !== "foreign" && word.family?.kind !== "writingSpan") found.add(word.raw);
    for (const child of Object.values(value)) visit(child);
  };
  visit(result.utterances);
  return [...found];
}

/** What reading a line needs, and the words in it the lexicon does not know. */
export type LineUse = { constructions: string[]; roots: string[]; unknown: string[] };

/**
 * What a line needs that does not parse alone (a short reply, fill-ask-jobs.md#short-replies), read after `before`: what
 * the two parse to together, less what `before` needs by itself. Throws the parser's rejection when they do not parse.
 */
export function readAfter(before: string, ageben: string, tables: ClassifyTables): LineUse {
  const use = (text: string): LineUse => {
    const result = parseWithTables(text, tables, { constructions: true, afterSentence: true });
    return { constructions: result.constructions ?? [], roots: lineRoots(result), unknown: unknownWordsIn(result) };
  };
  if (!before) return use(ageben);
  const both = use(`${before} ${ageben}`);
  const had = use(before);
  const added = (key: keyof LineUse) => both[key].filter((each) => !had[key].includes(each));
  return { constructions: added("constructions"), roots: added("roots"), unknown: added("unknown") };
}

/** A line the game is about to show, with what reading it needs; undefined unless it reads one way. */
function spoken(ageben: string, gloss: string, english: string, tables: ClassifyTables): Spoken | undefined {
  const check = checkLine(ageben, tables);
  if (!check.ok) return undefined;
  return { ageben, gloss, english, constructions: check.result.constructions ?? [], roots: lineRoots(check.result) };
}

export function createVoice(tables: ClassifyTables, spelled: Record<string, string> = {}): Voice {
  const index = seriesGlossIndex(tables);
  const indexed = new Set<string>();
  const learn = (root: string) => {
    if (indexed.has(root)) return;
    indexed.add(root);
    indexRootForms(index, root, tables);
  };
  // A game says the same words and lines again and again, so each is read once. A line that didn't spell is tried again: the index grows.
  const leaves = new Map<string, string>();
  const lines = new Map<string, Spoken>();
  return {
    index,
    learn,
    leaf(front, root, ending) {
      const key = `${front ?? ""} ${root} ${ending}`;
      let leaf = leaves.get(key);
      if (leaf === undefined) {
        learn(root);
        const surface = `${front ? frontText(front) : ""}${root}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)}`;
        const words = parseWords(surface, tables.wordParser, tables.inventory);
        if (words.length !== 1) throw new Error(`not one word: ${surface}`);
        leaf = morphGlossFor(classify(words[0]!, tables), tables, {});
        leaves.set(key, leaf);
      }
      return leaf;
    },
    say(gloss, english) {
      const had = lines.get(gloss);
      if (had) return { ...had, english };
      let ageben = spelled[gloss];
      if (ageben === undefined) {
        try {
          ageben = glossToAgeben(gloss, tables, index);
        } catch (error) {
          // fallback: a line whose gloss no Ageben form spells yet is not said (the caller falls back to another line); any other throw is a bug
          if (error instanceof GlossSpellError) return undefined;
          throw error;
        }
      }
      const line = spoken(closed(ageben), gloss, english, tables);
      if (line) lines.set(gloss, line);
      return line;
    },
  };
}
