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
import { corpus, isPhrase, lazyEntry, readTurn, readTurnParsed, TurnRejected, type CorpusEntry } from "./corpus.js";
import { tripEntry, type Trip } from "./round-trip.js";
import { memoByCache, type TripCache } from "./trip-cache.js";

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

/** A text's slot values: for each placed word and field, its domain key (`domainKey`) and value, in order. */
function slotValues(text: string, tables: ClassifyTables): [string, string][] {
  const out: [string, string][] = [];
  for (const item of placedWords(text, tables)) {
    for (const field of MAP_FIELDS) {
      const value = mapSlot(item.word, field);
      if (value === undefined || !mappable(field, value)) continue;
      out.push([domainKey(item.word, field), value]);
    }
  }
  return out;
}

/**
 * The slot domains: for each (field, family kind), the values it takes over the placed words of `texts`, sorted. With a
 * trip cache, a text's values it holds are not parsed again.
 */
export function slotDomains(texts: readonly string[], tables: ClassifyTables, cache?: TripCache): Map<string, string[]> {
  const sets = new Map<string, Set<string>>();
  for (const text of texts) {
    const values = cache ? cache.slots.get(text, () => slotValues(text, tables)) : slotValues(text, tables);
    for (const [key, value] of values) (sets.get(key) ?? sets.set(key, new Set()).get(key)!).add(value);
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
 * entry. A throw from the reader, `project` or the gloss of a text that read is a bug and passes through. With a trip
 * cache, a candidate it holds is not read: one kept becomes a variant read only when asked for (`lazyEntry`).
 */
export function variantOf(entry: CorpusEntry, candidate: Candidate, tables: ClassifyTables, cache?: TripCache): Variant | undefined {
  const kept = cache?.variants.find(candidate.text);
  if (kept === null) return undefined;
  const source = `${entry.source} (${candidate.change})`;
  const extra = (gloss: string) => ({ original: entry.ageben, gloss, change: candidate.change });
  if (kept !== undefined) return Object.assign(lazyEntry(candidate.text, source, () => readTurn(candidate.text, tables, entry.source), (readings) => project(readings, tables)), extra(kept));
  const variant = freshVariant(entry, candidate, tables);
  cache?.variants.keep(candidate.text, variant ? variant.gloss : null);
  return variant;
}

/** {@link variantOf} with no cache. */
function freshVariant(entry: CorpusEntry, candidate: Candidate, tables: ClassifyTables): Variant | undefined {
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
 * not in `seen` (which gains it), until `cap` are kept. With a trip cache, its candidates and their verdicts are kept.
 */
export function exampleVariants(entry: CorpusEntry, domains: Map<string, string[]>, tables: ClassifyTables, seen = new Set<string>(), cap = VARIANT_CAP, cache?: TripCache): Variant[] {
  const out: Variant[] = [];
  const make = (): Candidate[] => candidates(entry.ageben, placedWords(entry.ageben, tables), domains);
  for (const candidate of cache ? cache.candidates.get(cache.candidateKey(domains, entry.ageben), make) : make()) {
    if (out.length >= cap) break;
    const variant = variantOf(entry, candidate, tables, cache);
    if (!variant || seen.has(variant.gloss)) continue;
    seen.add(variant.gloss);
    out.push(variant);
  }
  return out;
}

/** An original's gloss, or null when the parser rejects it. */
function originalGloss(text: string, tables: ClassifyTables): string | null {
  try {
    return morphGlossLine(text, tables, { parsed: corpusParse(text, tables) });
  } catch (error) {
    // An original the parser rejects dedupes nothing; anything else is a bug.
    if (!isParseRejection(error)) throw error;
    return null;
  }
}

const memo = memoByCache<Variant[]>();

/**
 * Every doc example's variants, at most `VARIANT_CAP` each, deduped by gloss (an original's gloss included), once per
 * process; with a trip cache, each step that parses is kept by text.
 */
export function variantCorpus(tables: ClassifyTables, cache?: TripCache): Variant[] {
  return memo(tables, cache, () => {
    const { entries } = corpus(tables, cache);
    const domains = slotDomains(entries.map((entry) => entry.ageben), tables, cache);
    const seen = new Set<string>();
    for (const entry of entries) {
      const gloss = cache ? cache.glosses.get(entry.ageben, () => originalGloss(entry.ageben, tables)) : originalGloss(entry.ageben, tables);
      if (gloss !== null) seen.add(gloss);
    }
    return entries.flatMap((entry) => exampleVariants(entry, domains, tables, seen, VARIANT_CAP, cache));
  });
}

/** The round trip over the variant corpus: each variant's `Trip`, its source the example's with the change in brackets. */
export function variantTrips(tables: ClassifyTables, cache?: TripCache): Trip[] {
  return variantCorpus(tables, cache).map((variant) => tripEntry(variant, tables, cache));
}

/**
 * The variants that read the same as their original (`sameReadings`) though their glosses differ: a lost distinction or
 * an unstated equivalence, triaged as a `different` trip is. With a trip cache, each verdict is kept by both texts.
 */
export function sameAsOriginal(tables: ClassifyTables, cache?: TripCache): Variant[] {
  const same = (variant: Variant): boolean => sameReadings(variant.original, variant.ageben, tables).verdict === "same";
  return variantCorpus(tables, cache).filter((variant) => (cache ? cache.same.get(JSON.stringify([variant.original, variant.ageben]), () => same(variant)) : same(variant)));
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
