/**
 * The structure highlighting's annotation list (docs/meta/structure-highlighting.md): a passage's join fences, clause
 * fences, topic stretches and pronoun links, read from its readings only, never from the parse tree. Lists come from the
 * list walk the mind map draws its brackets by (`src/interpret/list-walk.ts`), cross-links from the mind map's
 * `linkLayer`, topic stretches from `topicStretches`. It classifies nothing. Browser-safe.
 */
import type { FormInventory } from "../forms/inventory.js";
import { partWords, readingPart, termPart, walkOwnText, type ListTerm, type Part } from "../interpret/list-walk.js";
import { readingTree } from "../interpret/match.js";
import { topicStretches } from "../interpret/topic-stretches.js";
import type { Frame, Reading, StanceList, Term } from "../interpret/types.js";
import { linkLayer, type Source } from "../mind-map/links.js";
import { memberJob, memberSpelling } from "../parse/set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { LexWord, Pos } from "../parse/types.js";
import type { TextRange } from "./ranges.js";

/** A run of words, first to last by word index, and its character range. */
export type Stretch = { words: [number, number]; range: TextRange };

/**
 * A join's fence: from its first member's first word to the join word that closes it. `list` says what it joins:
 * role terms, verbs, or stance words (`stanceLists`).
 */
export type FenceAnnotation = Stretch & {
  mark: "fence";
  list: "role" | "verb" | "stance";
  /** The closing join word's index. */
  join: number;
  /** The join's series as its word spells it (`a` in `zal`), which sets the hue. */
  series: string;
  /** Open (`-m`, dashed) or closed (`-l`, solid). */
  open: boolean;
  /** How many fences stack inside it: 0 holds none and sits nearest the text; an outer fence is drawn lower. */
  depth: number;
};

/** A clause join's fence: from the first clause's first word to the last clause's last word, one segment per clause. */
export type ClauseFenceAnnotation = Stretch & {
  mark: "clauseFence";
  /** Each join word's index, where the underline breaks. */
  joins: number[];
  series: string;
  open: boolean;
  depth: number;
  /** Each clause's extent: every word of its reading, its own frames included. */
  segments: Stretch[];
};

/**
 * A topic stretch's marker, on the word that opened it: `introduce` the first topic, `change` a new topic while another
 * stood, `return` a `-r` return, `clear` a clearing linker. `sentences` are the stretch's sentences, each with its rule.
 */
export type TopicAnnotation = Stretch & { mark: "topic"; opening: "introduce" | "change" | "return" | "clear"; sentences: Stretch[] };

/** A pronoun and its antecedents: the topic pronoun and tags carry a constant colour, other pronouns the hover only. */
export type PronounAnnotation = Stretch & { mark: "pronoun"; sort: "topic" | "tag" | "plain"; to: Stretch[] };

export type Annotation = FenceAnnotation | ClauseFenceAnnotation | TopicAnnotation | PronounAnnotation;

/** Thrown inside the build when a word index has no range; the passage then gets no annotations. */
class Unmapped extends Error {}

/** Every word under the given parts in their own text, by index, in text order. */
function wordsUnder(parts: Part[]): number[] {
  const at = new Set<number>();
  walkOwnText(parts, (part) => {
    for (const word of partWords(part)) if (word.at !== undefined) at.add(word.at);
  });
  return [...at].sort((a, b) => a - b);
}

/** The index of every word under a tree node (a reading's clause). */
function clausePositions(value: unknown, out = new Set<number>(), seen = new Set<object>()): Set<number> {
  if (value === null || typeof value !== "object" || seen.has(value)) return out;
  seen.add(value);
  const word = value as LexWord;
  if (typeof word.raw === "string" && "family" in word && "reading" in word) {
    if (word.at !== undefined) out.add(word.at);
    return out;
  }
  for (const child of Array.isArray(value) ? value : Object.values(value)) clausePositions(child, out, seen);
  return out;
}

/** The words a stance list closes: each stance frame's words, and an earlier stance list's whole fence. */
function stanceWords(list: StanceList): number[] {
  return list.members.flatMap((m) => {
    if ("kind" in m && m.kind === "stanceList") return [...stanceWords(m), ...(m.join.at === undefined ? [] : [m.join.at])];
    return (m as Frame).words.flatMap((w) => (w.at === undefined ? [] : [w.at]));
  });
}

/** What the annotation build needs to place words and stretches. */
class Annotator {
  readonly out: Annotation[] = [];
  /** Each role list's fence words, by its join word, so a pronoun bound to the join links to the whole list. */
  readonly listByJoin = new Map<LexWord, [number, number]>();

  constructor(
    private readonly ranges: TextRange[],
    private readonly inventory: FormInventory,
  ) {}

  /** A join's series as the inventory spells it (`a` in `zal`), which sets the hue; none on a list with no series. */
  series(values: Readonly<Record<string, string | undefined>>): string {
    const series = values["series"];
    return series === undefined ? "" : memberSpelling("parser.JOIN_SERIES_CONSTRUCTIONS", memberJob("parser.JOIN_SERIES_CONSTRUCTIONS", series), this.inventory);
  }

  stretch(first: number, last: number): Stretch {
    const a = this.ranges[first];
    const b = this.ranges[last];
    if (!a || !b) throw new Unmapped(`word ${a ? last : first} has no range`);
    return { words: [first, last], range: { start: a.start, end: b.end } };
  }

  span(words: number[]): Stretch | undefined {
    return words.length ? this.stretch(words[0]!, words.at(-1)!) : undefined;
  }
}

/** The clause-join lists under the readings: each `claim.clauses`, and the lists among its members, at any depth. */
function clauseLists(tops: Reading[]): Set<Term> {
  const lists = new Set<Term>();
  const add = (term: Term): void => {
    if (term.kind !== "list" || lists.has(term)) return;
    lists.add(term);
    term.members.forEach(add);
  };
  walkOwnText(tops.map(readingPart), (part) => {
    if (part.kind === "reading" && part.reading.claim.clauses) add(part.reading.claim.clauses);
  });
  return lists;
}

/**
 * A list's fence, or a clause join's: nothing for a list with no members or no join (`xal.` standing for a clause), and
 * no role or verb fence for a list whose first member is not among `own`, the words the reading holds past the earlier
 * readings' (a reply's join word stands for the earlier sentence's list, and no fence crosses a period).
 */
function listFence(a: Annotator, list: ListTerm, role: Pos | undefined, clauses: Set<Term>, own: Set<number>): void {
  const join = list.join?.at;
  if (join === undefined || !list.members.length) return;
  const series = a.series(list.values);
  const open = list.values["ending"] === ENDING.abstract;
  if (clauses.has(list)) {
    const segments = list.members.flatMap((m) => a.span(wordsUnder([termPart(m, undefined)])) ?? []);
    if (!segments.length) return;
    const joins = list.parts.flatMap((p) => (p.join?.at === undefined ? [] : [p.join.at]));
    const whole = a.stretch(segments[0]!.words[0], segments.at(-1)!.words[1]);
    a.out.push({ mark: "clauseFence", ...whole, joins, series, open, depth: 0, segments });
    return;
  }
  const first = wordsUnder(list.members.map((m) => termPart(m, role)))[0];
  if (first === undefined || first > join || !own.has(first)) return;
  a.out.push({ mark: "fence", list: role === ROLE.verb ? "verb" : "role", ...a.stretch(first, join), join, series, open, depth: 0 });
  a.listByJoin.set(list.join!, [first, join]);
}

/** A stance list's fence, from its first stance word to its join. */
function stanceFence(a: Annotator, list: StanceList): void {
  const join = list.join.at;
  const first = Math.min(...stanceWords(list));
  if (join === undefined || !Number.isFinite(first) || first > join) return;
  const series = a.series(list.values);
  a.out.push({ mark: "fence", list: "stance", ...a.stretch(first, join), join, series, open: list.values["ending"] === ENDING.abstract, depth: 0 });
}

/** Each fence's depth: how many fences stack inside it, by the word spans they cover. */
function stackFences(out: Annotation[]): void {
  const fences = out.filter((x): x is FenceAnnotation | ClauseFenceAnnotation => x.mark === "fence" || x.mark === "clauseFence");
  const inside = (x: Stretch, y: Stretch): boolean => x !== y && y.words[0] <= x.words[0] && x.words[1] <= y.words[1] && (y.words[0] < x.words[0] || x.words[1] < y.words[1]);
  const depth = (fence: Stretch): number => Math.max(0, ...fences.filter((f) => inside(f, fence)).map((f) => 1 + depth(f)));
  for (const fence of fences) fence.depth = depth(fence);
}

/** The topic markers: each stretch that a word opened, with its sentences. */
function topics(a: Annotator, tops: Reading[], inventory: FormInventory): void {
  let stood = false;
  for (const stretch of topicStretches(tops, inventory)) {
    const opened = stretch.opened;
    const had = stood;
    stood = stretch.topic !== null;
    if (!opened) continue;
    const marker = a.span(opened.link.words.flatMap((w) => (w.at === undefined ? [] : [w.at])).sort((x, y) => x - y));
    if (!marker) continue;
    const opening = opened.kind === "introduce" ? (had ? "change" : "introduce") : opened.kind;
    const sentences = stretch.readings.flatMap((r) => a.span(wordsUnder([readingPart(r)])) ?? []);
    a.out.push({ mark: "topic", ...marker, opening, sentences });
  }
}

/** The pronoun links: anaphors and tags from the link layer, and each topic pronoun to its stretch's topic word. */
function pronouns(a: Annotator, tops: Reading[], inventory: FormInventory): void {
  const byId = new Map([...readingTree(tops).keys()].map((r) => [r.id, r]));
  const target = (source: Source): Stretch | undefined => {
    if (typeof source === "string") {
      const reading = byId.get(source);
      return reading ? a.span(wordsUnder([readingPart(reading)])) : undefined;
    }
    if ("raw" in source) {
      const word = source as LexWord;
      const list = a.listByJoin.get(word);
      if (list) return a.stretch(list[0], list[1]);
      return word.at === undefined ? undefined : a.stretch(word.at, word.at);
    }
    return a.span(wordsUnder([termPart(source as Term, undefined)]));
  };
  const found = new Map<LexWord, PronounAnnotation>();
  const add = (word: LexWord, sort: PronounAnnotation["sort"], to: Stretch | undefined): void => {
    if (word.at === undefined || !to) return;
    const known = found.get(word);
    if (known) {
      if (!known.to.some((t) => t.words[0] === to.words[0] && t.words[1] === to.words[1])) known.to.push(to);
      if (sort !== "plain") known.sort = sort;
      return;
    }
    const annotation: PronounAnnotation = { mark: "pronoun", ...a.stretch(word.at, word.at), sort, to: [to] };
    found.set(word, annotation);
    a.out.push(annotation);
  };
  for (const link of linkLayer(tops).links) {
    if (link.kind !== "anaphor" && link.kind !== "tag") continue;
    if (typeof link.from === "string" || !("raw" in link.from)) continue;
    add(link.from as LexWord, link.kind === "tag" ? "tag" : "plain", target(link.to));
  }
  for (const stretch of topicStretches(tops, inventory)) {
    const topic = stretch.topic;
    if (!topic) continue;
    const to = a.span(topic.link.words.flatMap((w) => (w.at === undefined ? [] : [w.at])).sort((x, y) => x - y));
    for (const term of stretch.pronouns) if (term.kind === "pronoun") add(term.word, "topic", to);
  }
}

const MARK_ORDER: Annotation["mark"][] = ["topic", "clauseFence", "fence", "pronoun"];

/**
 * A passage's annotations, from its readings, placed by `ranges` (one per word index, `wordRanges`); in text order,
 * the wider first where two start together. A word with no range gives no annotations at all.
 */
export function annotate(readings: Reading[], ranges: TextRange[], inventory: FormInventory): Annotation[] {
  const tree = readingTree(readings);
  const tops = readings.filter((r) => tree.get(r) === undefined);
  const a = new Annotator(ranges, inventory);
  try {
    const clauses = clauseLists(tops);
    let before = -1; // a reading rebuilt from an earlier sentence's clause holds that sentence's words too: only those after the earlier readings' last word are its own
    for (const top of tops) {
      const held = clausePositions(top.source.clause);
      const own = new Set([...held].filter((at) => at > before));
      before = Math.max(before, ...held);
      walkOwnText([readingPart(top)], (part) => {
        if (part.kind === "term" && part.term.kind === "list") listFence(a, part.term, part.role, clauses, own);
        if (part.kind === "stance") stanceFence(a, part.list);
      });
    }
    stackFences(a.out);
    topics(a, tops, inventory);
    pronouns(a, tops, inventory);
  } catch (error) { // fallback: a passage whose words do not map to its text is drawn with no marks, never misplaced ones
    if (error instanceof Unmapped) return [];
    throw error;
  }
  return a.out.sort(
    (x, y) => x.range.start - y.range.start || y.range.end - x.range.end || MARK_ORDER.indexOf(x.mark) - MARK_ORDER.indexOf(y.mark),
  );
}
