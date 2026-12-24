/**
 * The mind map's entry (`mind-map.md`): a passage's text and parse to its placed tree. It reads the parse
 * (`readParse`), splits the readings into topic stretches, builds the tree, and lays the link layer onto it. Browser-safe:
 * the caller passes the lexicon tables; nothing here loads them.
 *
 * A passage with a sentence that does not parse still maps: the text is split where the parser counts sentences (each
 * end mark, `sentenceIndexes` in src/forms/tokenize.ts), each sentence is parsed alone to find the ones that fail, and
 * the rest are parsed together, so links between them survive. Each failure is a *doesn't parse* leaf in its place.
 */
import { defaultFormInventory } from "../forms/inventory.js";
import type { LogEntry } from "../interpret/log.js";
import { readParse } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import { topicStretches } from "../interpret/topic-stretches.js";
import type { ClassifyTables } from "../parse/classify.js";
import { morphGlossContexts } from "../parse/morph-gloss.js";
import type { MorphGlossContext } from "../parse/morph-gloss-tables.js";
import { lowerNative } from "../forms/span-scan.js";
import { segmentUtterance } from "../forms/tokenize.js";
import { tryParseWithTables } from "../parse/parse-core.js";
import type { ParseResult } from "../parse/types.js";
import { buildMap } from "./build.js";
import { linkLayer } from "./links.js";
import { placeLinks } from "./place.js";
import type { Badge, MapNode } from "./types.js";

export type { Badge, Bracket, BuiltMap, CrossLink, MapNode, MapStretch, Source } from "./types.js";

type Unparsed = { at: number; text: string };

/**
 * The passage's mind map. With `parsed`, its tree as read; without it, the text is parsed with `tables` (once when it
 * parses), and a sentence that fails is a *doesn't parse* leaf before the sentence after it. Without `parsed` or
 * `tables` nothing can be read: the root holds each sentence as such a leaf.
 */
export function mindMap(text: string, parsed: ParseResult | undefined, options: { tables?: ClassifyTables } = {}): MapNode {
  const { tables } = options;
  if (parsed) return place(text, parsed, [], tables);
  if (!tables) return buildMap([], sentences(text).map((s) => ({ at: 0, text: s }))).root;
  const whole = tryParseWithTables(text, tables);
  if (whole) return place(text, whole, [], tables);

  // Each sentence alone: a failure becomes a leaf; the rest are parsed together, in text order.
  const alone = sentences(text).map((s) => ({ text: s, result: tryParseWithTables(s, tables) }));
  const join = (list: typeof alone): string => list.map((s) => s.text).join(" ");
  let kept = alone.filter((s) => s.result);
  let rest = kept.length ? tryParseWithTables(join(kept), tables) : undefined;
  if (kept.length && !rest) {
    // Sentences that parse alone but not together: keep each that still parses after the ones kept before it.
    const grown: typeof kept = [];
    for (const sentence of kept) {
      const result = tryParseWithTables(join([...grown, sentence]), tables);
      if (!result) continue;
      grown.push(sentence);
      rest = result;
    }
    kept = grown;
  }
  // A sentence that fails alone may lean on the ones before it (a tag recall): it is kept when the rest parse with it.
  for (const sentence of alone) {
    if (sentence.result || !rest) continue;
    const candidate = alone.filter((s) => s === sentence || kept.includes(s));
    const result = tryParseWithTables(join(candidate), tables);
    if (!result) continue;
    kept = candidate;
    rest = result;
  }
  const unparsed: Unparsed[] = [];
  let readings = 0;
  for (const sentence of alone) {
    if (!kept.includes(sentence)) unparsed.push({ at: readings, text: sentence.text });
    else readings += sentence.result ? topCount(sentence.result) : 1;
  }
  return place(rest ? join(kept) : "", rest ?? { utterances: [] }, unparsed, tables);
}

/**
 * The map of one turn of an exchange, drawn as a passage of its own, with word places counted in the turn. A turn that
 * does not parse without those before it (*yes*, a short reply) is drawn from the readings the log gave it (`entry`).
 */
export function turnMap(text: string, entry: Pick<LogEntry, "readings" | "words"> | undefined, tables: ClassifyTables): MapNode {
  const parsed = tryParseWithTables(text, tables);
  if (parsed || !entry?.words) return mindMap(text, parsed, { tables });
  const root = placeReadings(entry.readings, [], tables, []);
  countFrom(root, entry.words.first);
  return root;
}

/** Counts a tree's word places from the word at `first`. */
function countFrom(node: MapNode, first: number): void {
  const own = (words: number[]): number[] => words.map((at) => at - first);
  const badge = (b: Badge): void => {
    b.words = own(b.words);
    b.inner?.forEach(badge);
  };
  node.words = own(node.words);
  if (node.part) node.part = own(node.part);
  node.badges.forEach(badge);
  for (const bracket of node.brackets) {
    bracket.frames?.forEach(badge);
    bracket.shared.forEach((shared) => countFrom(shared, first));
  }
  node.children.forEach((child) => countFrom(child, first));
}

/**
 * The placed tree of a parse of `text`, with the given leaves for the sentences left out of it. Its nodes are glossed
 * with the morph line's word contexts, read from the same text and parse.
 */
function place(text: string, parsed: ParseResult, unparsed: Unparsed[], tables: ClassifyTables | undefined): MapNode {
  const readings = readParse(parsed, tables ? { tables } : {});
  return placeReadings(readings, unparsed, tables, tables && text ? morphGlossContexts(text, tables, parsed) : []);
}

/** The placed tree of a passage's readings; `contexts` are its words' (`buildMap`). */
function placeReadings(readings: Reading[], unparsed: Unparsed[], tables: ClassifyTables | undefined, contexts: MorphGlossContext[]): MapNode {
  // fallback: a map given no tables reads the default spellings, as every engine does
  const stretches = topicStretches(readings, tables?.inventory ?? defaultFormInventory()); // default inventory: no tables given, so the words are the tree's
  return placeLinks(buildMap(stretches, unparsed, tables, contexts), linkLayer(readings));
}

/** How many top-level readings a parse reads to: one per sentence body, and one for an utterance with none. */
function topCount(parsed: ParseResult): number {
  return parsed.utterances.reduce((sum, u) => sum + Math.max(u.bodies.length, 1), 0);
}

/**
 * The passage's sentences as written, each with its end mark: the text cut after each end mark the tokenizer peels
 * (a new sentence for `sentenceIndexes`). A tail with no end mark is a sentence too.
 */
function sentences(text: string): string[] {
  const trimmed = text.trim();
  const lower = lowerNative(trimmed);
  if (lower.length !== trimmed.length) return trimmed ? [trimmed] : [];
  const out: string[] = [];
  let start = 0;
  let cursor = 0;
  // default inventory: the map draws a passage the tree spells
  for (const segment of segmentUtterance(trimmed, defaultFormInventory())) {
    const find =
      segment.kind === "word"
        ? segment.text
        : segment.kind === "tone"
          ? segment.mark
          : segment.kind === "islandEdge"
            ? segment.open
              ? "{"
              : "}"
            : undefined;
    const at = find === undefined ? lower.slice(cursor).search(/[.?!]/) + cursor : lower.indexOf(find, cursor);
    if (at < cursor) return trimmed ? [trimmed] : [];
    cursor = at + (find?.length ?? 1);
    if (segment.kind !== "punct") continue;
    out.push(trimmed.slice(start, cursor).trim());
    start = cursor;
  }
  const tail = trimmed.slice(start).trim();
  if (tail) out.push(tail);
  return out.filter(Boolean);
}
