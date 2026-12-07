/**
 * The field checks of a number body and of a rejection row's `wordShape` (check.ts runs them per row). A
 * `wordShape` is the `word` template the failed-word pass lays over a word the word grammar or the lexicon rejects:
 * its scope is `word`, each position has exactly one part, no item has an `except`, each `spell` part names a
 * spelling, each `body` part passes {@link checkBody}, and its slots name `letters` (and only `letters`), since that
 * matcher reads no other shape. The witness check ({@link checkShapeWitnesses})
 * lays the row's own shape and every other row's shape over each of the row's rejects; {@link wordShapeCoverage} lists
 * the `noWord` rows whose failing reject words no row's shape covers.
 */
import { peelWordChunk } from "../parse/peel.js";
import { matchWordTemplate, wordShapeMatches } from "../parse/word-shape.js";
import type { NumberBody, Reject, Slot, SlotTemplate, TemplateItem } from "./types.js";

type Bound = { min?: number; max?: number };

/** A bound gives a `min`, a `max` or both, and its `min` is no higher than its `max`. */
function checkBound(bound: Bound | undefined, what: string, field: (message: string) => void): void {
  if (!bound) return;
  if (bound.min === undefined && bound.max === undefined) field(`${what} bounds nothing: give it a min, a max or both`);
  if (bound.min !== undefined && bound.max !== undefined && bound.min > bound.max) field(`${what} min ${bound.min} is above its max ${bound.max}`);
}

/**
 * A slot's number body against itself: each bound gives a `min` no higher than its `max` (and `value` one of them),
 * `notTails` names a tail and none `tails` names, and `value` (read on a plain body only) is not under `plain: false`
 * or beside an `exponent`. An `exponent` never holds under `plain: true`; its `sign` is `+` or `-`, and its `value`
 * and `digits` are bounds, as `digit` is.
 */
export function checkBody(body: NumberBody, what: string, field: (message: string) => void): void {
  for (const [name, bound] of [["digits", body.digits], ["value", body.value], ["groupCount", body.groupCount], ["digit", body.digit]] as const) {
    checkBound(bound, `${what} ${name}`, field);
  }
  if (body.notTails?.length === 0) field(`${what} notTails names no tail; omit it`);
  for (const tail of body.notTails ?? []) if (body.tails?.includes(tail)) field(`${what} tail ${tail} is in both tails and notTails`);
  if (body.value && body.plain === false) field(`${what} value reads a plain body only, so it never holds with plain: false`);
  if (body.sign?.length === 0) field(`${what} sign names no sign; omit it`);
  for (const sign of body.sign ?? []) if (sign !== "+" && sign !== "-") field(`${what} sign ${sign} is not + or -`);
  const exponent = body.exponent;
  if (exponent) {
    if (exponent.sign !== undefined && exponent.sign !== "+" && exponent.sign !== "-") field(`${what} exponent sign ${exponent.sign} is not + or -`);
    checkBound(exponent.value, `${what} exponent value`, field);
    checkBound(exponent.digits, `${what} exponent digits`, field);
    if (body.plain === true) field(`${what} exponent never holds with plain: true, since a plain body has no exponent`);
    if (body.value) field(`${what} value reads a plain body only, so it never holds with an exponent; use digit`);
  }
}

/** A `wordShape` slot names `letters` only, and at least one. */
function checkShapeSlot(slot: Slot, what: string, field: (message: string) => void): void {
  for (const key of Object.keys(slot)) if (key !== "letters") field(`${what} names ${key}; a wordShape slot names letters only`);
  if (slot.letters === undefined) field(`${what} names no letters: a slot reads only \`letters\``);
  else if (slot.letters.length === 0) field(`${what} letters names no letter; omit the slot`);
}

/** The parts a position may have, exactly one of which it has (as the matcher reads it, `positionEnds` in word-shape.ts). */
const POSITION_PARTS = ["spell", "root", "body", "slot", "rest"] as const;

/** Each position under a template item; an item with `except` is refused, since the matcher reads none. */
function walkItem(item: TemplateItem, what: string, field: (message: string) => void): void {
  if ("name" in item) {
    const at = `${what} ${item.name}`;
    const parts = POSITION_PARTS.filter((key) => item[key] !== undefined);
    if (parts.length !== 1) field(`${at}: one of spell, root, body, slot, rest (has ${parts.join(", ") || "none"})`);
    if (item.slot) checkShapeSlot(item.slot, `${at} slot`, field);
    if (item.spell?.length === 0) field(`${at} spell names no spelling`);
    if (item.body) checkBody(item.body, `${at} body`, field);
  } else if ("choice" in item) for (const it of item.choice) walkItem(it, what, field);
  else if ("group" in item) for (const it of item.group) walkItem(it, what, field);
  else if ("optional" in item) walkItem(item.optional, what, field);
  else if ("repeat" in item) walkItem(item.repeat, what, field);
  else {
    field(`${what}: a \`word\` template has no \`item\` with \`except\``);
    walkItem(item.item, what, field);
  }
}

/** A row's `wordShape`: its scope is `word`, and each of its positions passes ({@link walkItem}). */
export function checkWordShape(shape: SlotTemplate, field: (message: string) => void): void {
  if (shape.scope !== "word") field(`wordShape scope is ${shape.scope}; a wordShape's scope is word`);
  for (const item of shape.positions) walkItem(item, "wordShape", field);
}

/** A row's shape fields: its `wordShape` passes {@link checkWordShape}, and `wordShapeMiss` comes only with a `wordShape`. */
export function checkShapeFields(row: { wordShape?: SlotTemplate; wordShapeMiss?: true }, field: (message: string) => void): void {
  if (row.wordShape) checkWordShape(row.wordShape, field);
  else if (row.wordShapeMiss) field("wordShapeMiss without a wordShape: it says where a wordShape is laid, so give the row one");
}

/** A row as the witness check reads it: its id, its shape, its rejects, and whether it gives no word. */
export type ShapedRow = { id: string; wordShape?: SlotTemplate; wordShapeMiss?: true; reject: readonly Reject[]; noWord?: true };

/** The words of a reject, each peeled of its punctuation ({@link peelWordChunk}). */
export function rejectWords(text: string): string[] {
  return text.split(/\s+/).map((chunk) => peelWordChunk(chunk).core).filter((word) => word !== "");
}

/**
 * A shaped row's plain-string rejects against the shapes: some word of each reject matches the row's own `wordShape`,
 * and no word of it matches the shape of another row of `shaped` (the rows the check was given that have a
 * `wordShape`, each passing {@link checkWordShape}). Only shapes are compared, never rejects: a word two rows both
 * reject fails here only when both rows' shapes match it, since the failed-word pass would then report both rows.
 * Another row's `wordShapeMiss` shape is laid only over a word that `missesLexicon` says parses and misses the lexicon,
 * as the pass lays it (with no `missesLexicon`, over every word).
 */
export function checkShapeWitnesses(
  row: ShapedRow,
  shaped: readonly ShapedRow[],
  add: (message: string) => void,
  missesLexicon?: (word: string) => boolean,
): void {
  const shape = row.wordShape;
  if (!shape) return;
  const others = shaped.filter((other) => other !== row && !(missesLexicon && other.wordShapeMiss));
  const missOthers = missesLexicon ? shaped.filter((other) => other !== row && other.wordShapeMiss) : [];
  for (const reject of row.reject) {
    if (typeof reject !== "string") continue;
    const words = rejectWords(reject);
    try {
      if (!words.some((word) => matchWordTemplate(shape, word))) add(`\`${reject}\`: no word of it matches the row's own wordShape`);
      for (const word of words) {
        const ids = wordShapeMatches(word, others);
        const missIds = wordShapeMatches(word, missOthers);
        if (missIds.length > 0 && missesLexicon?.(word)) ids.push(...missIds);
        for (const id of ids) add(`\`${reject}\`: its word \`${word}\` matches the wordShape of ${id}`);
      }
    } catch (error) {
      // A guard: `checkWordShape` refuses each shape the matcher cannot read, so a shape that passes it never lands here.
      add(`\`${reject}\`: the matcher cannot read a wordShape: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
  }
}

/** How a word of a reject fails: in the word grammar (`grammar`), or after it, by missing the lexicon (`miss`). */
export type WordFailure = "grammar" | "miss";

/**
 * The ids of the `noWord` rows with a plain-string reject and no `wordShape` that no shape covers: the rows whose
 * rejected word the failed-word pass cannot report. Such a row is covered when each of its plain rejects has a word
 * that fails, and some row of `rows` has a shape, its own or another's, that matches every word of it that fails, as
 * the pass lays it (a `wordShapeMiss` shape over a lexicon miss only). `failure` says how a word fails (with none,
 * every word fails in the word grammar); each shape is laid only when it passes {@link wordShapeOk}.
 */
export function wordShapeCoverage(rows: readonly ShapedRow[], failure: (word: string) => WordFailure | undefined = () => "grammar"): string[] {
  const shaped = rows.filter((row) => row.wordShape && wordShapeOk(row.wordShape));
  const grammarShapes = shaped.filter((row) => !row.wordShapeMiss);
  const lays = (shape: SlotTemplate, word: string) => {
    try {
      return matchWordTemplate(shape, word);
    } catch {
      return false;
    }
  };
  const covered = (word: string, how: WordFailure) => (how === "miss" ? shaped : grammarShapes).some((row) => lays(row.wordShape!, word));
  const rejectCovered = (reject: string) => {
    const failing = rejectWords(reject).flatMap((word) => {
      const how = failure(word);
      return how ? [{ word, how }] : [];
    });
    return failing.length > 0 && failing.every(({ word, how }) => covered(word, how));
  };
  return rows
    .filter((row) => row.noWord && !row.wordShape)
    .filter((row) => {
      const plain = row.reject.filter((reject): reject is string => typeof reject === "string");
      return plain.length > 0 && !plain.every(rejectCovered);
    })
    .map((row) => row.id);
}

/** Whether a `wordShape` passes {@link checkWordShape}, so the matcher can lay it over a word. */
export function wordShapeOk(shape: SlotTemplate): boolean {
  let ok = true;
  checkWordShape(shape, () => (ok = false));
  return ok;
}
