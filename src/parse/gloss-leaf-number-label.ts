/**
 * Leaf family: number words by the structure of their label ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)),
 * the labels `numberLabel` and `stanceNumberLabel` (morph-gloss-labels.ts) build beyond a plain count or rank.
 */
import { built, endingPart, frontPartsOf, part, type BuiltWord } from "../forms/built.js";
import { digitSyllables, NUMBER_ENDING } from "./gloss-numbers.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { codeOfJob, formOfJob, membersByJob, perInventory, type FormInventory, codeText } from "../forms/inventory.js";
import { NUMBER_BLANK, cardinalEnglish } from "./morph-gloss-tables.js";
import { leafEntry, ofCore } from "./gloss-leaf-entry.js";
import { spokenOfWritten } from "./number-marker.js";
import { frontOfText, leafPattern, type LeafFront } from "./leaf-front.js";
import { ENDING } from "./ending-jobs.js";
import { ROLE } from "./role-jobs.js";

/**
 * A code letter → its letter name in the inventory (letter-names.md#letter-names): the letter's job in `form.letter`,
 * as `form.letterName` spells it.
 */
const letterNames = perInventory((inventory) => {
  const out = new Map<string, string>();
  for (const [job, name] of Object.entries(membersByJob(inventory, "form.letterName"))) out.set(codeText(codeOfJob("form.letter", job)), name);
  return out;
});

/** A stance `/th/` number's label → its written number (numbers.md § Number as stance). */
const STANCE_NUMBER: Record<string, string> = {
  likely: "+",
  unlikely: "-",
  "per-a-source": "_",
  certain: "+e",
  "no-chance": "+0e",
  "gazillion-percent-sure": "+1e",
  virtually: "-e-",
};

/** A digitless or named number label → its written number (number-markers.md, digitless-exponents.md). */
const NAMED_NUMBER: Record<string, string> = {
  "plus-infinity": "+e",
  "minus-infinity": "-e",
  "more-than-one": "+",
  "negative-unspecified": "-",
  "some-rank": "#",
  "some-rank-from-end": "#-",
  "some-label": "_",
  "negative-label": "_-",
  "plus-minus-bound": "+-",
  // A bare `rue` / `rua` glosses as its marker (no page gives it a reading).
  "_-": "_-",
  "+-": "+-",
  "start-place": "#e-",
  "starting-with": "#e-",
  "last-place": "#e",
  finally: "#e",
};

type Written = { marker: string; body: string };

/** A cardinal word back to its digits (`three` → `3`), zero to twelve as `cardinalEnglish` spells them. */
const CARDINAL_DIGITS = new Map(Array.from({ length: 13 }, (_, n) => [cardinalEnglish(n), String(n)]));

/**
 * A free hyperbole's label (special-values.md#hyperbole) → its written number: the count, then the comic unit
 * (`three-gazillion` → `+3e`, `minus-three-gazillionth` → `-3e-`, `three-umpteenth-first` → `#3e-`, `1.1-gazillion` → `+1.1e`).
 */
function hyperboleNumber(label: string): Written | undefined {
  const parts = label.match(/^(minus-)?(.+?)-(gazillion|gazillionth|umpteenth|umpteenth-first)$/);
  if (!parts) return undefined;
  const [, minus, count, unit] = parts as [string, string | undefined, string, string];
  const digits = CARDINAL_DIGITS.get(count) ?? (/^\d*(?:\.\d+)?$/.test(count) ? count : undefined);
  const rank = unit.startsWith("umpteenth");
  if (!digits || (rank && minus)) return undefined;
  const tiny = unit === "gazillionth" || unit === "umpteenth-first";
  return { marker: rank ? "#" : minus ? "-" : "+", body: `${digits}e${tiny ? "-" : ""}` };
}

/** A label body back to its written digits: the glosser's `yo` / `yu` closers are `%` / `%*`. */
const bodyOf = (label: string): string => label.replace(/yo$/, "%").replace(/yu$/, "%*");

const markerOf = (text: string): Written => {
  const marker = ["#-", "_-", "+-", "_#", "+", "-", "#", "_"].find((m) => text.startsWith(m))!;
  return { marker, body: text.slice(marker.length) };
};

/** The written numbers a label can name, marker and body apart. */
function writtenNumbers(label: string, front: LeafFront | undefined): Written[] {
  if (front === ROLE.stance) {
    const stance = STANCE_NUMBER[label];
    if (stance) return [markerOf(stance)];
    const source = label.match(/^per-source-(.+)$/);
    if (source) return [{ marker: "_", body: bodyOf(source[1]!) }];
    const hand = label.match(/^(\d+)(?:st|nd|rd|th)-hand$/);
    if (hand) return [{ marker: "#", body: hand[1]! }];
    const likely = label.match(/^(\d+)-percent-likely$/);
    if (likely) return [{ marker: "+", body: likely[1]! }];
  }
  const named = NAMED_NUMBER[label];
  if (named) return [markerOf(named)];
  const hyperbole = hyperboleNumber(label);
  if (hyperbole) return [hyperbole];
  const fromEnd = label.match(/^(\d+)(?:st|nd|rd|th)-from-end$/);
  if (fromEnd) return [{ marker: "#-", body: fromEnd[1]! }];
  const prefixed = label.match(/^(negative-label|plus-minus|minus|divided-by)-(.+)$/);
  if (prefixed) {
    const marker = { "negative-label": "_-", "plus-minus": "+-", minus: "-", "divided-by": "-" }[prefixed[1]!]!;
    return [{ marker, body: bodyOf(prefixed[2]!) }];
  }
  // A calendar date (digit-strings.md#time: `_#22,7`, *22 July*; `_#` alone with no digits), then a code; a code never
  // starts with `-`, so `_--e-` is the negative label's fallback below.
  const date = label.match(/^_#(.*)$/);
  if (date) return [{ marker: "_#", body: date[1]! }];
  const code = label.match(/^_(?!-)(.+)$/);
  if (code) return [{ marker: "_", body: code[1]! }];
  // A rank with its marker and no hyphen, a digitless exponent after its body (`#2,3`, `#-2,3`, `#2,3e`); `#-e0` may
  // also be the fallback's below (`#` and `e0`), so both are candidates and the re-gloss check keeps the one it is.
  const rank = label.match(/^(#-?)([\d.e][\d.,e-]*)$/);
  const ranks = rank ? [{ marker: rank[1]!, body: rank[2]! }] : [];
  // The glosser's fallback: marker, digitless exponent and body joined by `-` (`#-e0`, `+-1e`, `+--e-`); a
  // two-letter marker first, so `+--e-` is `rua` with `e-`.
  const joined = label.match(/^(_-|\+-|#-|[#+-])-(.+)$/);
  if (joined) return [...ranks, { marker: joined[1]!, body: bodyOf(joined[2]!) }];
  if (rank) return ranks;
  if (/^\d[\d.,e%-]*(?:yo|yu)?$/.test(label)) return [{ marker: "+", body: bodyOf(label) }];
  return [];
}

/** A syllable of `form.numberWord` in the inventory (`decimalPoint` → `ye`). */
const numberWord = (job: string, inventory: FormInventory): string => formOfJob(inventory, "form.numberWord", job);

const spokenDigits = (digits: string, inventory: FormInventory): string =>
  [...digits].map((digit) => (digit === "." ? numberWord("decimalPoint", inventory) : digitSyllables(inventory)[Number(digit)])).join("");

/** One group spoken: a digitless exponent after its mantissa (`1e` → `bawa`), exponent digits before it (`2e1` → `wabayado`). */
function spokenGroup(group: string, inventory: FormInventory): string | undefined {
  const parts = group.match(/^(\d*(?:\.\d+)?)(?:e(-?)(\d*))?(%\*|%)?$/);
  if (!parts) return undefined;
  const [, mantissa = "", minus, exponent, percent] = parts;
  const sign = numberWord(minus ? "exponentDown" : "exponentUp", inventory);
  let text = spokenDigits(mantissa, inventory);
  if (exponent) text = sign + spokenDigits(exponent, inventory) + (mantissa ? numberWord("exponentEnd", inventory) + text : "");
  else if (minus !== undefined) text += sign;
  return text + (percent === "%*" ? numberWord("percentagePoints", inventory) : percent ? numberWord("percent", inventory) : "");
}

/** One code field spoken: digits, the point `ye`, letter names, and `'` before a vowel (number-markers.md#letter-codes). */
function spokenCode(field: string, inventory: FormInventory): string | undefined {
  let text = "";
  for (let i = 0; i < field.length; i++) {
    const ch = field.startsWith("th", i) ? "th" : field[i]!;
    i += ch.length - 1;
    const syllable =
      ch === "." ? numberWord("decimalPoint", inventory)
      : /\d/.test(ch) ? digitSyllables(inventory)[Number(ch)]
      : (letterNames(inventory).get(ch) ?? (/^[uaoe]$/.test(ch) ? `'${ch}` : undefined));
    if (syllable === undefined) return undefined;
    text += syllable;
  }
  return text;
}

/** A written number as spoken, without role letter or ending; groups take the spoken comma `the` (digitless-exponents.md#group-separator). */
export function spokenNumber({ marker, body }: Written, inventory: FormInventory): string | undefined {
  const code = marker === "_" || marker === "_#";
  const groups = body === "" ? [] : body.split(",").map((field) => (code ? spokenCode : spokenGroup)(field, inventory));
  if (groups.some((group) => group === undefined)) return undefined;
  return spokenOfWritten(marker, inventory) + groups.join(numberWord("groupSeparator", inventory));
}

/** The spoken stems (marker and digits, no role letter or ending) a number label names (`+-0e` → `ramowa`). */
export function spokenNumberStems(label: string, inventory: FormInventory, front?: LeafFront): string[] {
  return writtenNumbers(label, front).flatMap((written) => spokenNumber(written, inventory) ?? []);
}

/**
 * A number word whose label is not a plain count or rank: a digitless exponent (`g-plus-infinity` → `grawal`, `g+e`), a
 * marker and body (`g-#e0` → `growamol`, `g-2nd-from-end` → `gruodol`), a code (`z-_gg.named` → `z@_gg`), or a stance
 * number (`th-2nd-hand` → `throdol`). Both writings are candidates; the re-gloss check keeps the one the suffix names.
 * Its marker, digits and number words are no code table row's (code-table.ts), so they are parts the word step
 * (`spellBuilt`) keeps as written: they are spelled here by the index's inventory.
 */
export function numberLabelCandidates(core: string, index: GlossIndex): BuiltWord[] {
  const blank = blankCandidates(core, index.inventory);
  if (blank.length > 0) return blank;
  const leaf = leafPattern(String.raw`(←)?(.+?)(\.about|\.named|\.again)?(?:\.spelled|\.short)?`).exec(core);
  if (!leaf || (leaf[2] && leaf[4])) return [];
  const front = frontPartsOf(leaf[1]);
  const { ending, mark } = leaf[2] ? NUMBER_ENDING[".again"]! : NUMBER_ENDING[leaf[4] ?? ""]!;
  const digits = (written: Written): boolean =>
    written.marker === "_#" ? /^[\d,]*$/.test(written.body) : written.marker === "_" ? /^[\da-z.,]*$/.test(written.body) : /^[\d.,e%*-]*$/.test(written.body);
  return writtenNumbers(leaf[3]!, leaf[1] === undefined ? undefined : frontOfText(leaf[1])).filter(digits).flatMap((written) => {
    const spoken = spokenNumber(written, index.inventory);
    return [...(spoken ? [built(front, part("digits", spoken), endingPart(ending))] : []), built(front, part("endingMark", mark), part("marker", written.marker), part("digits", written.body))];
  });
}

/** A digitless number's blank label → its marker (`how-many` and `some-amount` → `+`), reversed from `NUMBER_BLANK`. */
const BLANK_MARKER = new Map(
  Object.entries(NUMBER_BLANK).flatMap(([marker, { ask, some }]) => [
    [ask, marker],
    [some, marker],
  ]),
);

/**
 * A digitless number on **-r**, its marker alone (digitless-exponents.md#a-number-with-no-digits): a fill-ask blank under a question,
 * else *some number* (`g-how-many` → `grar`, `d-some-amount` → `drar`, `b-which-place` → `bror`).
 */
function blankCandidates(core: string, inventory: FormInventory): BuiltWord[] {
  const leaf = leafPattern(String.raw`([a-z-]+)`).exec(core);
  const marker = leaf && BLANK_MARKER.get(leaf[2]!);
  if (!marker) return [];
  return [built(frontPartsOf(leaf[1]), part("marker", spokenOfWritten(marker, inventory)), endingPart(ENDING.resume))];
}

/** The family's leaf entry: tried at order 50 among the leaf families (gloss-leaf.ts). */
export const NUMBER_LABEL_LEAVES = leafEntry(50, ofCore(numberLabelCandidates));
