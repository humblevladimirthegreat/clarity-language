/**
 * The find edit library: `--replace`, `--order`, `--insert-before`, `--insert-after` and
 * `--delete`, planned with `--map` on one example's original parse and applied to its
 * stored span from the end backward. `planEdits` returns the `ExampleRewrite` shape of
 * `rewrite.ts`, so `rewriteMarkdownSpans` and `rewritePlainSpans` write its `nextSource`.
 *
 * A word has no character offsets, only its whitespace-chunk `position`, so the
 * structural edits work on chunks: punctuation peeled off a chunk (as
 * `replacePositionCore` peels it) stays in its slot, and the word moves.
 */
import { fillSelf, unfillSelfChange } from "../learner-name.js";
import { invariant } from "../assert.js";
import { peelWordChunk } from "../parse/peel.js";
import type { Example } from "./examples.js";
import { fieldValues, type FoundWord } from "./query.js";
import {
  MAP_FIELDS,
  mapSlot,
  posPrefix,
  replacePositionCore,
  spliceWord,
  type ExampleRewrite,
  type FieldMaps,
  type MapField,
  type WordReplacement,
} from "./rewrite.js";

/** One `--insert-before` / `--insert-after` flag: `text` goes next to the hit's term `index` (1-based). */
export type IndexedText = { index: number; text: string };

/**
 * The edits of one run besides `--map`. Indexes are 1-based terms of the run's one
 * `--seq` hit (or `1` for a `--word` hit). `order[i]` names the term whose word slot
 * `i + 1` receives.
 */
export type EditSpec = {
  replace?: string;
  order?: number[];
  insertBefore: IndexedText[];
  insertAfter: IndexedText[];
  delete: number[];
};

type Review = ExampleRewrite["reviews"][number];

const MAP_FIELD_SET = new Set<string>(MAP_FIELDS);
const TEMPLATE_NAME = /\{([^{}]*)\}/g;

/** True when the spec holds any edit flag (`--replace`, `--order`, an insert or a delete). */
export function hasEdits(spec: EditSpec): boolean {
  return spec.replace !== undefined || hasStructuralEdits(spec);
}

function hasStructuralEdits(spec: EditSpec): boolean {
  return (
    spec.order !== undefined || spec.insertBefore.length > 0 || spec.insertAfter.length > 0 || spec.delete.length > 0
  );
}

function positiveIndex(text: string): number | null {
  return /^[1-9][0-9]*$/.test(text) ? Number(text) : null;
}

/**
 * Parse `--order PERM` (`2,1`): a permutation of 1..n. With `terms`, n must be the
 * query's non-gap term count. Throws an `Error` naming the flag on a bad value.
 */
export function parseOrder(text: string, terms?: number): number[] {
  const order = text.split(",").map((part) => positiveIndex(part.trim()));
  if (order.some((n) => n === null)) throw new Error(`bad --order "${text}": expected 1-based term numbers, as 2,1`);
  const perm = order as number[];
  const sorted = [...perm].sort((a, b) => a - b);
  if (sorted.some((n, i) => n !== i + 1)) {
    throw new Error(`bad --order "${text}": expected each of 1..${perm.length} once`);
  }
  if (terms !== undefined && perm.length !== terms) {
    throw new Error(`bad --order "${text}": the query has ${terms} term(s), the order names ${perm.length}`);
  }
  return perm;
}

/** Parse the `N:TEXT` value of `--insert-before` / `--insert-after` (the text may hold colons). Throws on a bad value. */
export function parseIndexedText(text: string, flag = "--insert-before"): IndexedText {
  const colon = text.indexOf(":");
  const index = colon > 0 ? positiveIndex(text.slice(0, colon)) : null;
  const body = colon > 0 ? text.slice(colon + 1) : "";
  if (index === null || body.trim().length === 0) {
    throw new Error(`bad ${flag} "${text}": expected N:TEXT, N a 1-based term number`);
  }
  return { index, text: body };
}

/** The value a `--replace` name gives for one word, or why it gives none. */
function templateValue(name: string, item: FoundWord, raw: string, maps: FieldMaps): { value: string } | { problem: string } {
  const { word } = item;
  const lacks = { problem: `--replace: the word has no {${name}}` };
  switch (name) {
    case "raw":
      return { value: raw };
    case "root": {
      const roots = fieldValues(item, "root");
      if (roots.length === 1) return { value: roots[0]! };
      return roots.length === 0 ? lacks : { problem: `--replace: the word has ${roots.length} roots, {root} names one` };
    }
    case "pos":
      return word.pos ? { value: word.pos } : lacks;
    case "stem": {
      const prefix = posPrefix(word);
      return prefix && raw.startsWith(prefix) ? { value: raw.slice(prefix.length) } : lacks;
    }
    case "ending":
      return word.ending ? { value: word.ending } : lacks;
  }
  if (!MAP_FIELD_SET.has(name)) return { problem: `--replace: unknown name {${name}}` };
  const field = name as MapField;
  const value = mapSlot(word, field);
  if (value === undefined) return lacks;
  return { value: maps[field]?.get(value) ?? value };
}

/** Fill a `--replace` template for one word; `raw` is the word after its `--map` splice, and map fields read through the maps. */
function fillTemplate(template: string, item: FoundWord, raw: string, maps: FieldMaps): { text: string } | { problem: string } {
  let problem: string | undefined;
  const text = template.replace(TEMPLATE_NAME, (whole, name: string) => {
    const filled = templateValue(name, item, raw, maps);
    if ("problem" in filled) {
      problem ??= filled.problem;
      return whole;
    }
    return filled.value;
  });
  return problem === undefined ? { text } : { problem };
}

/** The `--map` and `--replace` changes on the highlighted words, with `rewriteExample`'s reviews. */
function wordChanges(example: Example, hitIndexes: number[], spec: EditSpec, maps: FieldMaps, reviews: Review[]): WordReplacement[] {
  const planned: WordReplacement[] = [];
  for (const i of [...new Set(hitIndexes)].sort((a, b) => a - b)) {
    const item = example.words[i];
    invariant(item, () => `wordChanges: hit index ${i} is past the example's ${example.words.length} words (${example.text})`);
    const raw = item.word.raw;
    const outcome = spliceWord(item.word, maps);
    if (item.position < 0) {
      if (outcome.kind !== "same" || spec.replace !== undefined) reviews.push({ raw, message: "word not placed in the span" });
      continue;
    }
    if (outcome.kind === "fail") {
      reviews.push({ raw, message: "could not splice" });
      continue;
    }
    let next = outcome.raw;
    if (spec.replace !== undefined) {
      const filled = fillTemplate(spec.replace, item, next, maps);
      if ("problem" in filled) {
        reviews.push({ raw, message: filled.problem });
        continue;
      }
      next = filled.text;
    }
    if (next === raw) continue;
    planned.push({ from: raw, to: next, position: item.position });
  }
  return planned;
}

/**
 * The word-level path (`--map`, `--replace`): what `rewriteExample` does, patch by patch from the end. A word
 * replaced with nothing (`--replace ''`) goes with one separator, as `--delete` removes it.
 */
function applyWordChanges(example: Example, planned: WordReplacement[], reviews: Review[]): ExampleRewrite {
  let nextSource = example.source;
  const replacements: WordReplacement[] = [];
  const emptied = new Set(planned.filter((change) => change.to === "").map((change) => change.position));
  if (emptied.size > 0 && emptied.size === splitSpan(example.source).chunks.length) {
    reviews.push({ raw: example.source.trim(), message: "the edits delete every word; span not edited" });
    return { nextSource: example.source, replacements: [], reviews };
  }
  for (const change of [...planned].sort((a, b) => b.position - a.position)) {
    const patched =
      (change.to === "" ? removeWord(nextSource, change.position, change.from) : undefined) ??
      replacePositionCore(nextSource, change.position, change.from, change.to);
    if (patched === null) {
      reviews.push({ raw: change.from, message: "span text does not hold the parsed word" });
      continue;
    }
    nextSource = patched;
    replacements.push(change);
  }
  return { nextSource, replacements: replacements.sort((a, b) => a.position - b.position), reviews };
}

type Chunk = { prefix: string; core: string; suffix: string };
type SpanChunks = { lead: string; chunks: Chunk[]; seps: string[]; trail: string };

/** Split a stored span into its whitespace chunks (the `position` index), peeled, and the separators between them. */
function splitSpan(source: string): SpanChunks {
  const lead = /^\s*/.exec(source)![0];
  const body = source.slice(lead.length);
  const trail = /\s*$/.exec(body)![0];
  const parts = body.slice(0, body.length - trail.length).split(/(\s+)/);
  const chunks: Chunk[] = [];
  const seps: string[] = [];
  parts.forEach((part, i) => (i % 2 === 0 ? chunks.push(peelWordChunk(part)) : seps.push(part)));
  return { lead, chunks, seps, trail };
}

/** True when a chunk's peeled text is this one word (directly or through a `SELF` slot). */
function chunkHolds(core: string, raw: string): boolean {
  return core === raw || fillSelf(core) === raw;
}

type Structure = {
  /** Slot position → the original position whose word it receives. */
  slotSource: Map<number, number>;
  before: Map<number, string[]>;
  after: Map<number, string[]>;
  deleted: Set<number>;
};

function push(map: Map<number, string[]>, at: number, text: string): void {
  map.set(at, [...(map.get(at) ?? []), text]);
}

/** Check each hit and record its order, inserts and deletes by original chunk position; a bad hit is a review and no edit. */
function planStructure(example: Example, span: SpanChunks, hits: number[][], spec: EditSpec, reviews: Review[]): Structure {
  const plan: Structure = { slotSource: new Map(), before: new Map(), after: new Map(), deleted: new Set() };
  const taken = new Set<number>();
  for (const hit of hits) {
    const items = hit.map((i) => example.words[i]);
    const label = items.map((item) => item?.word.raw ?? "?").join(" ");
    const review = (message: string) => reviews.push({ raw: label, message });
    const placed = items.filter((item): item is FoundWord => item !== undefined && item.position >= 0);
    const overlaps = placed.some((item) => taken.has(item.position));
    for (const item of placed) taken.add(item.position);
    if (overlaps) {
      review("hit overlaps an earlier hit's words; hit not edited");
      continue;
    }
    if (placed.length !== items.length) {
      review("word not placed in the span; hit not edited");
      continue;
    }
    const shared = placed.some(
      (item) =>
        example.words.some((other) => other !== item && other.position === item.position) ||
        !chunkHolds(span.chunks[item.position]?.core ?? "", item.word.raw),
    );
    if (shared) {
      review("word shares its chunk with another parsed word; hit not edited");
      continue;
    }
    const positions = placed.map((item) => item.position);
    if (spec.order && spec.order.length !== positions.length) {
      review(`--order names ${spec.order.length} terms; the hit has ${positions.length}; hit not edited`);
      continue;
    }
    const indexes = [...spec.insertBefore, ...spec.insertAfter].map((edit) => edit.index).concat(spec.delete);
    const outside = indexes.find((n) => n < 1 || n > positions.length);
    if (outside !== undefined) {
      review(`term ${outside} is not in the hit (${positions.length} terms); hit not edited`);
      continue;
    }
    spec.order?.forEach((term, slot) => plan.slotSource.set(positions[slot]!, positions[term - 1]!));
    for (const edit of spec.insertBefore) push(plan.before, positions[edit.index - 1]!, edit.text);
    for (const edit of spec.insertAfter) push(plan.after, positions[edit.index - 1]!, edit.text);
    for (const n of spec.delete) plan.deleted.add(positions[n - 1]!);
  }
  return plan;
}

type LiveChunk = Chunk & { sep: string };

/**
 * Drop the chunk at `slot` with one separator: its following one, or the preceding one at the span's end. Its outer
 * punctuation stays on the span's first or last chunk.
 */
function dropSlot(live: LiveChunk[], slot: number): void {
  const gone = live[slot]!;
  if (slot === live.length - 1) {
    const prev = live[slot - 1]!;
    prev.suffix += gone.suffix;
    prev.sep = "";
  } else if (slot === 0) {
    live[1]!.prefix = gone.prefix + live[1]!.prefix;
  }
  live.splice(slot, 1);
}

function joinSpan(span: SpanChunks, live: LiveChunk[]): string {
  return `${span.lead}${live.map((c) => `${c.prefix}${c.core}${c.suffix}${c.sep}`).join("")}${span.trail}`;
}

/**
 * `source` with the word at `position` removed as `--delete` removes it; undefined when that chunk is not the word
 * alone (a fused compound or a `SELF` slot, which `replacePositionCore` edits within the chunk) or is the span's only one.
 */
function removeWord(source: string, position: number, from: string): string | undefined {
  const span = splitSpan(source);
  const chunk = span.chunks[position];
  if (chunk === undefined || chunk.core !== from || span.chunks.length === 1) return undefined;
  const live = span.chunks.map((c, slot) => ({ ...c, sep: span.seps[slot] ?? "" }));
  dropSlot(live, position);
  return joinSpan(span, live);
}

/**
 * The structural path: word changes, moves, inserts and deletes on the original
 * chunks, then the deletes from the end of the span backward. An inserted word is
 * joined with the separator the span uses at that slot; a deleted word takes the
 * following separator, or the preceding one at the span's end, and its outer
 * punctuation stays on the span's first or last chunk.
 */
function applyStructure(
  example: Example,
  hits: number[][],
  spec: EditSpec,
  planned: WordReplacement[],
  reviews: Review[],
): ExampleRewrite {
  const span = splitSpan(example.source);
  const cores = span.chunks.map((chunk) => chunk.core);
  const replacements: WordReplacement[] = [];
  for (const change of planned) {
    const core = cores[change.position];
    const dest = core === undefined ? null : core === change.from ? change.to : unfillSelfChange(core, change.from, change.to);
    if (dest === null) {
      reviews.push({ raw: change.from, message: "span text does not hold the parsed word" });
      continue;
    }
    cores[change.position] = dest;
    replacements.push(change);
  }
  const plan = planStructure(example, span, hits, spec, reviews);
  const sepNear = (slot: number, side: "before" | "after") =>
    (side === "before" ? (span.seps[slot - 1] ?? span.seps[slot]) : (span.seps[slot] ?? span.seps[slot - 1])) ?? " ";

  const live: LiveChunk[] = [];
  const removed: number[] = [];
  span.chunks.forEach((chunk, slot) => {
    const from = plan.slotSource.get(slot) ?? slot;
    // A word replaced with nothing goes as a deleted one does.
    const word = plan.deleted.has(from) || cores[from] === "" ? [] : [cores[from]!];
    const before = plan.before.get(from) ?? [];
    const after = plan.after.get(from) ?? [];
    if (from !== slot) replacements.push({ from: span.chunks[slot]!.core, to: cores[from]!, position: slot });
    if (plan.deleted.has(from)) replacements.push({ from: cores[from]!, to: "", position: slot });
    for (const text of [...before, ...after]) replacements.push({ from: "", to: text, position: slot });
    if (word.length === 0 && before.length === 0 && after.length === 0) removed.push(slot);
    // Inserts next to a deleted word keep only the separators between themselves.
    const joined = word.length
      ? [
          ...before.map((text) => `${text}${sepNear(slot, "before")}`),
          ...word,
          ...after.map((text) => `${sepNear(slot, "after")}${text}`),
        ].join("")
      : [...before, ...after].join(sepNear(slot, "after"));
    live.push({ ...chunk, core: joined, sep: span.seps[slot] ?? "" });
  });
  if (removed.length === live.length) {
    reviews.push({ raw: example.source.trim(), message: "the edits delete every word; span not edited" });
    return { nextSource: example.source, replacements: [], reviews };
  }
  for (const slot of removed.reverse()) dropSlot(live, slot);
  const nextSource = joinSpan(span, live);
  return { nextSource, replacements: replacements.sort((a, b) => a.position - b.position), reviews };
}

/** A deliberately wrong example keeps its text: each word an edit would touch gets the review instead (as `rewriteExample`). */
function refuseFixed(example: Example, rewrite: ExampleRewrite): ExampleRewrite {
  const message = `deliberately wrong: ${example.fixed}`;
  const touched = [...rewrite.replacements.map((r) => r.from || r.to), ...rewrite.reviews.map((r) => r.raw)];
  return { nextSource: example.source, replacements: [], reviews: [...new Set(touched)].map((raw) => ({ raw, message })) };
}

/**
 * Plan one example's edits on its original parse and apply them to the stored span.
 * `hits` holds one array per hit, its terms' word indexes in term order (a `--word`
 * hit is `[i]`). `--map` and `--replace` act on every highlighted word, `words` (the
 * other queries' highlighted words) included; `--order`, the inserts and the deletes
 * on each hit, a hit that is unplaced, overlaps an earlier hit or shares a chunk being
 * a review and no edit. A deliberately wrong example (`fixed`) is never edited: each
 * word the edits would touch gets the review *deliberately wrong: REASON*. With an
 * empty spec the result is `rewriteExample(example, hits.flat(), maps)`.
 */
export function planEdits(example: Example, hits: number[][], spec: EditSpec, maps: FieldMaps, words: number[] = []): ExampleRewrite {
  const reviews: Review[] = [];
  const planned = wordChanges(example, [...hits.flat(), ...words], spec, maps, reviews);
  const rewrite = hasStructuralEdits(spec)
    ? applyStructure(example, hits, spec, planned, reviews)
    : applyWordChanges(example, planned, reviews);
  return example.fixed ? refuseFixed(example, rewrite) : rewrite;
}
