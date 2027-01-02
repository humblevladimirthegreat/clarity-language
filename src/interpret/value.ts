/**
 * Values (the matcher in the interpreter plan, unit M2): a number's and a measure's value from its `NumberStem`, for
 * comparison, and literal payload equality.
 *
 * The value is read from the stem the parser built, never from the spelling: the written form (`g+3`) and the spoken one
 * (`gragel`) have one stem, so they have one value. What a marker makes of its digits (number-markers.md#marker-vowel-referential-identity):
 * - `+` / `-` (`ra` / `ru`): a signed **scalar**; each digit group is its mantissa times ten to its exponent
 *   (digitless-exponents.md#exponents), and a multi-group scalar is the sum of its groups (digitless-exponents.md#group-separator).
 *   A `yo` / `yu` closer makes it a percent or percentage points (measures-and-percent.md#percent-and-percentage-points).
 * - `#` (`ro`): a **rank** from the start; more groups are ranks within ranks (`g#2,3`, digitless-exponents.md#group-separator).
 * - `#-` (`ruo`): a rank from the end (stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo).
 * - `#` with a generation on a noun letter or `/ɡ/` (`growubal`): a **kin** number, whose digit is a closeness and not a
 *   count (generations.md#kin-generations). Only the word tells it from a rank (`x#2e1`), so `wordValue` gives it.
 * - `_` (`re`): a **code**, read digit by digit; unsigned.
 * - `_#` (`roe`): a **date**, its day, month and year (digit-strings.md#time), never the code or clock time of the same
 *   digits. "Zero-padding is optional", so `h_#09,07` is `h_#9,7`.
 * A digitless word, a digitless exponent, a negative label (`_-`) or an error bound (`+-`, stacked-markers.md#stacked-markers)
 * has no value here: such words compare by their stem only. Nor has a `-` / `ru` residue at a stated precision (`g-0e-3`,
 * `g-0e2`: mantissa `0` with exponent digits): it is not zero but too small for the 10^K place to show
 * (special-values.md#zero-exponent), so it has no point value. `+0eK` is the scalar `0`, zero to the 10^K place.
 */
import { numberMarkerIdentity } from "../parse/resolve.js";
import { hookColumnOfText } from "../forms/hook-members.js";
import { type KinNumber } from "../forms/number-body.js";
import { kinNumber } from "../parse/kin-number.js";
import { isUnitWord } from "../parse/stock-units.js";
import type { LexWord, NumberGroup, NumberStem } from "../parse/types.js";
import type { Claim, Detail, Frame, Reading, Term } from "./types.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { type MemberJob, memberText } from "../forms/set-jobs.js";
import { HOSTED_KINDS } from "../grammar/hosted-kinds.js";
import { CLOSED } from "../closed-roots.js";

export type NumberValue =
  | { kind: "scalar"; value: number; percent?: "percent" | "points" }
  | { kind: "rank"; ranks: number[]; fromEnd?: true }
  | ({ kind: "kin" } & KinNumber)
  | { kind: "code" | "date"; fields: string[] };

/** A unit noun with its amount (measures-and-percent.md#measure-phrases): the unit's root and the amount's value. */
export type MeasureValue = { unit: string; amount: NumberValue; approx?: true };

const MARKERS: Record<string, "scalar+" | "scalar-" | "rank" | "rankFromEnd" | "code"> = {
  "+": "scalar+",
  ra: "scalar+",
  "-": "scalar-",
  ru: "scalar-",
  "#": "rank",
  ro: "rank",
  "#-": "rankFromEnd",
  ruo: "rankFromEnd",
  _: "code",
  re: "code",
  roe: "code",
};

function groupAmount(group: NumberGroup): number | undefined {
  if (group.code !== undefined) return undefined;
  const hasMantissa = group.mantissa !== undefined && group.mantissa !== "";
  const hasExponent = group.exponentDigits !== undefined && group.exponentDigits !== "";
  if (!hasMantissa && !hasExponent) return undefined;
  const mantissa = hasMantissa ? Number(group.mantissa) : 1;
  if (!Number.isFinite(mantissa)) return undefined;
  const exponent = hasExponent ? Number(group.exponentDigits) * (group.exponentSign === "wu" ? -1 : 1) : 0;
  return mantissa * 10 ** exponent;
}

/** `-0eK`: one group, mantissa zero, exponent digits; a residue at the 10^K place, not zero. */
function isResidueAtPrecision(groups: readonly NumberGroup[]): boolean {
  if (groups.length !== 1) return false;
  const [group] = groups;
  const hasExponent = group!.exponentDigits !== undefined && group!.exponentDigits !== "";
  return hasExponent && group!.mantissa !== undefined && group!.mantissa !== "" && Number(group!.mantissa) === 0;
}

/** The value of a number stem; undefined when the stem has none (digitless, or a marker not listed above). */
export function numberValue(stem: NumberStem): NumberValue | undefined {
  if (stem.digitlessExp !== undefined || stem.groups.length === 0) return undefined;
  const kind = MARKERS[stem.marker];
  if (!kind) return undefined;
  if (stem.calendarOrdinal || kind === "code") {
    const fields = stem.groups.map((g) => g.code ?? `${g.exponentDigits ?? ""}${g.mantissa ?? ""}`);
    return stem.calendarOrdinal ? { kind: "date", fields: fields.map((f) => f.replace(/^0+(?=.)/, "")) } : { kind: "code", fields };
  }
  if (kind === "scalar-" && isResidueAtPrecision(stem.groups)) return undefined;
  const amounts = stem.groups.map(groupAmount);
  if (amounts.some((a) => a === undefined)) return undefined;
  if (kind === "rank" || kind === "rankFromEnd") {
    return { kind: "rank", ranks: amounts as number[], ...(kind === "rankFromEnd" ? { fromEnd: true as const } : {}) };
  }
  const percents = new Set(stem.groups.map((g) => g.percent).filter((p) => p !== undefined));
  if (percents.size > 1) return undefined;
  const closer = [...percents][0];
  // A count's group with no exponent that is not the last counts in thousands, as an English comma does
  // (`g+5,860` = 5860); a group with an exponent adds as written (`g+5e3,860`; digitless-exponents.md#group-separator).
  const last = stem.groups.length - 1;
  const sum = (amounts as number[]).reduce((total, amount, i) => {
    const thousands = stem.groups[i]!.exponentDigits ? 0 : last - i;
    return total + amount * 1000 ** thousands;
  }, 0);
  return {
    kind: "scalar",
    value: kind === "scalar-" ? -sum : sum,
    ...(closer ? { percent: closer === "yo" ? ("percent" as const) : ("points" as const) } : {}),
  };
}

/** The stem of a number word, or undefined. */
export function wordStem(word: LexWord): NumberStem | undefined {
  return word.family.kind === "number" ? word.family.stem : undefined;
}

/** The value of a number word; undefined when it is not a number or has no value. */
export function wordValue(word: LexWord): NumberValue | undefined {
  const kin = kinNumber(word);
  if (kin) return { kind: "kin", ...kin };
  const stem = wordStem(word);
  return stem ? numberValue(stem) : undefined;
}

/** Do two values name the same number? */
export function sameValue(a: NumberValue, b: NumberValue): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "scalar" && b.kind === "scalar") return a.value === b.value && a.percent === b.percent;
  if (a.kind === "rank" && b.kind === "rank") return a.fromEnd === b.fromEnd && a.ranks.length === b.ranks.length && a.ranks.every((r, i) => r === b.ranks[i]);
  if (a.kind === "kin" && b.kind === "kin") return a.generation === b.generation && a.closeness === b.closeness;
  if ("fields" in a && "fields" in b) return a.fields.length === b.fields.length && a.fields.every((f, i) => f === b.fields[i]);
  return false;
}

/**
 * Order two values: negative when `a` is less, zero when equal, positive when greater. Only scalars of one kind
 * (plain, percent, or points) and ranks counted from the same end order; anything else is undefined (a code is a label,
 * not an amount).
 */
export function compareValues(a: NumberValue, b: NumberValue): number | undefined {
  if (a.kind === "scalar" && b.kind === "scalar") return a.percent === b.percent ? Math.sign(a.value - b.value) : undefined;
  if (a.kind === "rank" && b.kind === "rank") {
    if (a.fromEnd !== b.fromEnd) return undefined;
    for (let i = 0; i < Math.min(a.ranks.length, b.ranks.length); i++) {
      if (a.ranks[i] !== b.ranks[i]) return Math.sign(a.ranks[i]! - b.ranks[i]!);
    }
    return a.ranks.length === b.ranks.length ? 0 : undefined;
  }
  return undefined;
}

/** Fuzzy `-m` on a number word: *about* that amount (measures-and-percent.md#measure-phrases). */
export function approx(word: LexWord): boolean {
  return word.ending === ENDING.abstract;
}

/**
 * The number word a detail is, when the detail is one number word (a count or amount on a noun), or a date with no word
 * of its own that stands for a stance's label (`Detail.label`).
 */
export function detailNumber(detail: Detail): LexWord | undefined {
  if (detail.label) return detail.label;
  return detail.words.length === 1 && wordStem(detail.words[0]!) ? detail.words[0] : undefined;
}

/** A tiny amount over or under the word it grades, by the ending: `-l` measures the margin, `-m` reports the effort. */
export type Margin = { name: "almost" | "barely"; ending: "concrete" | "abstract" };

/**
 * The margin a detail states (special-values.md#special-number-as-verb-and-adverb): `hruwul` / `wruwul` *almost*, the
 * digitless negative exponent on `ru`, and `hrawul` / `wrawul` *barely*, on `ra`. Only on `/h/` and `/w/`, where the
 * amount is measured against the claim or the word after it.
 */
export function marginOf(detail: Detail): Margin | undefined {
  const word = detail.words.length === 1 && !detail.hosted && !detail.details?.length ? detail.words[0] : undefined;
  const stem = word && wordStem(word);
  if (!stem || stem.groups.length || stem.digitlessExp !== "e-" || (word.pos !== ROLE.adverb && word.pos !== ROLE.nextDescriber)) return undefined;
  if (word.ending !== ENDING.concrete && word.ending !== ENDING.abstract) return undefined;
  const marker = MARKERS[stem.marker];
  if (marker !== "scalar-" && marker !== "scalar+") return undefined;
  return { name: marker === "scalar-" ? "almost" : "barely", ending: word.ending };
}

/** A term's own number word: a number term, or a predicate number the reader keeps as a word. */
export function termNumber(term: Term): LexWord | undefined {
  if (term.kind === "number") return term.word;
  if (term.kind === "thing" && wordStem(term.head)) return term.head;
  return undefined;
}

/** The value of a term that is a number, or undefined. */
export function termValue(term: Term): NumberValue | undefined {
  const word = termNumber(term);
  return word ? wordValue(word) : undefined;
}

/**
 * The value of a measure phrase: a unit noun carrying one number word as a detail, or a `/ɡ/` unit word on a noun
 * holding its amount as its own detail (`zodozel gozerom g+2`; measures-and-percent.md#measure-phrases).
 * Undefined when it is neither, or has not exactly one number detail of known value.
 */
export function measureValue(term: Term | Detail): MeasureValue | undefined {
  let unit: string;
  let details: Detail[];
  if ("construction" in term) {
    const word = term.words.length === 1 ? term.words[0]! : undefined;
    if (!word || !isUnitWord(word) || word.family.kind !== "content") return undefined;
    unit = word.family.roots.join("");
    details = term.details ?? [];
  } else {
    if (term.kind !== "thing" || wordStem(term.head)) return undefined;
    unit = term.root;
    details = term.details;
  }
  const numbers = details.map(detailNumber).filter((w): w is LexWord => w !== undefined);
  if (numbers.length !== 1) return undefined;
  const amount = wordValue(numbers[0]!);
  if (!amount) return undefined;
  return { unit, amount, ...(approx(numbers[0]!) ? { approx: true as const } : {}) };
}

/** Two number words are the same kind of number: the same marker identity (a count, a rank, ...; numbers.md#markers). */
export function sameNumberKind(a: LexWord, b: LexWord): boolean {
  const sa = wordStem(a);
  const sb = wordStem(b);
  return sa !== undefined && sb !== undefined && numberMarkerIdentity(sa.marker) === numberMarkerIdentity(sb.marker);
}

/** Two number words name the same number: equal values and the same ending (an exact amount is not an *about* one); words without a value compare by stem. */
export function sameNumberWord(a: LexWord, b: LexWord): boolean {
  if (a.ending !== b.ending) return false;
  const va = wordValue(a);
  const vb = wordValue(b);
  if (va && vb) return sameValue(va, vb);
  if (va || vb) return false;
  return JSON.stringify(wordStem(a)) === JSON.stringify(wordStem(b));
}

/**
 * Whether a number asked for is the one said, or that one *about* (open `-m`, measures-and-percent.md#measure-phrases):
 * *three* says *about three*, and never the other way round. A rank or a code has no *about*.
 */
export function numberFits(query: LexWord, target: LexWord): boolean {
  if (sameNumberWord(query, target)) return true;
  if (!approx(query) || target.ending !== ENDING.concrete) return false;
  const [asked, said] = [wordValue(query), wordValue(target)];
  return asked?.kind === "scalar" && !!said && sameValue(asked, said);
}

/**
 * Whether a term is one thing a name applies to and not the named thing: a name on **-ln** (proper-names.md#name-instance--ln),
 * or a span with `^@` (spans-as-words.md#one-of-a-title).
 */
export function isNameInstance(t: Term): boolean {
  if (t.kind === "literal") return t.word.family.kind === "writingSpan" && t.word.family.marks.includes("^@");
  return t.kind === "thing" && t.values?.["ending"] === ENDING.nameInstance;
}

/**
 * Whether a noun is more than one, or a verb one shared act, by its own `-x`. A new one (`dwudel`) has the head of the
 * noun it copies and a number of its own, so its values say it and not the head's word.
 */
export const isPlural = ({ values, head }: Extract<Term, { kind: "thing" }>): boolean => (values ? !!values["plural"] : !!head.plural);

/**
 * Whether a span's literal is a name or a title, by its `@` (`d@<koala>`, somebody or something called that), and not the
 * foreign word used as a noun (`d<koala>`; spans.md#pos, spans.md#loans).
 */
export function isNamedLiteral(t: Extract<Term, { kind: "literal" }>): boolean {
  return t.word.family.kind === "writingSpan" && t.word.family.marks.some((mark) => mark.includes("@"));
}

/** Literal equality: a payload matches only itself, character for character, and a name only a name, a word only a word. */
export function sameLiteral(a: Term, b: Term): boolean {
  return a.kind === "literal" && b.kind === "literal" && a.payload === b.payload && isNamedLiteral(a) === isNamedLiteral(b);
}

// ── Ranges ──────────────────────────────────────────────────────────────────

/** ±∞, a ray's open end (open-ranges.md#rays): a digitless `e` on an amount marker. */
export function infinity(word: LexWord): 1 | -1 | undefined {
  const stem = wordStem(word);
  return stem ? stemInfinity(stem) : undefined;
}

export function stemInfinity(stem: NumberStem): 1 | -1 | undefined {
  if (stem.groups.length || stem.digitlessExp !== "e") return undefined;
  if (stem.marker === "+") return 1;
  if (stem.marker === "-") return -1;
  return undefined;
}

/** A stated range on a counted noun (ranges.md#number-ranges, open-ranges.md#rays): its ends in the order said, and its hook. */
export type Range = { first: End; second: End; hook: string };

export type End = { value?: NumberValue | undefined; infinite?: 1 | -1 | undefined };

/**
 * The range a number detail carries in its nested `range` detail (R1-7, ranges.md#number-ranges): the detail's number
 * word is the end said first, and the range hook hosts the end said second. Undefined for a detail with no range.
 */
export function numberRange(detail: Detail): { ends: [LexWord, LexWord]; range: Range } | undefined {
  const first = detailNumber(detail);
  const span = detail.details?.find((d) => d.kind === "range");
  return first && span && rangeFrom(first, span);
}

/** The range from a number word to the number a range detail's hook hosts. */
function rangeFrom(first: LexWord, span: Detail): { ends: [LexWord, LexWord]; range: Range } | undefined {
  const second = span.hosted?.kind === "number" ? span.hosted.word : undefined;
  if (!second || span.words.length !== 1) return undefined;
  const end = (w: LexWord): End => ({ value: wordValue(w), infinite: infinity(w) });
  return { ends: [first, second], range: { first: end(first), second: end(second), hook: span.words[0]!.raw } };
}

/** The error bound on a count (`wruabal`, stacked-markers.md#stacked-markers), a detail of the count it grades: its number word. */
const errorBound = (d: Detail): LexWord | undefined => {
  const word = d.hosted ? undefined : detailNumber(d);
  return word && numberMarkerIdentity(wordStem(word)!.marker) === "errorBound" ? word : undefined;
};

/**
 * The amounts a count with an error bound may be, lowest and highest: `wruabal grazal`, *five give or take one*, is 4 to
 * 6. A plain bound is in the units of its figure, one in percent is a share of the figure, and one in points is in the
 * points of a figure in percent. Undefined with no bound, or one its figure does not take.
 */
export function boundRange(detail: Detail): [NumberValue, NumberValue] | undefined {
  const word = detail.details?.map(errorBound).find((w) => !!w);
  const figure = word && detailNumber(detail);
  const value = figure && wordValue(figure);
  // The bound's own digits, read as a plain count's.
  const by = word && numberValue({ ...wordStem(word)!, marker: "+" });
  if (value?.kind !== "scalar" || by?.kind !== "scalar" || (by.percent === "points" && !value.percent)) return undefined;
  const off = by.percent === "percent" ? (Math.abs(value.value) * by.value) / 100 : by.value;
  return [{ ...value, value: value.value - off }, { ...value, value: value.value + off }];
}

/**
 * What a detail takes back of the word it grades, so the graded word is not said on its own: *almost* (`hruwul`,
 * `wruwul`), `waburom` (*sort of*: "the adjective after it fits in part", very-and-slightly.md#grading-a-quality), an
 * error bound (`wruabal`), a range that takes in zero (*at most five cats* may be none), and the mention marker
 * (`glegol`), which speaks of the spelling and not of what it names (spans-as-words.md#mention). Undefined for a detail that takes nothing back.
 */
export function hedgeOf(detail: Detail): "almost" | "partly" | "bound" | "mention" | "none" | undefined {
  if (marginOf(detail)?.name === "almost") return "almost";
  const range = numberRange(detail);
  if (range && inRange({ kind: "scalar", value: 0 }, range.range)) return "none";
  if (detail.values["degree"] === "sortOf") return "partly";
  if (detail.key === "lexReading:mention") return "mention";
  return errorBound(detail) ? "bound" : undefined;
}

/** The end of the key of an as-of pair whose snapshot you don't claim (`hunom`, as-of.md#as-of). */
export const BOOKMARK = ":as-of.bookmark";

/** Whether a detail is an as-of pair whose snapshot, over the whole clause, nobody claims (`hunom`). */
export const unclaimed = (d: Detail): boolean => d.key.endsWith(BOOKMARK) && d.words[0]!.pos === ROLE.adverb;

/** Whether an adverb is *possibly* (`hogugem`, scope-islands.md#scope-islands), which says that the claim may be so and not that it is. */
export const possibly = (d: Detail): boolean => d.key === "unit:adverb" && d.values["root"] === CLOSED.questionMark && d.values["ending"] === ENDING.abstract;

/** A claim's details, and those that each verb of its list takes (`vowurol veruvol val hogugem`, list-structure.md#a-word-for-the-whole-list). */
export const wholeDetails = (claim: Claim): Detail[] => [...claim.details, ...(claim.verb?.kind === "list" ? (claim.verb.sharedDetails ?? []) : [])];

/**
 * The frames of a reading that a word right before them takes something back of (`waburom thebam`, *sort of reportedly*),
 * each with that word's detail. No caller may take such a frame as if the word were not there. *Almost* on a restrictor
 * is left out, since it has a reading of its own (special-values.md#special-number-as-verb-and-adverb: *almost always*).
 */
export function hedgedFrames(reading: Reading): { frame: Frame; hedge: Detail }[] {
  const within = (frame: Frame): { frame: Frame; hedge: Detail }[] => [
    ...(frame.details ?? []).filter((d) => d.kind === "degree" && hedgeOf(d) && !(frame.family === "occasion" && hedgeOf(d) === "almost")).map((hedge) => ({ frame, hedge })),
    ...(frame.inner ?? []).flatMap(within),
  ];
  return reading.frames.flatMap(within);
}

/** Where a value sits against one end: negative below, zero at, positive above; undefined when they do not order. */
export function against(value: NumberValue, end: End): number | undefined {
  if (end.infinite) return -end.infinite;
  return end.value ? compareValues(value, end.value) : undefined;
}

/**
 * Whether a value lies in a range (ranges.md#ranges): `oel` / `aol` keep both ends, `uel` leaves out the end said second,
 * `uol` both ends, `ual` keeps only what lies outside. A fuzzy or question ending reads as its hook. Undefined when an end
 * has no value or the kinds do not order. A question's fit to a `within` fact is decided here too.
 */
export function inRange(value: NumberValue, range: Range): boolean | undefined {
  const keeps = RANGE_KEEPS.get(range.hook);
  if (keeps === undefined) return undefined;
  const { first, second } = range;
  // An end with no value (`growal`, open-ranges.md) does not order.
  const ends = first.infinite ? first.infinite : second.infinite ? -second.infinite : first.value && second.value ? compareValues(first.value, second.value) : undefined;
  const a = against(value, first);
  const b = against(value, second);
  if (ends === undefined || a === undefined || b === undefined) return undefined;
  const firstIn = keeps !== "neither";
  const secondIn = keeps === "both" || keeps === "outside";
  const [lo, loIn, hi, hiIn] = ends <= 0 ? [a, firstIn, b, secondIn] : [b, secondIn, a, firstIn];
  const between = (lo > 0 || (lo === 0 && loIn)) && (hi < 0 || (hi === 0 && hiIn));
  return keeps === "outside" ? !between : between;
}

/** Which ends a range hook keeps: both, the end said first only, neither, or only what lies outside. */
type RangeKeeps = "both" | "first" | "neither" | "outside";

/** The range hooks by member, each with a concrete, fuzzy and point-back form (ranges.md#ranges). */
const RANGE_HOOKS: readonly [MemberJob<"parser.HOOK_EXTRA_NOUN">, RangeKeeps][] = [
  ["toward", "both"],
  ["inTheDirectionOf", "both"],
  ["using", "both"],
  ["by", "both"],
  ["through", "first"],
  ["byWayOf", "first"],
  ["against", "neither"],
  ["contraryTo", "neither"],
  ["outOf", "outside"],
  ["outFromAmong", "outside"],
  ["towardThere", "both"],
  ["withIt", "both"],
  ["throughThere", "first"],
  ["againstThere", "neither"],
  ["outOfThere", "outside"],
];
const RANGE_KEEPS: ReadonlyMap<string, RangeKeeps> = new Map(RANGE_HOOKS.map(([job, keeps]) => [memberText("parser.HOOK_EXTRA_NOUN", job), keeps] as const));

/** Which ends a range detail's hook keeps, whatever its ending; undefined for a detail with no range hook of the catalog, such as one on **-n**. */
function rangeKeeps(d: Detail): RangeKeeps | undefined {
  const family = d.kind === "range" ? d.words[0]!.family : undefined;
  return family?.kind === "hook" ? RANGE_HOOKS.find(([job]) => job === family.members.extraNoun)?.[1] : undefined;
}

/** Whether what is said of a range is said of each thing in it: not of one member not named (**-r**), nor of a title (**-n**). */
const saysOfEach = (range: Detail): boolean => range.words[0]!.ending === ENDING.concrete || range.words[0]!.ending === ENDING.abstract;

/** Whether an exact number is one of those a range from the number `first` takes in, so what is said of the range is said of it. */
export function liesBetween(number: LexWord, first: LexWord, range: Detail): boolean {
  const value = number.ending === ENDING.concrete ? wordValue(number) : undefined;
  const stated = saysOfEach(range) ? rangeFrom(first, range) : undefined;
  return !!value && !!stated && inRange(value, stated.range) === true;
}

/**
 * What a range between two phrases (`zazozon oel zahelan`) says of each end by itself, the one said first and the one
 * its hook hosts (ranges.md#ranges): `oel` and `aol` keep both, `uel` "A and everything between, B left out", `uol` and
 * `ual` neither. On **-r** it is one member not named, and on **-n** "the name belongs to the range, not to each member".
 */
export function keptEnds(range: Detail): readonly [boolean, boolean] {
  const keeps = saysOfEach(range) ? rangeKeeps(range) : undefined;
  return [keeps === "both" || keeps === "first", keeps === "both"];
}

/** The ranges whose two ends are treated alike, by their hook's vowels: "With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members" (ranges.md#ranges). */
const EVEN_RANGES: ReadonlySet<string | undefined> = new Set([VOWEL.backFront, VOWEL.closeBack, VOWEL.closeOpen]);

/** Whether a detail is a range whose hook hosts its second end and treats the two alike; `uel` and `aol` keep their order. */
export const isEvenRange = (detail: { kind: string; values: Record<string, string>; hosted?: unknown }): boolean => detail.kind === "range" && detail.hosted !== undefined && EVEN_RANGES.has(hookColumnOfText(detail.values["series"] ?? ""));

/**
 * The number words a range between two of them (`h_9 oer h_17`) leaves unsaid: an end its hook leaves out, and both on
 * **-r**, which "stands in for one member you are not naming" (ranges.md#ranges).
 */
export function unsaidEnds(details: readonly Detail[]): ReadonlySet<Detail> {
  return new Set(details.flatMap((d, i) => {
    const keeps = d.hosted ? undefined : rangeKeeps(d);
    if (!keeps) return [];
    const one = d.words[0]!.ending === ENDING.resume;
    const left = [one || keeps === "neither" || keeps === "outside", one || keeps !== "both"];
    return [details[i - 1], details[i + 1]].filter((end, at) => left[at] && end && detailNumber(end)) as Detail[];
  }));
}

/** What a hook between two phrases says of B, by its vowel (hooks.md#closed-open). */
const PHRASE_HOOKS: Readonly<Partial<Record<string, "add" | "reword" | "instead" | "except">>> = { [VOWEL.open]: "add", [VOWEL.back]: "reword", [VOWEL.front]: "instead", [VOWEL.close]: "except" };

/** What a detail that is a hook between two phrases (`A HOOK B`) says of B; undefined for any other detail, a name's hook (`-n`) and a same-role word (`alam`, *before*). */
export function phraseHookOf(d: Detail): "add" | "reword" | "instead" | "except" | undefined {
  if (d.kind !== "hook" || d.key !== "hookJob:clause" || d.values["ending"] === ENDING.named || d.values["role"] === "member") return undefined;
  const column = hookColumnOfText(d.values["series"] ?? "");
  return column && PHRASE_HOOKS[column];
}

/** A bare unit of time (`blazurom` *day*, `blogorom` *week*; measures-and-percent.md#stock-units), which leaves no moment out. */
export function isTimeUnit(t: Term): boolean {
  const { roots, endings } = HOSTED_KINDS.offset.amountOn;
  return t.kind === "thing" && !t.named && roots.includes(t.root) && endings.includes(t.values?.["ending"] as (typeof endings)[number]) && !t.details.length && !t.frames?.length;
}

/** A divider with a unit of time (`hrudol blazurom`, *once every two days*): how often, not when (number-roles.md#number-as-adverb-by-marker). */
export function isTimeRate(d: Detail): boolean {
  const number = detailNumber(d);
  const value = number && wordValue(number);
  return d.kind === "adverb" && value?.kind === "scalar" && value.value < 0 && !!d.hosted && isTimeUnit(d.hosted);
}

/** Whether a claim says how often per unit of time. */
export const howOften = (claim: Claim): boolean => claim.details.some(isTimeRate);
