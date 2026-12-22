/**
 * Reader fields (docs/meta/round-trip.md#reader-fields): for each reading part that keeps a `LexWord` (frame, claim or term
 * detail, stance list, link, term), the word's typed fields whose value the part's meaning view does not carry, counted
 * per (part key, field). A report for briefing the realizer units, not a test: it has no allowlist.
 *
 * Matching rule. A word's field is *carried* when the part's flat view (its `values`, plus a number term's stem marker
 * and a thing term's stem, see `flatView`) holds the same value under the same name, or under a *renamed* view key. A view
 * key not named like a word field is a renamed copy of a field when, over the whole input, every word-part pair that
 * has both holds the same value in both, at least once (`FieldAlias`); a flag (`plural`, `gl`, `bl` …, only ever `x`) is
 * never renamed; `aliases` lists each such pair so a coincidence can be told from a copy.
 * `inKey` counts the uncarried values that are a token of the part key (`joinSeries:everythingBut` holds `ua`).
 */
import type { Detail, Frame, Link, Reading, StanceList, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { endingCode } from "../parse/ending-jobs.js";
import type { LexWord } from "../parse/types.js";
import { formValues, locusValue, numberStem, pointerValue, scopeValue, seriesValue, stanceValue } from "../find/query.js";
import { Projector } from "../realize/meaning.js";
import type { FormInventory } from "../forms/inventory.js";
import { spokenMarker } from "../parse/number-marker.js";
import { extraNounCode } from "../parse/hook-members.js";
import { roleCode } from "../parse/role-jobs.js";

/**
 * One (part key, field) row: uncarried count, carried count, how many uncarried values the key holds (`inKey`), how many
 * another part carries for the same word (`elsewhere`: a link's word that a term also holds), distinct values, a sample.
 */
export type FieldRow = {
  key: string;
  field: string;
  count: number;
  carried: number;
  inKey: number;
  elsewhere: number;
  values: string[];
  sample: string;
};
/** A view key taken as a renamed copy of a word field, and on how many pairs the two agreed. */
export type FieldAlias = { field: string; viewKey: string; agree: number };
export type FieldReport = {
  rows: FieldRow[];
  aliases: FieldAlias[];
  pairs: number;
};
/** One doc example: its text and its readings. */
export type FieldInput = { ageben: string; readings: Reading[] };

/** One word in one part, with the part's flat view. */
type Pair = {
  key: string;
  word: LexWord;
  fields: Record<string, string>;
  view: Record<string, string>;
  text: string;
};

/** Fields whose value is only `x` (set): never taken as renamed, since any two of them agree. */
const FLAGS = new Set(["plural", "gl", "bl", "landmark", "approx"]);

/**
 * The word's typed fields as strings: the `rewrite.ts` letter slots (`MAP_FIELDS`, read with the same `query.ts`
 * helpers), the ending, plural and the rest of its morph structure. A boolean is `x` when set; an unset field is left out.
 * `pos` is left out on a term, whose role letter is its slot in the claim. A calendar ordinal's marker is its spoken
 * `labelRank` marker in `inventory`.
 */
export function wordFields(word: LexWord, inventory: FormInventory, onTerm = false): Record<string, string> {
  const { family } = word;
  const stem = numberStem(word);
  const x = family.kind === "x" ? family : undefined;
  const out: Record<string, string | undefined> = {
    series: seriesValue(word),
    form: formValues(word).join(",") || undefined,
    marker: stem ? (stem.calendarOrdinal ? spokenMarker("labelRank", inventory) : stem.marker) : undefined,
    scope: scopeValue(word),
    answer: family.kind === "say" ? family.answer : undefined,
    stance: stanceValue(word),
    pointer: pointerValue(word),
    locus: locusValue(word),
    ending: word.ending,
    plural: word.plural ? "x" : undefined,
    resumeSense: word.resumeSense,
    pos: onTerm || word.pos === undefined ? undefined : roleCode(word.pos),
    gl: word.gl ? "x" : undefined,
    bl: word.bl ? "x" : undefined,
    root: family.kind === "content" ? family.roots.join("") : undefined,
    xFamily: x?.xFamily,
    // The record keeps the part's letters (forms-job-role-letters-rows removes this).
    part: x?.part ? roleCode(x.part) : family.kind === "say" ? roleCode(family.part) : undefined,
    horizon: x?.horizon,
    landmark: x?.landmark ? "x" : undefined,
    approx: x?.approx ? "x" : undefined,
    grade: x?.grade,
    stemHook: x?.stemHook ? `${endingCode(x.stemHook.leftEnding)}${extraNounCode(x.stemHook.hook)}` : undefined,
    leftEnding: family.kind === "hookCompound" ? family.leftEnding : undefined,
    tag: family.kind === "tag" ? family.vowels.join("") : undefined,
    writingEndingMark: family.kind === "number" ? family.writingEndingMark : undefined,
    bracket: family.kind === "writingSpan" ? family.bracket : undefined,
    marks: family.kind === "writingSpan" ? family.marks.join("") || undefined : undefined,
    overlayGrade: word.overlay?.grade,
  };
  return Object.fromEntries(Object.entries(out).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

/**
 * A view part as one flat record: its `values`, and its own string fields (`member`, `name`, `sort`, `bind`). A number
 * term's stem marker is `marker` (the spoken `labelRank` marker for a calendar ordinal, as `wordFields` writes it); a thing term's `stem` (its roots, named by sense) carries the head's `root`.
 */
function flatView(view: object, inventory: FormInventory, head?: LexWord): Record<string, string> {
  const out: Record<string, string> = {};
  const record = view as Record<string, unknown>;
  for (const name of ["member", "name", "sort", "bind"]) if (typeof record[name] === "string") out[name] = record[name] as string;
  const values = record["values"] as Record<string, string> | undefined;
  for (const [name, value] of Object.entries(values ?? {})) out[name] = value;
  const stem = record["stem"] as { marker?: string; calendarOrdinal?: boolean } | unknown[] | undefined;
  if (stem && !Array.isArray(stem) && stem.marker) out["marker"] = stem.calendarOrdinal ? spokenMarker("labelRank", inventory) : stem.marker;
  if (Array.isArray(stem) && head?.family.kind === "content") out["root"] = head.family.roots.join("");
  return out;
}

/** Every word-part pair in one example's readings, each part once. */
function pairs(input: FieldInput, tables: ClassifyTables): Pair[] {
  const projector = new Projector(tables);
  for (const reading of input.readings) projector.reading(reading);
  const out: Pair[] = [];
  const seen = new Set<object>();
  const add = (key: string, words: (LexWord | undefined)[], view: object, onTerm = false, head?: LexWord): void => {
    for (const word of words) {
      if (!word) continue;
      const flat = flatView(view, tables.inventory, head);
      // An overlay word's `values.gloss` names its lexicon row, so it carries the root that spells the row.
      const glosses = [word.overlay?.gloss, word.hostOverlay?.gloss];
      if (flat["gloss"] !== undefined && glosses.includes(flat["gloss"]) && word.family.kind === "content") flat["root"] = word.family.roots.join("");
      out.push({
        key,
        word,
        fields: wordFields(word, tables.inventory, onTerm),
        view: flat,
        text: input.ageben,
      });
    }
  };
  const first = (part: object): boolean => !seen.has(part) && Boolean(seen.add(part));
  const reading = (r: Reading): void => {
    if (!first(r)) return;
    r.frames.forEach(frame);
    r.stanceLists?.forEach(stanceList);
    const { verb, roles, predicate, details, clauses } = r.claim;
    [verb, roles.subject, roles.object, roles.extraNoun, ...predicate, clauses].forEach((t) => t && term(t));
    details.forEach(detail);
    r.links.forEach(link);
  };
  const frame = (f: Frame): void => {
    if (!first(f)) return;
    add(f.key, f.words, projector.frame(f));
    if (f.party) term(f.party);
    if (f.hosted) term(f.hosted);
    f.content?.forEach(reading);
    f.inner?.forEach(frame);
    f.details?.forEach(detail);
    f.occasions?.forEach(detail);
  };
  const detail = (d: Detail): void => {
    if (!first(d)) return;
    add(d.key, d.words, projector.detail(d));
    if (d.hosted) term(d.hosted);
    d.content?.forEach(reading);
    d.details?.forEach(detail);
    d.frames?.forEach(frame);
  };
  const stanceList = (s: StanceList): void => {
    if (!first(s)) return;
    add(s.key, [s.join], projector.stanceList(s));
    s.members.forEach((member) => ("members" in member ? stanceList(member) : frame(member)));
    s.inner?.forEach(frame);
    s.details?.forEach(detail);
  };
  const link = (l: Link): void => {
    if (!first(l)) return;
    add(l.key, l.words, projector.link(l));
    if (l.frame) frame(l.frame);
    l.coveredBy?.forEach(frame);
    [...(l.partners ?? []), l.list, l.tagged].forEach((t) => t && term(t));
    if (l.resumed) detail(l.resumed);
  };
  const term = (t: Term): void => {
    if (!first(t)) return;
    const key = `term:${t.kind}`;
    const view = projector.term(t);
    if (t.kind === "clause") return reading(t.reading);
    if (t.kind === "thing") add(key, [t.head], view, true, t.head);
    else if (t.kind === "list") {
      // Each part's join against that part's `values` (the last part's are the list's own).
      const parts = (view as Extract<typeof view, { kind: "list" }>).parts;
      t.parts.forEach((part, index) => add(key, [part.join], parts[index] ?? {}, true));
      t.members.forEach(term);
      t.parts.forEach((part) => part.shared?.forEach(detail));
      if (t.bound) detail(t.bound);
      t.sharedDetails?.forEach(detail);
    } else add(key, [t.word], view, true);
    if ("details" in t) t.details?.forEach(detail);
    if ("frames" in t) t.frames?.forEach(frame);
    if (t.kind === "pronoun" && t.antecedent) term(t.antecedent);
    if (t.kind === "pronoun" && t.share) term(t.share.of);
    if (t.kind === "quote") t.readings.forEach(reading);
  };
  input.readings.forEach(reading);
  return out;
}

/**
 * The view keys that are renamed copies of a field: agreeing on every pair that has both, at least once. A view key
 * named like a word field is that field's own copy, never another's rename (`ending` is not a renamed `horizon`).
 */
function aliasesOf(all: Pair[]): FieldAlias[] {
  const fieldNames = new Set(all.flatMap((pair) => Object.keys(pair.fields)));
  const tally = new Map<string, { field: string; viewKey: string; agree: number; disagree: number }>();
  for (const { fields, view } of all) {
    for (const [field, value] of Object.entries(fields)) {
      if (FLAGS.has(field)) continue;
      for (const [viewKey, held] of Object.entries(view)) {
        if (fieldNames.has(viewKey)) continue;
        const id = `${field}\t${viewKey}`;
        const row = tally.get(id) ?? { field, viewKey, agree: 0, disagree: 0 };
        if (held === value) row.agree++;
        else row.disagree++;
        tally.set(id, row);
      }
    }
  }
  return [...tally.values()]
    .filter((row) => row.agree > 0 && row.disagree === 0)
    .map(({ field, viewKey, agree }) => ({ field, viewKey, agree }))
    .sort((a, b) => b.agree - a.agree || a.field.localeCompare(b.field));
}

/** The reader-fields table over the examples: each (part key, field) with an uncarried value, the commonest first. */
export function readerFields(inputs: readonly FieldInput[], tables: ClassifyTables): FieldReport {
  const all = inputs.flatMap((input) => pairs(input, tables));
  const aliases = aliasesOf(all);
  const renamed = new Map<string, string[]>();
  for (const { field, viewKey } of aliases) renamed.set(field, [...(renamed.get(field) ?? []), viewKey]);
  const carries = (field: string, value: string, view: Record<string, string>): boolean =>
    [field, ...(renamed.get(field) ?? [])].some((name) => view[name] === value);
  const carriedSomewhere = new Map<LexWord, Set<string>>();
  for (const { word, fields, view } of all) {
    for (const [field, value] of Object.entries(fields)) {
      if (carries(field, value, view)) carriedSomewhere.set(word, (carriedSomewhere.get(word) ?? new Set()).add(field));
    }
  }
  const rows = new Map<string, FieldRow & { set: Set<string> }>();
  for (const { key, word, fields, view, text } of all) {
    const tokens = new Set(key.split(/[:.\-_/]/));
    for (const [field, value] of Object.entries(fields)) {
      const id = `${key}\t${field}`;
      const row = rows.get(id) ?? {
        key,
        field,
        count: 0,
        carried: 0,
        inKey: 0,
        elsewhere: 0,
        values: [],
        sample: "",
        set: new Set<string>(),
      };
      rows.set(id, row);
      if (carries(field, value, view)) {
        row.carried++;
        continue;
      }
      row.count++;
      if (tokens.has(value)) row.inKey++;
      if (carriedSomewhere.get(word)?.has(field)) row.elsewhere++;
      row.set.add(value);
      if (!row.sample) row.sample = text;
    }
  }
  const out = [...rows.values()]
    .filter((row) => row.count > 0)
    .map(({ set, ...row }) => ({ ...row, values: [...set].sort() }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key) || a.field.localeCompare(b.field));
  return { rows: out, aliases, pairs: all.length };
}
