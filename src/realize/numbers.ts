/**
 * Number words for the realizer (docs/meta/realizer.md, *Number glosses*): a number's morph-gloss leaf, written from the
 * stem the meaning view keeps and the ending its `values` record, never from the glosser's own label code. A count, a
 * rank or a signed amount with one run of digits names its value (`three`, `2nd`); a digit string, an exponent, a
 * percent, several groups or a code field name their digits (`_9`, `25yo`, `#-2e1`); the rays and places name their
 * value (`plus-infinity`, `last-place`); a calendar date names its fields after `_#` (`_#22,7`). The special values with
 * `_` or `#-` throw a `noRule` {@link Unrealized} until their unit.
 */
import type { MeaningDetail, MeaningTerm, NumberStem } from "./meaning.js";
import { Unrealized } from "./gaps.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/**
 * A number leaf with its plural `-x`, a digit string's plural label (digit-strings.md#plural-labels: `bl_90x`, *the
 * nineties*), glossed as `-x` after the label (`bl-_90-x`); the view keeps it as `values.plural`.
 */
const plural = (leaf: string, values: Record<string, string> | undefined): string => (values?.["plural"] ? `${leaf}-x` : leaf);

/** A plain number: its marker (`+` count, `#` rank, `-` negative amount, `#-` rank from the end) and its digits. */
type Plain = { marker: "+" | "#" | "-" | "#-"; digits: string };

/**
 * A number as its parts (number-markers.md#markers, digit-strings.md#digit-strings): its marker symbol, its digitless
 * exponent (`e`, `e-`, `0e`), and its digit groups, each as the gloss writes it (`25yo`, `2e1`, `b12`).
 */
export type Num = { marker: string; exp: string; groups: string[] };

/** The cardinals the glosser spells out (glosses.md#round-trip); a larger count glosses as its digits. */
const CARDINALS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** A number ending's form suffix (glosses.md *Form suffixes*): `.about` on **-m**, `.named` on **-n**. */
export const ENDING_SUFFIX: Record<string, string> = { l: "", m: ".about", n: ".named" };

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

const PLAIN_MARKERS: ReadonlySet<string> = new Set(["+", "#", "-", "#-"]);

/** One digit group as the gloss writes it: its digits or code, its exponent, its percent closer. */
function groupText(group: NumberStem["groups"][number]): string {
  let text = group.code ?? group.mantissa ?? "";
  if (group.exponentDigits) text += `${group.exponentSign === "wu" ? "e-" : "e"}${group.exponentDigits}`;
  else if (!group.mantissa && group.exponentSign) text += group.exponentSign === "wu" ? "e-" : "e";
  if (group.percent) text += group.percent;
  return text;
}

/** A number term's stem as its parts; a calendar date takes the marker `_#` (digit-strings.md#time). */
function numOfStem(stem: NumberStem): Num {
  return { marker: stem.calendarOrdinal ? "_#" : markerSymbol(stem.marker), exp: stem.digitlessExp ?? "", groups: stem.groups.map(groupText) };
}

/**
 * The digitless exponents a body can end on with no digit group after them (digitless-exponents.md, special-values.md):
 * a bare `e` / `e-`, a bare order of magnitude (`e3`, `e-3`), and a mantissa before a bare one (`1e`, `3e-`, `1.1e`).
 */
const DIGITLESS_EXP = /^(?:-e-|e-?\d*|\d*(?:\.\d+)?e-?)$/;

/**
 * A number detail's value (`values.number`, the stem in shorthand: marker, digitless exponent, groups) as its parts. A
 * body whose parts two stems could give (`+-`, `#-` with nothing after) throws.
 */
export function numOfBody(body: string | undefined): Num {
  if (body === undefined) throw new Unrealized("missingValue", "a number detail with no value in the view");
  const match = body.match(/^(#-|_-|\+-|_#|[+#_-])(.*)$/);
  if (!match) throw noRule(`a number ${body}`);
  const [, marker, rest] = match as unknown as [string, string, string];
  // A calendar date's fields (digit-strings.md#time): day, month, optional year.
  if (marker === "_#") return { marker, exp: "", groups: rest ? rest.split(",") : [] };
  if (!rest && marker === "+-") throw noRule(`a digitless number ${body}`);
  if (DIGITLESS_EXP.test(rest)) return { marker, exp: rest, groups: [] };
  return { marker, exp: "", groups: rest ? rest.split(",") : [] };
}

/** The number as a plain one, when it is one run of digits after a plain marker. */
function plainOf(num: Num): Plain | undefined {
  const [group, ...more] = num.groups;
  if (num.exp || more.length || !group || !/^\d+$/.test(group) || !PLAIN_MARKERS.has(num.marker)) return undefined;
  if (group.length > 1 && group.startsWith("0")) throw noRule("a number with leading zeros");
  return { marker: num.marker as Plain["marker"], digits: group };
}

/** A number detail's value as a plain number, or a `noRule` throw. */
function fromBody(body: string | undefined): Plain {
  const num = numOfBody(body);
  const plain = plainOf(num);
  if (!plain) throw noRule(`a number ${body} that is not one run of digits`);
  return plain;
}

/** Digit ordinals (`1st`, `2nd`, `11th`), as the glosser writes a rank (glosses.md *Ordinals use digits*). */
function ordinal(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  const suffix = mod100 >= 11 && mod100 <= 13 ? "th" : mod10 === 1 ? "st" : mod10 === 2 ? "nd" : mod10 === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

/** The sense label of a plain number: `three`, `twenty` as `20`, `2nd`, `2nd-from-end`, `minus-three`. */
function plainLabel(number: Plain): string {
  const n = Number(number.digits);
  const cardinal = CARDINALS[n] ?? number.digits;
  if (number.marker === "#") return ordinal(n);
  if (number.marker === "#-") return `${ordinal(n)}-from-end`;
  return number.marker === "-" ? `minus-${cardinal}` : cardinal;
}

/** A digitless value by its marker and exponent (special-values.md, open-ranges.md): the rays and the places. */
const DIGITLESS_VALUE: Record<string, string> = {
  "+e": "plus-infinity",
  "-e": "minus-infinity",
  "#e": "last-place",
  "#e-": "start-place",
};

/**
 * A digitless number on **-r** (digitless-exponents.md#a-number-with-no-digits, #how-many), by its marker: in a question the blank,
 * *how many?*, else an unnamed value, *some amount*; the glosser writes no ending suffix.
 */
const ON_R: Record<string, { ask: string; some: string }> = {
  "+": { ask: "how-many", some: "some-amount" },
  "-": { ask: "how-far-below-zero", some: "some-negative-amount" },
  "#": { ask: "which-place", some: "some-place" },
  "#-": { ask: "which-place-from-end", some: "some-place-from-end" },
  _: { ask: "what-code", some: "some-code" },
};

/** A digitless number on **-r** under `pos`: the blank when `blank`, else *some amount* ({@link ON_R}). */
function onR(num: Num, pos: string, blank: boolean): string {
  if (num.groups.length || num.exp) throw noRule("a number with digits on -r");
  const labels = ON_R[num.marker];
  if (!labels) throw noRule(`a digitless number ${num.marker} on -r`);
  return `${pos}-${blank ? labels.ask : labels.some}`;
}

/**
 * A number blank in a role (digitless-exponents.md#how-many: `drar`, *how many?*; `bror`, *which place?*): the
 * blank of its marker under `pos`, from the number the meaning view keeps.
 */
export function numberBlankLeaf(number: string | undefined, pos: string): string {
  return onR(numOfBody(number), pos, true);
}

/**
 * A digitless number on **-r** under `pos` that the meaning view keeps as a plain number: the blank when `asked` (in a
 * fill-ask question every digitless **-r** number is a blank, digitless-exponents.md#how-many), else *some amount*.
 */
export function numberOnRLeaf(number: string | undefined, pos: string, asked: boolean): string {
  return onR(numOfBody(number), pos, asked);
}

/** A number as the action (special-values.md: `vrawal`, *goes to infinity*): its label under `v` on its ending. */
export function numberVerbLeaf(number: string | undefined, ending: string | undefined): string {
  return leafOf(numOfBody(number), "v", ending, true);
}

/** A number as a reaction (number-roles.md, special-values.md: `yrobal`, *First!*): its label under `y` on its ending. */
export function reactionNumberLeaf(number: string | undefined, ending: string | undefined): string {
  return leafOf(numOfBody(number), "y", ending, true);
}

/** A digitless rank as a sentence linker (special-values.md#special-number-as-discourse), by its shorthand body. */
const LINKER_RANK: Record<string, string> = { "#e": "finally", "#e-": "starting-with", "#-": "starting-with" };

/**
 * A number word as a sentence linker (special-values.md#special-number-as-discourse): `xrowal` *finally*, `xrowul`
 * *starting with*, else the number's own label under `x` on its ending (`x#3e2`).
 */
export function linkerNumberLeaf(number: string | undefined, ending: string | undefined): string {
  const num = numOfBody(number);
  const rank = num.groups.length ? undefined : LINKER_RANK[`${num.marker}${num.exp}`];
  if (!rank) return leafOf(num, "x", ending);
  const suffix = ENDING_SUFFIX[ending ?? ""];
  if (suffix === undefined) throw noRule(`a number linker on -${ending ?? "?"}`);
  return `x-${rank}${suffix}`;
}

/** A digitless signed number on `/b/`, an unmeasured offset from now (evidentiality.md#forecast), by its sign. */
const OFFSET: Record<string, string> = { "+": "later", "-": "earlier" };

/** A digitless number with no exponent (numbers.md#counts: `gral`, *more than one*), by its marker. */
const DIGITLESS: Record<string, string> = {
  "+": "more-than-one",
  "-": "negative-unspecified",
  "#": "some-rank",
  // `re`, some code or label (digitless-exponents.md#a-number-with-no-digits); `ruo`, some rank from the end (stacked-markers.md).
  _: "some-label",
  "#-": "some-rank-from-end",
  // A date with no fields keeps its marker (digit-strings.md#time); so do a bare `rue` and `rua`, which no page reads.
  "_#": "_#",
  "_-": "_-",
  "+-": "+-",
};

/**
 * The sense label of a number (glosses.md#round-trip): a plain number by its value; a digitless one by what it names; a
 * digit string as `_` and its digits (`_9`, `_15,30`, `_nl`); any other as its marker and digits (`25yo`, `5.2`,
 * `minus-2e3`, `#-2e1`).
 */
function label(num: Num, pos?: string): string {
  const plain = plainOf(num);
  // `/h/` inverse is a partition (comparative-arity.md#factor: `hrudol`, *half as*), not a negative.
  if (plain) return pos === "h" && plain.marker === "-" ? plainLabel(plain).replace(/^minus-/, "divided-by-") : plainLabel(plain);
  if (!num.groups.length) {
    if (num.exp) {
      const value = DIGITLESS_VALUE[`${num.marker}${num.exp}`];
      if (value) return value;
      // A hyperbole whose mantissa is not `0` or `1` reads as a prefix's comic body (special-values.md#hyperbole:
      // `+3e` → `three-gazillion`); `+1e` keeps `+-1e`.
      const comic = num.exp.match(/^(\d*(?:\.\d+)?)e(-?)$/);
      const count = comic?.[1];
      const joke = count && count !== "0" && count !== "1" ? comicLabel(num.marker, count, !!comic[2]) : undefined;
      return joke ?? `${num.marker}-${num.exp}`;
    }
    // A digitless signed amount on `/b/` is an unmeasured offset from now (evidentiality.md#forecast).
    const value = pos === "b" ? OFFSET[num.marker] ?? DIGITLESS[num.marker] : DIGITLESS[num.marker];
    if (!value) throw noRule(`a digitless number ${num.marker}`);
    return value;
  }
  const body = num.groups.join(",");
  if (num.marker === "_-") return `negative-label-${body}`;
  if (num.marker === "+-") return `plus-minus-${body}`;
  if (num.marker === "_") return `_${body}`;
  if (num.marker === "_#") return `_#${body}`;
  if (num.marker === "+" && !num.exp) return body;
  if (num.marker === "-" && !num.exp) return `${pos === "h" ? "divided-by" : "minus"}-${body}`;
  return [num.marker, num.exp, body].filter(Boolean).join("-");
}

/** A numeric prefix's digitless kind by its shorthand body (numeric-derivation.md), as the glosser labels it. */
const NUMERIC_KIND: Record<string, string> = {
  "+e": "infinity",
  "+e-": "grain",
  "+-": "grain",
  "-e": "void",
  "-e-": "quasi",
  "--e-": "quasi",
  "--": "quasi",
  "#e-": "origin",
  "#-": "origin",
  "#e": "telos",
  "+": "poly",
  "-": "de",
};

/** A numeric prefix's zero × exponent body (numeric-derivation.md#zero-exponent-derivation) and its wiped rank, by its shorthand body. */
const ZERO_EXPONENT_KIND: Record<string, string> = {
  "+0e": "total-null",
  "+0e-": "null-grain",
  "-0e": "absolute-residue",
  "-0e-": "micro-residue",
  "#0e": "disqualified",
};

/**
 * Digits as a prefix label counts them: a cardinal up to twelve, else the digits as written (`3` → `three`, `20` →
 * `20`, `05` → `05`, `1.10` → `1.10`).
 */
const countWord = (digits: string): string => (/^(?:0|[1-9]\d*)$/.test(digits) ? CARDINALS[Number(digits)] ?? digits : digits);

/**
 * A comic body (numeric-derivation.md#hyperbole-sense) by its marker, mantissa and tail: a gazillion or a gazillionth for
 * an amount, the umpteenth (`-first` toward the start) for a rank; a mantissa other than `1` counts them.
 */
function comicLabel(marker: string, mantissa: string, tiny: boolean): string | undefined {
  const count = mantissa === "1" ? "" : `${countWord(mantissa)}-`;
  if (marker === "#") return `${count}umpteenth${tiny ? "-first" : ""}`;
  if (marker !== "+" && marker !== "-") return undefined;
  return `${marker === "-" ? "minus-" : ""}${count}gazillion${tiny ? "th" : ""}`;
}

/**
 * A numeric prefix body with a digit or an exponent by its kind (numeric-derivation.md): quasi-N (`-e-2` →
 * `quasi-two`), a wipe or residue (`+0e` → `total-null`), a comic body (`+1e` → `gazillion`), a bare order of
 * magnitude (`+e3` → `magnitude-three`), a digit with an exponent (`+5e-1` → `five-e-minus-one`), a percent
 * (`+3yo` → `three-percent`).
 */
function bodyKindLabel(body: string): string | undefined {
  const zero = ZERO_EXPONENT_KIND[body];
  if (zero) return zero;
  const match = body.match(/^(#-|_-|\+-|_#|[+#_-])(.*)$/);
  if (!match) return undefined;
  const [, marker, rest] = match as unknown as [string, string, string];
  const signed = marker === "+" || marker === "-";
  const sign = marker === "-" ? "minus-" : "";
  const quasi = marker === "-" ? rest.match(/^e-(\d+)$/) : null;
  if (quasi) return `quasi-${countWord(quasi[1]!)}`;
  const band = rest.match(/^e(-?)(\d+)$/);
  if (band) return signed ? `${sign}magnitude-${band[1] ? "minus-" : ""}${countWord(band[2]!)}` : undefined;
  const comic = rest.match(/^(\d+)e(-?)$/);
  if (comic) return comicLabel(marker, comic[1]!, !!comic[2]);
  if (!signed) return undefined;
  const power = rest.match(/^(\d+)e(-?)(\d+)$/);
  if (power) return `${sign}${countWord(power[1]!)}-e-${power[2] ? "minus-" : ""}${countWord(power[3]!)}`;
  const percent = rest.match(/^(\d+)yo$/);
  return percent ? `${sign}${countWord(percent[1]!)}-percent` : undefined;
}

/**
 * A numeric prefix's number (numeric-derivation.md), from its shorthand body: a digitless limit body by its kind
 * (`quasi`), a body with a digit or an exponent by its kind ({@link bodyKindLabel}), else the free number's label on
 * no role letter (`two`, `1st`, `_1`, `1st-from-end`, `3,000`).
 */
export function numericLabel(body: string | undefined): string {
  if (body === undefined) throw new Unrealized("missingValue", "a numeric prefix with no number in the view");
  return NUMERIC_KIND[body] ?? bodyKindLabel(body) ?? label(numOfBody(body));
}

/**
 * The leaf of a plain number under `pos`, on its ending. The preferred writing takes no surface suffix
 * (number-markers.md#writing-style-numeric-vs-spelled), so the gloss names the preferred one and `spell` writes it.
 */
function leafOf(num: Num, pos: string, ending: string | undefined, signed = false): string {
  if (ending === undefined) throw new Unrealized("missingValue", "a number with no ending in the view");
  const suffix = ENDING_SUFFIX[ending];
  if (suffix === undefined) throw noRule(`a number on -${ending}`);
  // A negative number on a noun is a fraction (measures-and-percent.md#fractions), a value of its own.
  if (num.marker === "-" && pos === "g" && !signed && plainOf(num)) throw noRule("a negative number on a noun");
  return `${pos}-${label(num, pos)}${suffix}`;
}


/** A number term in a role (number-markers.md#parts-of-speech-on-numbers): its leaf under the role letter. */
export function numberTermLeaf(term: Extract<MeaningTerm, { kind: "number" }>, pos: "z" | "d" | "b"): string {
  if (term.values?.["gloss"]) throw noRule("a number with a reading of its own");
  // `blral` *some time after now*, `blrul` *some time before now* (evidentiality.md#forecast).
  const stem = term.stem;
  const offset = pos === "b" && term.values?.["ending"] !== "r" && !stem.groups.length && stem.digitlessExp === undefined && !stem.calendarOrdinal ? OFFSET[markerSymbol(stem.marker)] : undefined;
  if (offset) {
    const ending = term.values?.["ending"];
    if (ending !== "l" && ending !== "m") throw noRule(`an offset on -${ending}`);
    return `b-${offset}${ENDING_SUFFIX[ending]}`;
  }
  // A digitless number on -r in a role is *some amount*; in a question the reader makes it a `blank` term instead.
  if (term.values?.["ending"] === "r") return onR(numOfStem(term.stem), pos, false);
  return plural(leafOf(numOfStem(term.stem), pos, term.values?.["ending"]), term.values);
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
  return `[${[...degrees.map((d) => `w-${numberDetailLeaf(d).slice(2)}`), leaf({ ...detail, details: [] })].join(" | ")}]`;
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
  if (detail.values["ending"] === "r") {
    if (detail.hosted && detail.hosted.kind !== "blank") throw noRule("a number on -r with a hosted word");
    if (detail.values["gloss"]) throw noRule("a number with a reading of its own");
    return onR(numOfBody(detail.values["number"]), "g", detail.hosted?.kind === "blank");
  }
  if (detail.hosted && !landmark) throw noRule("a number with a hosted word");
  if (detail.values["gloss"]) throw noRule("a number with a reading of its own");
  const leaf = plural(leafOf(numOfBody(detail.values["number"]), "g", detail.values["ending"]), detail.values);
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
  return plural(leafOf(numOfBody(detail.values["number"]), "g", detail.values["ending"], true), detail.values);
}

/** The parts a fraction names one of, by their English (measures-and-percent.md#fractions); others are `one-Nth`. */
const FRACTION_NAMES: Record<number, string> = { 2: "half", 3: "third", 4: "quarter" };

/** A plain `/ɡ/` count on **-l** (`g+N`), which makes a minus number right after it a fraction. */
export function isPlainCount(detail: MeaningDetail): boolean {
  if (detail.key !== "lexReading:number" || detail.values["ending"] !== "l" || detail.values["gloss"] || detail.values["built"]) return false;
  try {
    return fromBody(detail.values["number"]).marker === "+";
  } catch (error) {
    // A number that is not one run of digits after a plain marker is not a plain count; any other error is a bug.
    if (!(error instanceof Unrealized)) throw error;
    return false;
  }
}

/**
 * A minus number N (N ≥ 2) right after a plain noun or a count, which names one part in N
 * (measures-and-percent.md#fractions: `zedudal grugel`, *a third of the tea*), or undefined when the detail is not one.
 */
export function fractionLeaf(detail: MeaningDetail): string | undefined {
  if (detail.key !== "lexReading:number" || detail.values["gloss"] || detail.values["built"]) return undefined;
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) return undefined;
  let number: Plain;
  try {
    number = fromBody(detail.values["number"]);
  } catch (error) {
    // A number that is not one run of digits after a plain marker is no fraction; any other error is a bug.
    if (!(error instanceof Unrealized)) throw error;
    return undefined;
  }
  const n = Number(number.digits);
  if (number.marker !== "-" || n < 2) return undefined;
  // The fraction's gloss names no ending; only the exact one reads back the same.
  if (detail.values["ending"] !== "l") throw noRule(`a fraction on -${detail.values["ending"] ?? "?"}`);
  return `g-${FRACTION_NAMES[n] ?? `one-${ordinal(n)}`}-of`;
}

/**
 * A digitless number shared after a rank join (comparative-arity.md#amount-scale, #frequency-scale, #time-scale): the
 * scale it ranks on, which the reader records in `values.scale`, is its letter and its label (`g-amount`,
 * `h-how-often`, `b-later`), on its ending.
 */
const SCALE: Record<string, [string, string]> = { amount: ["g", "amount"], frequency: ["h", "how-often"], time: ["b", "later"] };

/**
 * The other scales a digitless `/ɡ/` number names by its own kind (comparative-arity.md#amount-scale: `grol` by placing,
 * `grul` by a negative amount, `grel` by code), each by the marker that names it; the word is written as that number.
 */
const KIND_SCALE: Record<string, string> = { rank: "#", "rank-from-end": "#-", "negative-amount": "-", code: "_" };

/** A shared word that is a number: a digitless scale word by its scale, else a plain number on `/ɡ/`. */
export function sharedNumberLeaf(detail: MeaningDetail): string {
  const scale = detail.values["scale"];
  if (scale === undefined) return numberDetailLeaf(detail);
  const kind = KIND_SCALE[scale];
  if (kind !== undefined) {
    if (detail.values["marker"] !== kind) throw noRule(`a ${scale} scale with marker ${detail.values["marker"] ?? "?"}`);
    if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("a scale word with a detail, frame or hosted word");
    return numberDetailLeaf(detail);
  }
  const entry = SCALE[scale];
  const suffix = ENDING_SUFFIX[detail.values["ending"] ?? ""];
  if (!entry || suffix === undefined) throw noRule(`a ${scale} scale on -${detail.values["ending"] ?? "?"}`);
  // The scale pages give the scale reading to the count marker only (`gral`, `hral`, `bral`); the label drops any other.
  if (detail.values["marker"] !== "+") throw noRule(`a scale word with marker ${detail.values["marker"] ?? "?"}`);
  if (detail.content || detail.hosted || detail.details?.length || detail.frames?.length) throw noRule("a scale word with a detail, frame or hosted word");
  const [pos, name] = entry;
  return `${pos}-${name}${suffix}`;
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
  if (detail.values["ending"] === "r") return plural(numberOnRLeaf(detail.values["number"], "h", asked), detail.values);
  // The inverse marker divides (comparative-arity.md#factor: `hrudol`, *half as*); `label` writes it so on `/h/`.
  return plural(leafOf(numOfBody(detail.values["number"]), "h", detail.values["ending"]), detail.values);
}

/** The label a resume of a number term glosses with after `←` (number-markers.md#number-endings). */
export function resumedNumberLabel(term: Extract<MeaningTerm, { kind: "number" }>): string {
  if (term.values?.["gloss"]) throw noRule("a resume of a number with a reading of its own");
  if (term.values?.["ending"] !== "l") throw noRule(`a resume of a number on -${term.values?.["ending"] ?? "?"}`);
  return label(numOfStem(term.stem));
}
