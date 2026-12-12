// A `word` template laid over a string the word grammar or the lexicon rejects (after-the-tables.md#words): which
// reservation rows' shapes the string has. The template's parts are read off the raw letters, backtracking, with no
// word grammar: `spell` a listed spelling, `root` a content root, `body` a number body the row's `NumberBody` picks out,
// `slot` a PoS letter, `rest` any letters left.
import { assertNever } from "../assert.js";
import type { NumberBody, SlotTemplate, TemplateItem, TemplatePosition } from "../grammar/types.js";
import { bodyMatches } from "./number-body.js";
import type { LexWord } from "./types.js";
import { parseNumberStem } from "./word.js";

/** A content root's letters: vowels, and the onsets a root reads between them (`Onset` in word.peggy). */
const ROOT_VOWELS = "aeou";
const ROOT_ONSETS = "hwdybgzmnvlr";

/** The slot fields a `word` template reads: a PoS letter. */
const WORD_SLOT_FIELDS = new Set(["letters"]);

/** A cut may not fall inside `th`, which is one letter. */
function cutOk(text: string, at: number): boolean {
  return at <= 0 || at >= text.length || !(text[at - 1] === "t" && text[at] === "h");
}

/** The ends of the content roots `V(CV)+` that start at `from`, with `th` read as one letter (no root onset). */
function rootEnds(text: string, from: number): number[] {
  const ends: number[] = [];
  if (!ROOT_VOWELS.includes(text[from] ?? "-")) return ends;
  // `t` is no onset, so a `th` ends the root.
  for (let at = from + 1; at + 1 < text.length; at += 2) {
    if (!ROOT_ONSETS.includes(text[at]!) || !ROOT_VOWELS.includes(text[at + 1]!)) break;
    ends.push(at + 2);
  }
  return ends;
}

/** The ends of the number bodies that start at `from` and that `body` picks out (`bodyMatches`). */
function bodyEnds(text: string, from: number, body: NumberBody): number[] {
  const ends: number[] = [];
  for (let end = from + 1; end <= text.length; end++) {
    const stem = parseNumberStem(text.slice(from, end));
    if (stem && bodyMatches(body, { raw: text, family: { kind: "number", stem } } as LexWord)) ends.push(end);
  }
  return ends;
}

/** Where one occurrence of a position, started at `from`, may end. */
function positionEnds(text: string, from: number, position: TemplatePosition): number[] {
  const kinds = (["spell", "root", "body", "slot", "rest"] as const).filter((key) => position[key] !== undefined);
  if (kinds.length !== 1) throw new Error(`word template position "${position.name}": one of spell, root, body, slot, rest (has ${kinds.join(", ") || "none"})`);
  let ends: number[];
  const kind = kinds[0]!;
  switch (kind) {
    case "spell":
      ends = position.spell!.filter((spelling) => spelling && text.startsWith(spelling, from)).map((spelling) => from + spelling.length);
      break;
    case "root":
      ends = rootEnds(text, from);
      break;
    case "body":
      ends = bodyEnds(text, from, position.body!);
      break;
    case "slot": {
      const slot = position.slot!;
      const other = Object.keys(slot).filter((key) => !WORD_SLOT_FIELDS.has(key));
      if (other.length || !slot.letters) throw new Error(`word template position "${position.name}": a slot reads only \`letters\` (has ${other.join(", ") || "none"})`);
      ends = slot.letters.filter((letter) => text.startsWith(letter, from)).map((letter) => from + letter.length);
      break;
    }
    case "rest":
      ends = [];
      for (let end = from + 1; end <= text.length; end++) ends.push(end);
      break;
    default:
      return assertNever(kind, "template position kind");
  }
  return [...new Set(ends)].filter((end) => cutOk(text, end));
}

type Next = (at: number) => boolean;

/** `count` to `max` more occurrences of `one`, each of which reads at least one letter, then `next`. */
function repeatFrom(at: number, count: number, min: number, max: number | undefined, one: (at: number, next: Next) => boolean, next: Next): boolean {
  if (count >= min && next(at)) return true;
  if (max !== undefined && count >= max) return false;
  return one(at, (end) => end > at && repeatFrom(end, count + 1, min, max, one, next));
}

function matchItem(text: string, item: TemplateItem, at: number, next: Next): boolean {
  if ("choice" in item) return item.choice.some((alternative) => matchItem(text, alternative, at, next));
  if ("group" in item) return matchSequence(text, item.group, 0, at, next);
  if ("optional" in item) return matchItem(text, item.optional, at, next) || next(at);
  if ("repeat" in item) {
    const one = (from: number, then: Next) => matchItem(text, item.repeat, from, then);
    return repeatFrom(at, 0, item.min ?? 1, item.max, one, next);
  }
  if ("except" in item) throw new Error("a `word` template has no `item` with `except`");
  const position = item;
  const one = (from: number, then: Next) => positionEnds(text, from, position).some((end) => then(end));
  return repeatFrom(at, 0, position.min, position.max, one, next);
}

function matchSequence(text: string, items: TemplateItem[], index: number, at: number, next: Next): boolean {
  if (index === items.length) return next(at);
  return matchItem(text, items[index]!, at, (end) => matchSequence(text, items, index + 1, end, next));
}

/** Whether a `word` template lays over the whole of `text`, part by part (backtracking). */
export function matchWordTemplate(template: SlotTemplate, text: string): boolean {
  if (template.scope !== "word") throw new Error(`matchWordTemplate: a \`word\` template, not \`${template.scope}\``);
  return matchSequence(text, template.positions, 0, 0, (end) => end === text.length);
}

/** The ids of the rows whose `wordShape` lays over `text`. */
export function wordShapeMatches(text: string, rows: { id: string; wordShape?: SlotTemplate }[]): string[] {
  return rows.filter((row) => row.wordShape && matchWordTemplate(row.wordShape, text)).map((row) => row.id);
}
