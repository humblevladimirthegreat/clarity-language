/**
 * Number words for the realizer (docs/meta/realizer.md#leaf-labels): a number's morph-gloss leaf, written from the
 * stem the meaning view keeps and the ending its `values` record. The labels are the glosser's: the realizer rebuilds
 * the number's stem ({@link numberStem}) and writes it through `numberLabel`, `numericKindLabel`, `numberEndingSuffix`,
 * `numberBlankLabel`, `scaleLabel` and `fractionLabel`, so it writes what the glosser writes, less the surface suffix
 * (`.spelled`, `.short`): it names the preferred writing, which `spell` writes. What this file decides is where a
 * number stands, never what it is called.
 */
import { ENDING } from "../parse/ending-jobs.js";
import type { MeaningDetail, MeaningTerm, NumberStem } from "./meaning.js";
import { numberLabel, numericKindLabel } from "../parse/morph-gloss-labels.js";
import { fractionLabel, numberBlankLabel, numberEndingSuffix, scaleLabel } from "../parse/morph-gloss-tables.js";
import { Unrealized } from "./gaps.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** A digit group, a marker and a role letter, as the stem and the glosser's labels type them. */
type NumberGroup = NumberStem["groups"][number];
type NumberMarker = NumberStem["marker"];
type Pos = Parameters<typeof numberLabel>[1];

/**
 * A number leaf with its plural `-x`, a digit string's plural label (digit-strings.md#plural-labels: `bl_90x`, *the
 * nineties*), glossed as `-x` after the label (`bl-_90-x`); the view keeps it as `values.plural`.
 */
const plural = (leaf: string, values: Record<string, string> | undefined): string => (values?.["plural"] ? `${leaf}-x` : leaf);

/** Spoken markers by their written symbol (number-markers.md#markers). */
const SPEECH_MARKER: Record<string, string> = { ra: "+", ro: "#", ru: "-", re: "_", ruo: "#-", rue: "_-", rua: "+-" };

/** The written marker symbols (number-markers.md#markers), which a stem keeps as they are. */
const WRITTEN_MARKERS: ReadonlySet<string> = new Set(["+", "-", "#", "#-", "_", "+-", "_-"]);

/** A stem's marker as its written symbol: a written one as it is, a spoken one by {@link SPEECH_MARKER}; any other throws. */
export function markerSymbol(marker: string): string {
  if (WRITTEN_MARKERS.has(marker)) return marker;
  const symbol = SPEECH_MARKER[marker];
  if (symbol === undefined) throw new Error(`number marker ${marker} is neither written nor in SPEECH_MARKER`);
  return symbol;
}

/** A number term's stem with its marker written, as the glosser's labels take it with no inventory. */
const writtenStem = (stem: NumberStem): NumberStem => ({ ...stem, marker: markerSymbol(stem.marker) as NumberMarker });

/** A digitless exponent that stands alone, with no group before it (word.peggy `WritingDigitlessExp`: `e`, `e-3`, `0e`, `1e-`). */
const BARE_EXP = /^(?:[01]e-?|e-?\d*)$/;

/** One digit group as the body writes it (`formatNumberGroup`): mantissa, exponent, percent; then, on the last, a digitless `e` / `e-`. */
const GROUP = /^(\d+\.\d*|\.\d+|\d+)?(?:(e-?)(\d+))?(yo|yu)?$/;
const LAST_GROUP = /^((?:\d+\.\d*|\.\d+|\d+)?(?:e-?\d+)?(?:yo|yu)?)(e-?)?$/;

/** A digit group from its body text, or undefined when the text is none. */
function groupOf(text: string): NumberGroup | undefined {
  const match = text ? text.match(GROUP) : null;
  if (!match) return undefined;
  const [, mantissa, sign, digits, percent] = match;
  const group: NumberGroup = {};
  if (mantissa !== undefined) group.mantissa = mantissa;
  if (mantissa?.includes(".")) group.decimal = true;
  if (sign !== undefined) group.exponentSign = sign === "e-" ? "wu" : "wa";
  if (digits !== undefined) group.exponentDigits = digits;
  if (percent !== undefined) group.percent = percent as "yo" | "yu";
  return group;
}

/** A code's field (number-markers.md#letter-codes): digits as a mantissa, any field with a letter as a code. */
const codeField = (text: string): NumberGroup =>
  /^(?:\d+\.\d*|\.\d+|\d+)$/.test(text) ? { mantissa: text, ...(text.includes(".") ? { decimal: true } : {}) } : { code: text };

/**
 * A number's stem rebuilt from the view (`values.number`, `numberBody` in read-context.ts: the marker symbol, `_#` for
 * a calendar date, the groups, then a digitless exponent; and `values.marker` when the view keeps it). A trailing `e` /
 * `e-` after one plain mantissa folds into the exponent as the parser folds it (word.peggy `foldDigitlessTail`): with
 * `+`, `-` or `#` (a hyperbole, `+3e`) or on `0` or `1`; else it stays after the groups (`#-3e`). A lone exponent is
 * digitless (`+e3`, magnitude).
 */
export function numberStem(body: string | undefined, marker?: string): NumberStem {
  if (body === undefined) throw new Unrealized("missingValue", "a number detail with no value in the view");
  const symbol = marker ?? body.match(/^(#-|_-|\+-|_#|[+#_-])/)?.[1];
  if (symbol === undefined || !body.startsWith(symbol)) throw new Unrealized("missingValue", `a number ${body} with no marker the view gives`);
  const calendar = symbol === "_#";
  const stem: NumberStem = { marker: (calendar ? "_" : symbol) as NumberMarker, groups: [], ...(calendar ? { calendarOrdinal: true } : {}) };
  const rest = body.slice(symbol.length);
  if (!rest) return stem;
  if (symbol === "_") return { ...stem, groups: rest.split(",").map(codeField) };
  if (BARE_EXP.test(rest)) return { ...stem, digitlessExp: rest };
  const fields = rest.split(",");
  const last = fields.pop()!.match(LAST_GROUP);
  const groups = [...fields.map(groupOf), last?.[1] ? groupOf(last[1]) : undefined];
  if (!last || groups.some((g) => g === undefined)) throw noRule(`a number ${body}`);
  const tail = last[2];
  const only = groups.length === 1 ? groups[0]! : undefined;
  const keys = only ? Object.keys(only) : [];
  const zeroOrOne = keys.length === 1 && (only?.mantissa === "0" || only?.mantissa === "1");
  const hyperbole = only?.mantissa !== undefined && keys.every((k) => k === "mantissa" || k === "decimal") && !calendar && ["+", "-", "#"].includes(symbol);
  if (tail && (zeroOrOne || hyperbole)) return { ...stem, digitlessExp: `${only!.mantissa}${tail}` };
  return { ...stem, groups: groups as NumberGroup[], ...(tail ? { digitlessExp: tail } : {}) };
}

/** A number with neither digit groups nor exponent (resolve.ts `isDigitless`). */
const isDigitless = (stem: NumberStem): boolean => stem.groups.length === 0 && !stem.digitlessExp;

/**
 * A number's leaf under `pos` on its ending, as the glosser writes it: a digitless one on **-r** the blank of its
 * marker when `asked` (digitless-exponents.md#how-many), else *some amount* (`numberBlankLabel`); any other its label
 * and its ending's suffix (`numberLabel`, `numberEndingSuffix`). The preferred writing takes no surface suffix
 * (number-markers.md#writing-style-numeric-vs-spelled), so the gloss names the preferred one and `spell` writes it.
 */
function leafOf(stem: NumberStem, pos: string, ending: string | undefined, asked = false): string {
  if (ending === undefined) throw new Unrealized("missingValue", "a number with no ending in the view");
  if (ending === ENDING.resume && isDigitless(stem)) {
    const blank = numberBlankLabel(stem.marker, asked);
    if (blank) return `${pos}-${blank}`;
  }
  return `${pos}-${numberLabel(stem, pos as Pos)}${numberEndingSuffix(ending)}`;
}

/**
 * A number in a detail or frame under `pos`: its stem from `values.number` and `values.marker`, on `values.ending`, a
 * digitless one on **-r** the blank when `asked`.
 */
export const numberValuesLeaf = (values: Record<string, string>, pos: string, asked = false): string =>
  leafOf(numberStem(values["number"], values["marker"]), pos, values["ending"], asked);

/** A number term's stem under `pos` on `ending`, a digitless one on **-r** the blank when `asked`. */
export const numberStemLeaf = (stem: NumberStem, pos: string, ending: string | undefined, asked = false): string =>
  leafOf(writtenStem(stem), pos, ending, asked);

/**
 * A number blank in a role (digitless-exponents.md#how-many: `drar`, *how many?*; `bror`, *which place?*): the
 * blank of its marker under `pos`, from the number the meaning view keeps.
 */
export function numberBlankLeaf(number: string | undefined, pos: string): string {
  return leafOf(numberStem(number), pos, ENDING.resume, true);
}

/**
 * A number on `/th/` (number-roles.md: `th-virtually`, `th-2nd-hand`) from its frame's values, a digitless one on
 * **-r** the blank when `asked` (evidentiality.md#hand-depth).
 */
export function stanceNumberLeaf(values: Record<string, string>, asked: boolean): string {
  return numberValuesLeaf(values, "th", asked);
}

/** A number as the action (special-values.md: `vrawal`, *goes to infinity*): its label under `v` on its ending. */
export function numberVerbLeaf(number: string | undefined, ending: string | undefined): string {
  return leafOf(numberStem(number), "v", ending);
}

/** A number as a reaction (number-roles.md, special-values.md: `yrobal`, *First!*): its label under `y` on its ending. */
export function reactionNumberLeaf(number: string | undefined, ending: string | undefined): string {
  return leafOf(numberStem(number), "y", ending);
}

/**
 * A number word as a sentence linker (special-values.md#special-number-as-discourse): `xrowal` *finally*, `xrowul`
 * *starting with*, else the number's own label under `x` on its ending (`x#3e2`).
 */
export function linkerNumberLeaf(number: string | undefined, ending: string | undefined): string {
  return leafOf(numberStem(number), "x", ending);
}

/**
 * A numeric prefix's number (numeric-derivation.md), from its shorthand body, as the glosser labels it
 * (`numericKindLabel`: `quasi`, `two`, `1st`, `3,000`).
 */
export function numericLabel(body: string | undefined): string {
  if (body === undefined) throw new Unrealized("missingValue", "a numeric prefix with no number in the view");
  return numericKindLabel(numberStem(body));
}

/** A number term in a role (number-markers.md#parts-of-speech-on-numbers): its leaf under the role letter. */
export function numberTermLeaf(term: Extract<MeaningTerm, { kind: "number" }>, pos: "z" | "d" | "b"): string {
  if (term.values?.["gloss"]) throw noRule("a number with a reading of its own");
  // A digitless number on -r in a role is *some amount*; in a question the reader makes it a `blank` term instead.
  return plural(numberStemLeaf(term.stem, pos, term.values?.["ending"]), term.values);
}

/**
 * The `/w/` numbers that grade a number word (stacked-markers.md#stacked-markers: the bound in `wruabal grazal`), when
 * the number's details are those alone: each a plain `degree` number. Any other detail on a number is none.
 */
function numberDegrees(detail: MeaningDetail): MeaningDetail[] {
  const details = detail.details ?? [];
  const plain = details.every((d) => d.kind === "degree" && d.key === "lexReading:number" && !d.hosted && !d.content && !d.frames?.length && !d.details?.length);
  return plain ? details : [];
}

/** A number's leaf with the `/w/` numbers that grade it before it, the unit bracketed (`[w-plus-minus-1 | g-five]`). */
function withDegrees(detail: MeaningDetail, degrees: MeaningDetail[], leaf: (bare: MeaningDetail) => string): string {
  return `[${[...degrees.map((d) => plural(numberValuesLeaf(d.values, "w"), d.values)), leaf({ ...detail, details: [] })].join(" | ")}]`;
}

/**
 * A number on a noun or as the predicate (numbers.md#counts, #ordinals): a `lexReading:number` detail as a `/ɡ/` leaf.
 * A rank that hosts a party (generations.md: `g#2e1 blazozon`, *Azozon's grandchild*) has its `bl-` word right after
 * it, written by `landmark`, the two bracketed.
 */
export function numberDetailLeaf(detail: MeaningDetail, landmark?: (term: MeaningTerm) => string): string {
  const degrees = detail.hosted ? [] : numberDegrees(detail);
  if (degrees.length) return withDegrees(detail, degrees, (bare) => numberDetailLeaf(bare, landmark));
  if (detail.content || detail.details?.length || detail.frames?.length) throw noRule("a number with a detail or frame");
  // The count blank on a noun (digitless-exponents.md#how-many: `dogozelx grar`), which the reader marks by a hosted
  // blank; with none, an unnamed amount (digitless-exponents.md#a-number-with-no-digits: `g-some-amount`).
  if (detail.values["ending"] === ENDING.resume) {
    if (detail.hosted && detail.hosted.kind !== "blank") throw noRule("a number on -r with a hosted word");
    if (detail.values["gloss"]) throw noRule("a number with a reading of its own");
    return plural(numberValuesLeaf(detail.values, "g", detail.hosted?.kind === "blank"), detail.values);
  }
  if (detail.hosted && !landmark) throw noRule("a number with a hosted word");
  if (detail.values["gloss"]) throw noRule("a number with a reading of its own");
  const leaf = plural(numberValuesLeaf(detail.values, "g"), detail.values);
  return detail.hosted && landmark ? `[${leaf} | ${landmark(detail.hosted)}]` : leaf;
}

/**
 * A signed count on a time noun that dates a channel (dated-channel.md#counting-from-now: `blugorum grugel`, *three
 * hours ago*): the noun's `slot:hosted` amount, a `/ɡ/` number whose sign counts back or ahead from now.
 */
export function measureLeaf(detail: MeaningDetail): string {
  const degrees = numberDegrees(detail);
  if (degrees.length) return withDegrees(detail, degrees, measureLeaf);
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("a measure with a detail, frame or hosted word");
  if (detail.values["gloss"]) throw noRule("a measure with a reading of its own");
  return plural(numberValuesLeaf(detail.values, "g"), detail.values);
}

/** One plain mantissa group and nothing else: a whole number with no exponent, point or percent. */
function plainDigits(stem: NumberStem): string | undefined {
  const [group, ...more] = stem.groups;
  if (stem.digitlessExp || more.length || !group?.mantissa || group.exponentDigits || group.decimal || group.percent) return undefined;
  return group.mantissa;
}

/** A number detail's stem, or undefined when its body is none the view gives whole. */
function detailStem(detail: MeaningDetail): NumberStem | undefined {
  try {
    return numberStem(detail.values["number"], detail.values["marker"]);
  } catch (error) {
    // A body that is no number the view gives is no plain count or fraction; any other error is a bug.
    if (!(error instanceof Unrealized)) throw error;
    return undefined;
  }
}

/** A plain count's stem on **-l** (`g+N`, by `ra` or `+`), which makes a minus number right after it a fraction. */
const isPlainCountStem = (stem: NumberStem | undefined, values: Record<string, string>): boolean =>
  values["ending"] === ENDING.concrete && !values["gloss"] && !values["built"] && (stem?.marker === "+" || stem?.marker === "ra") && plainDigits(stem) !== undefined;

/** A plain `/ɡ/` count on **-l** (`g+N`), which makes a minus number right after it a fraction. */
export function isPlainCount(detail: MeaningDetail): boolean {
  return detail.key === "lexReading:number" && isPlainCountStem(detailStem(detail), detail.values);
}

/**
 * A range's far end that is a plain count (ranges.md#ranges: `gragel oel grazal`), which makes a minus number right
 * after it a fraction, as a count does (measures-and-percent.md#fractions).
 */
export function isPlainCountEnd(term: MeaningTerm): boolean {
  if (term.kind !== "number" || term.details?.length || term.frames?.length) return false;
  return isPlainCountStem(term.stem, term.values ?? {});
}

/**
 * A minus number N (N ≥ 2) right after a plain noun or a count, which names one part in N
 * (measures-and-percent.md#fractions: `zedudal grugel`, *a third of the tea*), or undefined when the detail is not one.
 */
export function fractionLeaf(detail: MeaningDetail): string | undefined {
  if (detail.key !== "lexReading:number" || detail.values["gloss"] || detail.values["built"]) return undefined;
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) return undefined;
  const stem = detailStem(detail);
  const digits = stem?.marker === "-" ? plainDigits(stem) : undefined;
  const n = Number(digits);
  if (digits === undefined || n < 2) return undefined;
  // The fraction's gloss names no ending; only the exact one reads back the same.
  if (detail.values["ending"] !== ENDING.concrete) throw noRule(`a fraction on -${detail.values["ending"] ?? "?"}`);
  return fractionLabel(n);
}

/** The role letter of each scale a digitless shared number ranks on (comparative-arity.md#amount-scale, #frequency-scale, #time-scale). */
const SCALE_LETTER: Record<string, string> = { amount: "g", frequency: "h", time: "b" };

/**
 * The other scales a digitless `/ɡ/` number names by its own kind (comparative-arity.md#amount-scale: `grol` by placing,
 * `grul` by a negative amount, `grel` by code), each by the marker that names it; the word is written as that number.
 */
const KIND_SCALE: Record<string, string> = { rank: "#", "rank-from-end": "#-", "negative-amount": "-", code: "_" };

/**
 * A shared word that is a number: a digitless scale word by its scale (`scaleLabel`: `g-amount`, `h-how-often`,
 * `b-later`, `.about` on **-m**), else a plain number on `/ɡ/`.
 */
export function sharedNumberLeaf(detail: MeaningDetail): string {
  const scale = detail.values["scale"];
  if (scale === undefined) return numberDetailLeaf(detail);
  const kind = KIND_SCALE[scale];
  if (kind !== undefined) {
    if (detail.values["marker"] !== kind) throw noRule(`a ${scale} scale with marker ${detail.values["marker"] ?? "?"}`);
    if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("a scale word with a detail, frame or hosted word");
    return numberDetailLeaf(detail);
  }
  const letter = SCALE_LETTER[scale];
  const ending = detail.values["ending"];
  const label = letter === undefined || ending === undefined ? undefined : scaleLabel(letter, ending === ENDING.abstract);
  if (label === undefined) throw noRule(`a ${scale} scale on -${ending ?? "?"}`);
  // The scale pages give the scale reading to the count marker only (`gral`, `hral`, `bral`); the label drops any other.
  if (detail.values["marker"] !== "+") throw noRule(`a scale word with marker ${detail.values["marker"] ?? "?"}`);
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("a scale word with a detail, frame or hosted word");
  return label;
}

/**
 * A factor on a shared scale word (comparative-arity.md#factor: `zoel gelazem hradol`, *twice as big as*): an `amount`
 * detail of the scale word, written as an `/h/` number right after it. A digitless one on **-r** is *some amount*.
 */
export function hNumberLeaf(detail: MeaningDetail): string {
  return hNumber(detail, false);
}

/**
 * An `/h/` number in a fill-ask question, where a digitless one on **-r** is the blank *how many times?*
 * (digitless-exponents.md#how-big: `yel hrar zodozel veruvol`).
 */
export function askedHNumberLeaf(detail: MeaningDetail): string {
  return hNumber(detail, true);
}

/** An `/h/` number, a digitless one on **-r** the blank when `asked` ({@link hNumberLeaf}). */
function hNumber(detail: MeaningDetail, asked: boolean): string {
  const degrees = numberDegrees(detail);
  if (degrees.length) return withDegrees(detail, degrees, (bare) => hNumber(bare, asked));
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("an /h/ number with a detail, frame or hosted word");
  if (detail.values["gloss"]) throw noRule("an /h/ number with a reading of its own");
  // The inverse marker divides (comparative-arity.md#factor: `hrudol`, *half as*); `numberLabel` writes it so on `/h/`.
  return plural(numberValuesLeaf(detail.values, "h", asked), detail.values);
}

/** The label a resume of a number term glosses with after `←` (number-markers.md#number-endings). */
export function resumedNumberLabel(term: Extract<MeaningTerm, { kind: "number" }>): string {
  if (term.values?.["gloss"]) throw noRule("a resume of a number with a reading of its own");
  if (term.values?.["ending"] !== ENDING.concrete) throw noRule(`a resume of a number on -${term.values?.["ending"] ?? "?"}`);
  return numberLabel(writtenStem(term.stem), undefined);
}
