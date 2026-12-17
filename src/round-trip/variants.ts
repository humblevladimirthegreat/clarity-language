/**
 * The variant corpus (docs/meta/realizer.md#variants): each doc example changed one letter slot at a time with the
 * `find --map` letter-slot maps (`src/find/rewrite.ts`), for each word and each slot every other value the corpus holds
 * for that slot, kept when it parses with no `unread` entry and projects, deduped by gloss and capped per example. The
 * round trip runs on them with their own ratchet (`variant-ratchet.json` and its ok list and notes, `ratchet-files.ts`), and `spell-docs --variants` spells their
 * glosses with the bare index.
 */
import { sameReadings } from "../interpret/equal.js";
import { allReadings } from "../interpret/read.js";
import type { ClassifyTables } from "../parse/classify.js";
import { corpusParse } from "../parse/corpus-parse.js";
import { GlossSpellError } from "../parse/gloss-assemble.js";
import { glossFamily, type SpellMiss } from "../parse/gloss-doc-misses.js";
import { buildGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { LexWord } from "../parse/types.js";
import { parseExample } from "../find/examples.js";
import type { FoundWord } from "../find/query.js";
import { MAP_FIELDS, mapSlot, replacePositionCore, spliceWord, type MapField } from "../find/rewrite.js";
import { project } from "../realize/meaning.js";
import { corpus, isPhrase, readTurnParsed, TurnRejected, type CorpusEntry } from "./corpus.js";
import { tripEntry, type Trip } from "./round-trip.js";

/** The most variants kept per doc example, so the variant run stays a few minutes long. */
export const VARIANT_CAP = 6;

/** One variant: a corpus entry for the changed text, the example it came from, and the slot it changed. */
export type Variant = CorpusEntry & { original: string; gloss: string; change: string };

/**
 * The slot domain a word's value is drawn from: the field, and the word's family kind (an `x` word's `xFamily` too), so
 * a join marker's series is not offered to another family.
 */
function domainKey(word: LexWord, field: MapField): string {
  const { family } = word;
  return `${field}|${family.kind}${family.kind === "x" ? `:${family.xFamily}` : ""}`;
}

/** A marker spelled with a writing glyph stays on the job (`find --map` refuses one): only speech letters are mapped. */
const mappable = (field: MapField, value: string): boolean => field !== "marker" || /^[a-z]+$/.test(value);

/** The parsed words of an example placed in its text, or none when the find parse rejects it. */
function placedWords(text: string, tables: ClassifyTables): FoundWord[] {
  const parsed = parseExample(text, isPhrase(text) ? "phrase" : "sentence", tables);
  return (parsed?.words ?? []).filter((item) => item.position >= 0);
}

/** The slot domains: for each (field, family kind), the values it takes over the placed words of `texts`, sorted. */
export function slotDomains(texts: readonly string[], tables: ClassifyTables): Map<string, string[]> {
  const sets = new Map<string, Set<string>>();
  for (const item of texts.flatMap((text) => placedWords(text, tables))) {
    for (const field of MAP_FIELDS) {
      const value = mapSlot(item.word, field);
      if (value === undefined || !mappable(field, value)) continue;
      const key = domainKey(item.word, field);
      (sets.get(key) ?? sets.set(key, new Set()).get(key)!).add(value);
    }
  }
  return new Map([...sets].map(([key, set]) => [key, [...set].sort()]));
}

/** One candidate text: the example with one word's slot changed. */
export type Candidate = { text: string; change: string };

/**
 * An example's candidate texts, one (word, slot) group at a time in turn (round-robin), so a cap keeps changes spread
 * over the words and slots rather than all on the first word.
 */
function candidates(text: string, words: readonly FoundWord[], domains: Map<string, string[]>): Candidate[] {
  const groups: Candidate[][] = [];
  for (const item of words) {
    for (const field of MAP_FIELDS) {
      const value = mapSlot(item.word, field);
      if (value === undefined || !mappable(field, value)) continue;
      const group: Candidate[] = [];
      for (const other of domains.get(domainKey(item.word, field)) ?? []) {
        if (other === value) continue;
        const out = spliceWord(item.word, { [field]: new Map([[value, other]]) });
        if (out.kind !== "changed") continue;
        const next = replacePositionCore(text, item.position, item.word.raw, out.raw);
        if (next !== null && next !== text) group.push({ text: next, change: `${item.word.raw} ${field} ${value}→${other}` });
      }
      if (group.length) groups.push(group);
    }
  }
  const out: Candidate[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const group of groups) if (i < group.length) out.push(group[i]!);
  return out;
}

/**
 * The variant a candidate makes, or undefined when it does not read as one turn (`TurnRejected`) or has an `unread`
 * entry. A throw from the reader, `project` or the gloss of a text that read is a bug and passes through.
 */
export function variantOf(entry: CorpusEntry, candidate: Candidate, tables: ClassifyTables): Variant | undefined {
  let read;
  try {
    read = readTurnParsed(candidate.text, tables, entry.source);
  } catch (error) {
    if (error instanceof TurnRejected) return undefined;
    throw error;
  }
  const { readings } = read;
  if (allReadings(readings).some((r) => r.unread.length)) return undefined;
  const meanings = project(readings, tables);
  // The turn's own parse when it parsed the text as written, so the text is parsed once.
  const gloss = morphGlossLine(candidate.text, tables, { strict: true, ...(read.parsedText === candidate.text && { parsed: read.parsed }) });
  return { ageben: candidate.text, source: `${entry.source} (${candidate.change})`, readings, meanings, original: entry.ageben, gloss, change: candidate.change };
}

/**
 * An example's variants over `domains`: its candidates in turn, each kept when it reads (`variantOf`) and its gloss is
 * not in `seen` (which gains it), until `cap` are kept.
 */
export function exampleVariants(entry: CorpusEntry, domains: Map<string, string[]>, tables: ClassifyTables, seen = new Set<string>(), cap = VARIANT_CAP): Variant[] {
  const out: Variant[] = [];
  for (const candidate of candidates(entry.ageben, placedWords(entry.ageben, tables), domains)) {
    if (out.length >= cap) break;
    const variant = variantOf(entry, candidate, tables);
    if (!variant || seen.has(variant.gloss)) continue;
    seen.add(variant.gloss);
    out.push(variant);
  }
  return out;
}

const cache = new WeakMap<ClassifyTables, Variant[]>();

/** Every doc example's variants, at most `VARIANT_CAP` each, deduped by gloss (an original's gloss included), once per process. */
export function variantCorpus(tables: ClassifyTables): Variant[] {
  const cached = cache.get(tables);
  if (cached) return cached;
  const { entries } = corpus(tables);
  const domains = slotDomains(entries.map((entry) => entry.ageben), tables);
  const seen = new Set<string>();
  for (const entry of entries) {
    try {
      seen.add(morphGlossLine(entry.ageben, tables, { parsed: corpusParse(entry.ageben, tables) }));
    } catch (error) {
      // An original the parser rejects dedupes nothing; anything else is a bug.
      if (!isParseRejection(error)) throw error;
    }
  }
  const out = entries.flatMap((entry) => exampleVariants(entry, domains, tables, seen));
  cache.set(tables, out);
  return out;
}

/** The round trip over the variant corpus: each variant's `Trip`, its source the example's with the change in brackets. */
export function variantTrips(tables: ClassifyTables): Trip[] {
  return variantCorpus(tables).map((variant) => tripEntry(variant, tables));
}

/**
 * The variants that read the same as their original (`sameReadings`) though their glosses differ: a lost distinction or
 * an unstated equivalence, triaged as a `different` trip is.
 */
export function sameAsOriginal(tables: ClassifyTables): Variant[] {
  return variantCorpus(tables).filter((variant) => sameReadings(variant.original, variant.ageben, tables).verdict === "same");
}

/** Every variant whose gloss the bare index does not spell (`spell-docs --variants`), by the leaf it stopped on. */
export function variantSpellMisses(tables: ClassifyTables): SpellMiss[] {
  const index = buildGlossIndex(tables);
  const out: SpellMiss[] = [];
  for (const variant of variantCorpus(tables)) {
    try {
      glossToAgeben(variant.gloss, tables, index);
    } catch (error) {
      // A gloss no Ageben form spells, or a spelling the parser rejects, is a miss to report; anything else is a bug.
      if (!(error instanceof GlossSpellError) && !isParseRejection(error)) throw error;
      const leaf = error.message.match(/^no Ageben form glosses as (.*)$/)?.[1] ?? "";
      out.push({ source: variant.source, ageben: variant.ageben, gloss: variant.gloss, leaf, family: glossFamily(leaf) });
    }
  }
  return out;
}
