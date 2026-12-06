/**
 * The field checks of a number body and of a rejection row's `wordShape` (check.ts runs them per row). A
 * `wordShape` is the `word` template the failed-word pass lays over a word the word grammar or the lexicon rejects:
 * its scope is `word`, each `spell` part names a spelling, each `body` part passes {@link checkBody}, and its slots
 * name `letters` only, since that matcher reads no other slot field.
 */
import type { NumberBody, Slot, SlotTemplate, TemplateItem } from "./types.js";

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
  if (slot.letters?.length === 0) field(`${what} letters names no letter; omit the slot`);
}

/** Each position under a template item, with the slots of an `except`. */
function walkItem(item: TemplateItem, what: string, field: (message: string) => void): void {
  if ("name" in item) {
    const at = `${what} ${item.name}`;
    if (item.slot) checkShapeSlot(item.slot, `${at} slot`, field);
    if (item.spell?.length === 0) field(`${at} spell names no spelling`);
    if (item.body) checkBody(item.body, `${at} body`, field);
  } else if ("choice" in item) for (const it of item.choice) walkItem(it, what, field);
  else if ("group" in item) for (const it of item.group) walkItem(it, what, field);
  else if ("optional" in item) walkItem(item.optional, what, field);
  else if ("repeat" in item) walkItem(item.repeat, what, field);
  else {
    walkItem(item.item, what, field);
    for (const slot of item.except) checkShapeSlot(slot, `${what} except slot`, field);
  }
}

/** A row's `wordShape`: its scope is `word`, and each of its positions passes ({@link walkItem}). */
export function checkWordShape(shape: SlotTemplate, field: (message: string) => void): void {
  if (shape.scope !== "word") field(`wordShape scope is ${shape.scope}; a wordShape's scope is word`);
  for (const item of shape.positions) walkItem(item, "wordShape", field);
}
