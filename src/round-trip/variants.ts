/**
 * The variant corpus (docs/meta/realizer.md#variants): each doc example changed one letter slot at a time with the
 * `find --map` letter-slot maps (`src/find/rewrite.ts`), for each word and each slot every other value the corpus holds
 * for that slot, kept when it parses with no `unread` entry and projects, deduped by gloss and capped per example. The
 * round trip runs on them with their own ratchet (`variant-ratchet.json` and its ok list and notes, `ratchet-files.ts`), and `spell-docs --variants` spells their
 * glosses with the bare index. Beside them, each statement example is tried in four contexts (`contextCandidates`): as a
 * yes/no question, denied, after a speech-act verb, and with a `bl-` item moved later in its list; a context candidate
 * the parser rejects is listed for triage by its rejection id (`contextRejections`).
 */
import { sameReadings } from "../interpret/equal.js";
import { allReadings } from "../interpret/read.js";
import { beforeBody, denialOf, isStatement, questionOf } from "../interpret/self-answer.js";
import { rejectionOf } from "../parse/cli-report.js";
import type { ClassifyTables } from "../parse/classify.js";
import { corpusParse } from "../parse/corpus-parse.js";
import { GlossSpellError } from "../forms/gloss-assemble.js";
import { glossFamily, type SpellMiss } from "../parse/gloss-doc-misses.js";
import { buildGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { LexWord } from "../parse/types.js";
import { parseExample } from "../find/examples.js";
import type { FoundWord } from "../find/query.js";
import { MAP_FIELDS, mapSlot, replacePositionCore, spliceWord, type MapField } from "../find/rewrite.js";
import { project } from "../realize/meaning.js";
import { corpus, isPhrase, lazyEntry, readTurn, readTurnParsed, TurnRejected, type CorpusEntry } from "./corpus.js";
import { tripEntry, type Trip } from "./round-trip.js";
import { memoByCache, type KeptRejection, type TripCache } from "./trip-cache.js";
import { frontText, HOSTED } from "../forms/leaf-front.js";
import { HOOK_MEMBER_SETS, hookParts } from "../forms/hook-members.js";
import { type JobSet, type MemberJob, memberJobs, memberOfText, membersOfText } from "../forms/set-jobs.js";
import { endingPattern, SENSE_FORM_ENDINGS } from "../forms/word-endings.js";
import { ROLE } from "../grammar/jobs.generated.js";

/** The most variants kept per doc example, so the variant run stays a few minutes long. */
export const VARIANT_CAP = 6;

/** The most context variants kept per doc example, beside its slot variants: one for each context. */
export const CONTEXT_CAP = 4;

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

/** The set whose members a field's values spell; a hook (`form`) is read by its parts, its column before its ending. */
const FIELD_SETS = {
  series: "parser.JOIN_SERIES",
  marker: "form.numberMarker",
  scope: "form.vowelSeries",
  answer: "form.vowelSeries",
  stance: "form.vowelSeries",
  pointer: "form.vowelSeries",
  locus: "form.vowelSeries",
} as const satisfies Record<Exclude<MapField, "form">, JobSet>;

/** A member's place in its set. */
const placeIn = <S extends JobSet>(set: S, job: MemberJob<S>): number => memberJobs(set).indexOf(job);

/** Where a field's value stands among the field's others, by the jobs of the members it spells. */
function memberPlace(field: MapField, value: string): readonly [number, number] {
  if (field !== "form") return [placeIn(FIELD_SETS[field], memberOfText(FIELD_SETS[field], value)), 0];
  const { column, ending } = hookParts(membersOfText(HOOK_MEMBER_SETS, value));
  return [placeIn("form.vowelSeries", column), placeIn("parser.WORD_ENDING_CONSTRUCTIONS", ending)];
}

/**
 * A field's values in the order of the members they spell. The cap keeps an example's first few candidates, so an order
 * by letters would keep other changes once a trade moves a spelling (`al→aon` past the cap, its traded `an→aol` within it).
 */
function inMemberOrder(field: MapField, values: Iterable<string>): string[] {
  return [...values]
    .map((value) => ({ value, place: memberPlace(field, value) }))
    .sort((a, b) => a.place[0] - b.place[0] || a.place[1] - b.place[1])
    .map(({ value }) => value);
}

/**
 * The slot domains: for each (field, family kind), the values it takes over the placed words of `texts`, in the order of
 * their members ({@link inMemberOrder}). With a trip cache, a text's values it holds are not parsed again.
 */
export function slotDomains(texts: readonly string[], tables: ClassifyTables, cache?: TripCache): Map<string, string[]> {
  const sets = new Map<string, Set<string>>();
  for (const text of texts) {
    const values = cache ? cache.slots.get(text, () => slotValues(text, tables)) : slotValues(text, tables);
    for (const [key, value] of values) (sets.get(key) ?? sets.set(key, new Set()).get(key)!).add(value);
  }
  return new Map([...sets].map(([key, set]) => [key, inMemberOrder(key.split("|", 1)[0] as MapField, set)]));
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
  const make = (): Candidate[] => candidates(entry.ageben, placedWords(entry.ageben, tables), domains);
  return keptVariants(entry, cache ? cache.candidates.get(cache.candidateKey(domains, entry.ageben), make) : make(), tables, seen, cap, cache);
}

/** The speech-act verb *state* (stand-in-roles.md#speech-act-verbs): the sentence after it is what is stated. */
const STATE = "varn";

/** A `bl-` item of a hosted list (`hewem blodozel blalazun bal`), and the `/b/` join word that closes the list. */
const hostedItem = (): RegExp => new RegExp(`^${frontText(HOSTED)}[^.!?,]*$`);
const listCloser = (): RegExp => new RegExp(`^${frontText(ROLE.extraNoun)}[aeiou]+${endingPattern(SENSE_FORM_ENDINGS)}[.!?,]*$`);

/**
 * The text with the first item of its first `bl-` list of two or more items moved to just before the join word that
 * closes the list (`hewem bl@<Ann> blodozel bal` → `hewem blodozel bl@<Ann> bal`), or undefined when it has none.
 */
export function listMoveOf(text: string): Candidate | undefined {
  const words = text.trim().split(/\s+/);
  const [item, closer] = [hostedItem(), listCloser()];
  for (let end = 0; end < words.length; end++) {
    if (!closer.test(words[end]!)) continue;
    let start = end;
    while (start > 0 && item.test(words[start - 1]!)) start--;
    if (end - start < 2) continue;
    const moved = [...words.slice(0, start), ...words.slice(start + 1, end), words[start]!, ...words.slice(end)];
    return { text: moved.join(" "), change: `${words[start]} later` };
  }
  return undefined;
}

/**
 * A statement example's context candidates (engine-gap classes' finders): its yes/no question (`questionOf`), its
 * denial (`denialOf`, when the verb is one word), the sentence after `varn`, and the first `bl-` list with its first item
 * moved later (`listMoveOf`). None for a phrase, a text of more than one sentence, or a reading that is no statement
 * (`isStatement`): the question and `varn` take the whole text as one sentence's body.
 */
export function contextCandidates(entry: CorpusEntry, tables: ClassifyTables): Candidate[] {
  const [reading, ...more] = entry.readings;
  if (isPhrase(entry.ageben) || !reading || more.length || !isStatement(reading)) return [];
  const denial = denialOf(entry.ageben, reading, tables);
  const moved = listMoveOf(entry.ageben);
  return [
    { text: questionOf(entry.ageben, reading, tables), change: "question" },
    ...(denial === undefined ? [] : [{ text: denial, change: "denied" }]),
    { text: beforeBody(entry.ageben, reading, STATE), change: STATE },
    ...(moved ? [moved] : []),
  ];
}

/** An example's context candidates, kept by its text with a trip cache. */
function exampleContexts(entry: CorpusEntry, tables: ClassifyTables, cache?: TripCache): Candidate[] {
  return cache ? cache.contexts.get(entry.ageben, () => contextCandidates(entry, tables)) : contextCandidates(entry, tables);
}

/** An example's context variants: its context candidates kept as `exampleVariants` keeps slot candidates, up to `cap`. */
export function contextVariants(entry: CorpusEntry, tables: ClassifyTables, seen = new Set<string>(), cap = CONTEXT_CAP, cache?: TripCache): Variant[] {
  return keptVariants(entry, exampleContexts(entry, tables, cache), tables, seen, cap, cache);
}

/** The candidates in turn, each kept when it reads (`variantOf`) and its gloss is not in `seen` (which gains it), until `cap` are kept. */
function keptVariants(entry: CorpusEntry, candidates: readonly Candidate[], tables: ClassifyTables, seen: Set<string>, cap: number, cache?: TripCache): Variant[] {
  const out: Variant[] = [];
  for (const candidate of candidates) {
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
 * Every doc example's variants, at most `VARIANT_CAP` slot variants and `CONTEXT_CAP` context variants each, deduped by
 * gloss (an original's gloss included), once per process: the slot variants first, so the context variants change none
 * of them. With a trip cache, each step that parses is kept by text.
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
    const slots = entries.flatMap((entry) => exampleVariants(entry, domains, tables, seen, VARIANT_CAP, cache));
    return [...slots, ...entries.flatMap((entry) => contextVariants(entry, tables, seen, CONTEXT_CAP, cache))];
  });
}

/** A context candidate the parser rejects: its example's source, its text, its context, and the rejection's id (null with none) and first line. */
export type ContextRejection = { source: string; ageben: string; change: string } & KeptRejection;

/** A text's rejection: its id (`rejectionOf`, null with none) and its message's first line; null when the text parses. */
export function textRejection(text: string, tables: ClassifyTables): KeptRejection | null {
  try {
    parseWithTables(text, tables);
    return null;
  } catch (error) {
    // A text the parser rejects is a rejection to list; anything else is a bug.
    if (!isParseRejection(error)) throw error;
    return { rejection: rejectionOf(error) ?? null, message: error.message.split("\n")[0]! };
  }
}

/**
 * The context candidates the parser rejects, for triage (`npm run round-trip -- --variants --rejected`): each with its
 * rejection id, or null when the rejection carries none. A candidate that parses but makes no variant (an `unread`
 * entry, or a log that rejects the turn alone) is no rejection and is left out. With a trip cache, each verdict is kept by text.
 */
export function contextRejections(tables: ClassifyTables, cache?: TripCache): ContextRejection[] {
  const out: ContextRejection[] = [];
  for (const entry of corpus(tables, cache).entries) {
    for (const candidate of exampleContexts(entry, tables, cache)) {
      if (variantOf(entry, candidate, tables, cache)) continue;
      const rejected = cache ? cache.rejections.get(candidate.text, () => textRejection(candidate.text, tables)) : textRejection(candidate.text, tables);
      if (rejected) out.push({ source: `${entry.source} (${candidate.change})`, ageben: candidate.text, change: candidate.change, ...rejected });
    }
  }
  return out;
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
