/**
 * The respeller: writes a text as a second inventory spells it, word by word, by parsing each word under the first
 * inventory and spelling its located parts (parts.ts) under the second.
 */
import { writtenHookForm } from "../find/rewrite.js";
import { lowerNative, toneRunLength, writingSpanEnd } from "../parse/span-scan.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { MorphWord } from "../parse/types.js";
import { parseWord } from "../parse/word.js";
import { OPAQUE_SLOTS, wordParts, type PartSlot, type WordPart } from "./parts.js";

/** A slot an inventory can trade: every slot but the opaque ones, which keep their letters. */
export type TradeSlot = Exclude<PartSlot, "digits" | "span" | "foreign">;

/**
 * An inventory: how it spells each member. `words` is the whole-word rule, checked first: a whole word (`uwen`, `yal`)
 * to the spelling this inventory gives it. `senses` is the sense rule, checked next: a word's role letter and sense
 * form, less a `gl-` / `bl-` word's `l` (`habal`), to the sense form this inventory gives it (`abam`), the role letter
 * kept. `slots` is the per-slot rule, checked last: for one slot, a part's value (`ua` in the `series` slot) to the
 * value this inventory gives it. A spelling the maps leave out stays as it is, so empty maps are the default inventory.
 */
export type Inventory = {
  readonly name: string;
  readonly words: ReadonlyMap<string, string>;
  readonly senses: ReadonlyMap<string, string>;
  readonly slots: Readonly<Partial<Record<TradeSlot, ReadonlyMap<string, string>>>>;
};

/** The default inventory: every spelling is its own. */
export const DEFAULT_INVENTORY: Inventory = Object.freeze({ name: "default", words: new Map(), senses: new Map(), slots: Object.freeze({}) });

/** Whether `inventory` gives every spelling itself, as the default inventory does. */
export function isDefaultInventory(inventory: Inventory): boolean {
  const same = (map: ReadonlyMap<string, string>) => [...map].every(([from, to]) => from === to);
  return same(inventory.words) && same(inventory.senses) && Object.values(inventory.slots).every((map) => same(map));
}

/** The parser reads the default inventory only (a later story runs it on a given one), so `from` must be it. */
function requireDefault(from: Inventory): void {
  if (!isDefaultInventory(from)) {
    throw new Error(`respell: the parser reads only the default inventory, not "${from.name}"`);
  }
}

/** A part's letters under `to`: its value traded by the slot's map, a short-written hook kept short. */
function spellPart(part: WordPart, to: Inventory): string {
  if (OPAQUE_SLOTS.has(part.slot)) return part.letters;
  const next = to.slots[part.slot as TradeSlot]?.get(part.value);
  if (next === undefined || next === part.value) return part.letters;
  return part.slot === "hook" && part.letters !== part.value ? writtenHookForm(next) : next;
}

/**
 * The word spelled under `to` from its parts: the whole-word rule first, then the sense rule (the role letter and the
 * word less its role letter and `gl-` / `bl-` `l`), else each part by the per-slot rule.
 */
export function spellParts(parts: readonly WordPart[], word: MorphWord, to: Inventory): string {
  const whole = to.words.get(word.raw);
  if (whole !== undefined) return whole;
  const prefixLength = parts.findIndex((part) => part.slot !== "pos" && part.slot !== "bound");
  if (prefixLength > 0) {
    const prefix = parts.slice(0, prefixLength).map((part) => part.letters).join("");
    const pos = parts.filter((part) => part.slot === "pos").map((part) => part.letters).join("");
    const sense = to.senses.get(pos + word.raw.slice(prefix.length));
    if (sense !== undefined) return prefix + sense;
  }
  return parts.map((part) => spellPart(part, to)).join("");
}

/**
 * One word as `to` spells it, parsed under `from` (the default inventory). Throws the parser's `WordParseError` for a
 * word that does not parse, and `UnspelledWord` for one whose parts cannot be placed.
 */
export function respellWord(raw: string, from: Inventory, to: Inventory): string {
  requireDefault(from);
  const word = parseWord(raw);
  return spellParts(wordParts(word), word, to);
}

/** One word of a text and where it sits: `text.slice(start, start + word.length)`, lowered as the parser reads it. */
export type TextWord = { word: string; start: number };

/**
 * The words of a text as the parser splits it (`segmentUtterance`, tokenize.ts), each with its offset: a writing span
 * is one word, and island braces, tone marks and a trailing end mark are not part of any word.
 */
export function textWords(text: string): TextWord[] {
  const lowered = lowerNative(text);
  const words: TextWord[] = [];
  let i = 0;
  while (i < lowered.length) {
    if (/\s/.test(lowered[i]!)) {
      i += 1;
      continue;
    }
    if (lowered[i] === "{" || lowered[i] === "}") {
      i += 1;
      continue;
    }
    const tone = toneRunLength(lowered, i);
    if (tone) {
      i += tone;
      continue;
    }
    const spanEnd = writingSpanEnd(lowered, i);
    if (spanEnd !== undefined) {
      words.push({ word: lowered.slice(i, spanEnd), start: i });
      i = spanEnd;
      continue;
    }
    let j = i;
    while (j < lowered.length && !/\s/.test(lowered[j]!) && lowered[j] !== "{" && lowered[j] !== "}") j += 1;
    const chunk = lowered.slice(i, j);
    const word = ".?!".includes(chunk.at(-1)!) ? chunk.slice(0, -1) : chunk;
    if (word) words.push({ word, start: i });
    i = j;
  }
  return words;
}

/**
 * The text as `to` spells it, parsed under `from` (the default inventory): each word respelled, everything between
 * words kept as written. A word that does not parse (a fragment, a letter named in prose) is kept as written.
 */
export function respellText(text: string, from: Inventory, to: Inventory): string {
  requireDefault(from);
  let out = "";
  let at = 0;
  for (const { word, start } of textWords(text)) {
    const parsed = tryParseWord(word);
    if (!parsed) continue;
    const next = spellParts(wordParts(parsed), parsed, to);
    if (next === parsed.raw) continue;
    out += text.slice(at, start) + next;
    at = start + word.length;
  }
  return out + text.slice(at);
}
