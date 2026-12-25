/**
 * Letter-slot maps for find `--map` / `--write`: splice series / form / marker /
 * scope / answer / stance / pointer / locus in a parsed word's `raw`, from the original parse.
 */
import type { ClassifyTables } from "../parse/classify.js";
import { unfillSelfChange } from "../learner-name.js";
import { invariant } from "../assert.js";
import { peelWordChunk } from "../parse/peel.js";
import type { LexWord, RolePart } from "../parse/types.js";
import { reglossMarkdown } from "../regloss.js";
import { reparseSpan, type Example } from "./examples.js";
import {
  formValues,
  answerValue,
  locusValue,
  vowelLetters,
  numberStem,
  pointerValue,
  scopeValue,
  seriesLetters,
  seriesValue,
  stanceValue,
} from "./query.js";
import { writtenHookForm, posPrefix } from "../parse/written-forms.js";
import { firstMemberText, memberText } from "../forms/set-jobs.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";

export const MAP_FIELDS = ["series", "form", "marker", "scope", "answer", "stance", "pointer", "locus"] as const;
export type MapField = (typeof MAP_FIELDS)[number];

export type FieldMaps = Partial<Record<MapField, Map<string, string>>>;

const MAP_FIELD_SET = new Set<string>(MAP_FIELDS);
const MAP_FIELD_SPLIT = new RegExp(`,(?=(?:${MAP_FIELDS.join("|")})=)`);
const WRITING_MARKER_KEYS = new Set(["#", "_", "+", "-", "#-", "_-", "+-"]);
const SPEECH_MARKERS = ["rue", "ruo", "rua", "roe", "ra", "ru", "re", "ro"] as const;
const WRITING_MARKERS = ["_-", "+-", "#-", "#", "+", "-"] as const;

export type SpliceOutcome =
  | { kind: "same"; raw: string }
  | { kind: "changed"; raw: string }
  | { kind: "fail"; raw: string };

type SlotEdit = { at: number; old: string; next: string };

/** Parse `field=from:to,from:to` (one field, or several fields split on `,field=`). */
export function parseMap(text: string): FieldMaps {
  const maps: FieldMaps = {};
  for (const part of text.split(MAP_FIELD_SPLIT)) {
    const eq = part.indexOf("=");
    if (eq < 0) throw new Error(`bad --map "${part}": expected field=from:to`);
    const field = part.slice(0, eq);
    if (!MAP_FIELD_SET.has(field)) {
      throw new Error(`bad --map field "${field}": expected one of ${MAP_FIELDS.join(", ")}`);
    }
    const pairs = part.slice(eq + 1);
    if (!pairs) throw new Error(`bad --map "${part}": missing from:to`);
    const table = maps[field as MapField] ?? new Map<string, string>();
    for (const pair of pairs.split(",")) {
      const colon = pair.indexOf(":");
      if (colon < 1 || colon === pair.length - 1) {
        throw new Error(`bad --map pair "${pair}": expected from:to`);
      }
      const from = pair.slice(0, colon);
      const to = pair.slice(colon + 1);
      if (field === "marker" && (WRITING_MARKER_KEYS.has(from) || WRITING_MARKER_KEYS.has(to))) {
        throw new Error(`bad --map marker ${from}:${to}: writing glyphs stay on the job; map speech (re, ro, …)`);
      }
      table.set(from, to);
    }
    maps[field as MapField] = table;
  }
  return maps;
}

export function mergeMaps(into: FieldMaps, add: FieldMaps): FieldMaps {
  for (const field of MAP_FIELDS) {
    const extra = add[field];
    if (!extra) continue;
    const table = into[field] ?? new Map<string, string>();
    for (const [from, to] of extra) table.set(from, to);
    into[field] = table;
  }
  return into;
}

function mapped(maps: FieldMaps, field: MapField, value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return maps[field]?.get(value);
}

/** How many characters a role word's part takes: its spelling's. */
function partLength(part: RolePart | undefined): number {
  return part ? memberText("form.roleLetter", part).length : 0;
}

function readSurfaceMarker(raw: string, at: number, calendar: boolean | undefined): string | undefined {
  const rest = raw.slice(at);
  if (calendar) {
    if (rest.startsWith("_#")) return "_#";
    if (rest.startsWith("roe")) return "roe";
  }
  for (const marker of WRITING_MARKERS) {
    if (rest.startsWith(marker)) return marker;
  }
  for (const marker of SPEECH_MARKERS) {
    if (rest.startsWith(marker)) return marker;
  }
  return undefined;
}

function applyEdits(raw: string, edits: SlotEdit[]): string | null {
  const ordered = [...edits].sort((a, b) => b.at - a.at);
  let out = raw;
  for (const edit of ordered) {
    if (out.slice(edit.at, edit.at + edit.old.length) !== edit.old) return null;
    out = `${out.slice(0, edit.at)}${edit.next}${out.slice(edit.at + edit.old.length)}`;
  }
  return out;
}

function pushMapped(
  edits: SlotEdit[],
  maps: FieldMaps,
  field: MapField,
  value: string | undefined,
  at: number,
  written: string = value ?? "",
): "fail" | "ok" {
  const next = mapped(maps, field, value);
  if (next === undefined || next === value) return "ok";
  if (at < 0) return "fail";
  const nextWritten = field === "form" && value && written !== value ? writtenHookForm(next) : next;
  if (written.length === 0) return "fail";
  edits.push({ at, old: written, next: nextWritten });
  return "ok";
}

function markerStart(word: LexWord): number {
  let at = posPrefix(word).length;
  const { family } = word;
  if (family.kind === "number" && family.writingEndingMark && word.raw[at] === family.writingEndingMark) {
    at += 1;
  }
  return at;
}

function surfaceMarkerOf(word: LexWord): string | undefined {
  const stem = numberStem(word);
  if (!stem) return undefined;
  return readSurfaceMarker(word.raw, markerStart(word), stem.calendarOrdinal);
}

/** One word's splice under way: what its steps read, the edits they plan, and whether a mapped slot was not found. */
type Splice = { word: LexWord; raw: string; prefix: string; maps: FieldMaps; edits: SlotEdit[]; failed: boolean };
/** A word family of one kind. */
type FamilyOf<K extends LexWord["family"]["kind"]> = Extract<LexWord["family"], { kind: K }>;

/** Plans the edit of a slot at `at`; a mapped slot with no place there fails the splice. */
function need(s: Splice, field: MapField, value: string | undefined, at: number, written?: string): void {
  if (pushMapped(s.edits, s.maps, field, value, at, written) === "fail") s.failed = true;
}

/** Fails the splice when the maps would change a slot that was not found. */
function missing(s: Splice, field: MapField, value: string | undefined): void {
  const next = mapped(s.maps, field, value);
  if (next && next !== value) s.failed = true;
}

/** `need` where the slot's letters stand at `at` (below 0: not found), else `missing`. */
function needHere(s: Splice, field: MapField, value: string | undefined, at: number, written = value): void {
  if (written !== undefined && at >= 0 && s.raw.startsWith(written, at)) need(s, field, value, at, written);
  else missing(s, field, value);
}

/** The place just after the last `lead` that `value` follows; -1 when there is none. */
function lastAfter(raw: string, lead: string, value: string): number {
  const at = raw.lastIndexOf(`${lead}${value}`);
  return at < 0 ? -1 : at + lead.length;
}

/** A join marker: its hook, up to the `x` after it, then its series. */
function spliceJoinMarker(s: Splice, family: FamilyOf<"joinMarker">): void {
  let at = s.prefix.length;
  const series = seriesLetters(family.series);
  if (family.hook) {
    const hook = firstMemberText(HOOK_MEMBER_SETS, family.hook);
    const written = writtenHookForm(hook);
    if (s.raw.startsWith(`${written}x`, at)) {
      need(s, "form", hook, at, written);
      at += written.length + 1;
    } else {
      missing(s, "series", series);
      missing(s, "form", hook);
    }
  }
  needHere(s, "series", series, at);
}

/** The hook of a hook word, a hook compound, or an `x` word that opens with one. */
function spliceHook(s: Splice): void {
  const { word, raw, prefix } = s;
  const { family } = word;
  if (family.kind === "hook") {
    const form = firstMemberText(HOOK_MEMBER_SETS, family.members);
    need(s, "form", form, raw.indexOf(form), form);
  } else if (family.kind === "hookCompound") {
    const at = prefix.length + family.leftRoot.length + memberText("parser.WORD_ENDING_CONSTRUCTIONS", family.leftEnding).length;
    needHere(s, "form", memberText("parser.HOOK_EXTRA_NOUN", family.hook), at);
  } else if (family.kind === "x" && family.hook) {
    const hook = memberText("parser.HOOK_EXTRA_NOUN", family.hook);
    needHere(s, "form", hook, prefix.length, writtenHookForm(hook));
  }
  if (word.hookCompound && family.kind !== "hookCompound") {
    const hook = memberText("parser.HOOK_EXTRA_NOUN", word.hookCompound.hook);
    const at = raw.lastIndexOf(hook);
    if (at >= 0) need(s, "form", hook, at, hook);
  }
}

/** A say word: after its `w`, the reach, one letter, then the answer. */
function spliceSay(s: Splice, family: FamilyOf<"say">): void {
  const at = s.prefix.length;
  const reach = vowelLetters(family.reach);
  const answer = vowelLetters(family.answer);
  const scopeAt = s.raw[at] === "w" ? at + 1 : -1;
  needHere(s, "scope", reach, scopeAt);
  needHere(s, "answer", answer, scopeAt < 0 ? -1 : scopeAt + reach.length + 1);
}

/** An `x` word's scope, stance, pointer and locus, each where its family writes it. */
function spliceX(s: Splice, family: FamilyOf<"x">): void {
  const { word, raw, prefix } = s;
  const scope = scopeValue(word);
  const stance = stanceValue(word);
  if ((family.xFamily === "pointer" || family.xFamily === "role") && raw[prefix.length] === "w" && scope) {
    const scopeAt = prefix.length + 1;
    needHere(s, "scope", scope, scopeAt);
    const pointer = pointerValue(word);
    if (pointer) needHere(s, "pointer", pointer, scopeAt + scope.length + partLength(family.part));
  }
  if ((family.xFamily === "ability" || family.xFamily === "role") && stance) needHere(s, "stance", stance, lastAfter(raw, "x", stance));
  if (family.xFamily === "sake" && stance) {
    const at = lastAfter(raw, "th", stance);
    needHere(s, "stance", stance, at);
    const locus = locusValue(word);
    if (locus && family.horizon) needHere(s, "locus", locus, at < 0 ? -1 : at + stance.length + 1);
  }
  if ((family.xFamily === "scope" || family.xFamily === "hookPrefix" || (family.xFamily === "lateral" && family.landmark)) && scope) {
    needHere(s, "scope", scope, lastAfter(raw, "th", scope));
  }
}

/**
 * Replace mapped letter slots in `word.raw`. Unmapped fields stay. `fail` when a
 * mapped slot is present but cannot be found in `raw`.
 */
export function spliceWord(word: LexWord, maps: FieldMaps): SpliceOutcome {
  const { raw, family } = word;
  const s: Splice = { word, raw, prefix: posPrefix(word), maps, edits: [], failed: false };
  if (family.kind === "joinMarker") spliceJoinMarker(s, family);
  spliceHook(s);
  if (family.kind === "say") spliceSay(s, family);
  if (family.kind === "x") spliceX(s, family);
  if (family.kind === "number" || (family.kind === "x" && family.xFamily === "numeric")) needHere(s, "marker", surfaceMarkerOf(word), markerStart(word));

  if (s.failed) return { kind: "fail", raw };
  if (s.edits.length === 0) return { kind: "same", raw };
  const next = applyEdits(raw, s.edits);
  if (next === null) return { kind: "fail", raw };
  if (next === raw) return { kind: "same", raw };
  return { kind: "changed", raw: next };
}

export type WordReplacement = { from: string; to: string; position: number };

export function replacePositionCore(text: string, position: number, from: string, to: string): string | null {
  const parts = text.split(/(\s+)/);
  let wordI = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    if (part.length === 0 || /^\s+$/.test(part)) continue;
    if (wordI === position) {
      const peeled = peelWordChunk(part);
      const dest = peeled.core === from ? to : unfillSelfChange(peeled.core, from, to);
      if (dest === null) return null;
      parts[i] = `${peeled.prefix}${dest}${peeled.suffix}`;
      return parts.join("");
    }
    wordI += 1;
  }
  return null;
}

export function applySpanPatches(markdown: string, patches: { index: number; length: number; next: string }[]): string {
  const ordered = [...patches].sort((a, b) => b.index - a.index);
  let out = markdown;
  for (const patch of ordered) {
    out = `${out.slice(0, patch.index)}${patch.next}${out.slice(patch.index + patch.length)}`;
  }
  return out;
}

export type ExampleRewrite = {
  nextSource: string;
  replacements: WordReplacement[];
  reviews: { raw: string; message: string }[];
};

/**
 * Patch planned word replacements into a span from its end, so earlier positions stay put. A change the span text
 * does not hold becomes a review. `patch` defaults to `replacePositionCore`; the replacements come back in position order.
 */
export function patchWordsFromEnd(
  source: string,
  planned: WordReplacement[],
  reviews: ExampleRewrite["reviews"],
  patch: (text: string, change: WordReplacement) => string | null = (text, change) =>
    replacePositionCore(text, change.position, change.from, change.to),
): { nextSource: string; replacements: WordReplacement[] } {
  let nextSource = source;
  const replacements: WordReplacement[] = [];
  for (const change of [...planned].sort((a, b) => b.position - a.position)) {
    const patched = patch(nextSource, change);
    if (patched === null) {
      reviews.push({ raw: change.from, message: "span text does not hold the parsed word" });
      continue;
    }
    nextSource = patched;
    replacements.push(change);
  }
  return { nextSource, replacements: replacements.sort((a, b) => a.position - b.position) };
}

/** Apply maps to highlighted words in one example. Patches `source` (the stored span). */
export function rewriteExample(example: Example, hitIndexes: number[], maps: FieldMaps): ExampleRewrite {
  const reviews: { raw: string; message: string }[] = [];
  const planned: WordReplacement[] = [];
  for (const i of [...new Set(hitIndexes)].sort((a, b) => a - b)) {
    const item = example.words[i];
    invariant(item, () => `rewriteExample: hit index ${i} is past the example's ${example.words.length} words (${example.text})`);
    const raw = item.word.raw;
    const outcome = spliceWord(item.word, maps);
    if (item.position < 0) {
      if (outcome.kind !== "same") reviews.push({ raw, message: "word not placed in the span" });
      continue;
    }
    if (outcome.kind === "fail") {
      reviews.push({ raw, message: "could not splice" });
      continue;
    }
    if (outcome.kind === "same") continue;
    planned.push({ from: raw, to: outcome.raw, position: item.position });
  }
  const { nextSource, replacements } = patchWordsFromEnd(example.source, planned, reviews);
  if (example.fixed) return refuseFixed(example, [...replacements.map((r) => r.from), ...reviews.map((r) => r.raw)]);
  return { nextSource, replacements, reviews };
}

/** A deliberately wrong example keeps its text: each word an edit would touch gets the review instead of a replacement. */
function refuseFixed(example: Example, touched: string[]): ExampleRewrite {
  const message = `deliberately wrong: ${example.fixed}`;
  return { nextSource: example.source, replacements: [], reviews: [...new Set(touched)].map((raw) => ({ raw, message })) };
}

export type FileRewrite = {
  text: string;
  replacements: WordReplacement[];
  reviews: { raw: string; message: string; line: number }[];
  parseErrors: { span: string; line: number; reason: string }[];
  unplacedGloss: { from: string; to: string; line: number }[];
  /** Gloss pairs left as documented because the parser rejects their Ageben (0-based line of the Ageben). */
  rejectedGloss: { ageben: string; line: number }[];
};

type SpanPatch = { example: Example; nextSource: string };

/**
 * The patches to write: each one that changes its span and whose new text still parses. A deliberately wrong
 * example (`fixed`) is never written, whatever edit planned it; a patch that no longer parses goes to `parseErrors`.
 */
function parsingPatches(
  patches: SpanPatch[],
  tables: ClassifyTables,
  checkAmbiguity: boolean,
  parseErrors: FileRewrite["parseErrors"],
  lineOf: (index: number) => number,
): SpanPatch[] {
  const applied: SpanPatch[] = [];
  for (const patch of patches) {
    if (patch.example.fixed || patch.nextSource === patch.example.source) continue;
    const reason = reparseSpan(patch.nextSource, patch.example.cls, tables, checkAmbiguity);
    if (reason) {
      parseErrors.push({ span: patch.nextSource, line: lineOf(patch.example.index), reason });
      continue;
    }
    applied.push(patch);
  }
  return applied;
}

/**
 * Patch spans (from the end of the file), reparse, then regenerate morph lines
 * whose Ageben is one of the new span texts. A span that does not reparse is
 * left as written; other spans in the file still apply. A patch on a deliberately
 * wrong example (`Example.fixed`) is skipped.
 */
export function rewriteMarkdownSpans(
  markdown: string,
  patches: { example: Example; nextSource: string }[],
  tables: ClassifyTables,
  checkAmbiguity = false,
): FileRewrite {
  const parseErrors: FileRewrite["parseErrors"] = [];
  const lineOf = (index: number) => markdown.slice(0, index).split("\n").length;
  const applied = parsingPatches(patches, tables, checkAmbiguity, parseErrors, lineOf);
  const nextTexts = new Set(applied.map((p) => p.nextSource.trim()));
  const text = applySpanPatches(
    markdown,
    applied.map((p) => ({ index: p.example.index, length: p.example.source.length, next: p.nextSource })),
  );
  const regloss = applied.length
    ? reglossMarkdown(text, tables, (pair) => nextTexts.has(pair.ageben.trim()))
    : { text, edits: [], unplaced: [], rejected: [] };
  return {
    text: regloss.text,
    replacements: [],
    reviews: [],
    parseErrors,
    unplacedGloss: regloss.unplaced.map((edit) => ({ from: edit.from, to: edit.to, line: edit.line })),
    rejectedGloss: regloss.rejected.map((pair) => ({ ageben: pair.ageben, line: pair.line })),
  };
}

/** Patch literal / TSV bodies in place (never a `fixed` example). No morph follow (that is Markdown-only). */
export function rewritePlainSpans(
  source: string,
  patches: { example: Example; nextSource: string }[],
  tables: ClassifyTables,
  checkAmbiguity = false,
): FileRewrite {
  const parseErrors: FileRewrite["parseErrors"] = [];
  const lineOf = (index: number) => source.slice(0, index).split("\n").length;
  const applied = parsingPatches(patches, tables, checkAmbiguity, parseErrors, lineOf);
  const text = applySpanPatches(
    source,
    applied.map((p) => ({ index: p.example.index, length: p.example.source.length, next: p.nextSource })),
  );
  return { text, replacements: [], reviews: [], parseErrors, unplacedGloss: [], rejectedGloss: [] };
}

/** Current map-field values on a word (marker is the surface spelling). */
export function mapSlot(word: LexWord, field: MapField): string | undefined {
  switch (field) {
    case "series":
      return seriesValue(word);
    case "form":
      return formValues(word)[0];
    case "marker":
      return surfaceMarkerOf(word);
    case "scope":
      return scopeValue(word);
    case "answer":
      return answerValue(word);
    case "stance":
      return stanceValue(word);
    case "pointer":
      return pointerValue(word);
    case "locus":
      return locusValue(word);
  }
}
