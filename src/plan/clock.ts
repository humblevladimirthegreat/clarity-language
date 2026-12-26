/**
 * The clock times of a plan's waits (docs/meta/plan-executor.md#wait-times): which words say a time that comes by itself,
 * and when that is, in a person's time zone. The plan reader takes its times from here, so each time it accepts has a
 * clock time. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { HOSTED_KINDS } from "../grammar/hosted-kinds.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Term } from "../interpret/types.js";
import { detailNumber, measureValue, wordStem, wordValue } from "../interpret/value.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { LexWord } from "../parse/types.js";
import { rootOf } from "../realize/words.js";
import type { PlanStep } from "./read-plan.js";

/** The hour that each time of day begins at, by its concrete sense: a setting of this tool, and no reading of the word. */
export const TIMES_OF_DAY = { sunrise: 6, morning: 8, sunset: 18, nightfall: 19, night: 21 } as const;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The units of an offset, in the order of `HOSTED_KINDS.offset`, with their lengths. From a day on, a unit is counted on the calendar, and its length here only bounds an amount. */
const UNITS = [
  { unit: "second", ms: SECOND },
  { unit: "minute", ms: MINUTE },
  { unit: "hour", ms: HOUR },
  { unit: "day", ms: DAY },
  { unit: "week", ms: 7 * DAY },
  { unit: "month", ms: 31 * DAY },
  { unit: "year", ms: 366 * DAY },
] as const;
type Unit = (typeof UNITS)[number]["unit"];

/** A longer offset is no time: past this, a year has more than four digits, or fewer. */
const LONGEST = 1000 * 366 * DAY;

/** A time that comes by itself. A date with no month or no year is the next such day; `clock` is in milliseconds from midnight. */
type Time = { kind: "clock"; clock: number } | { kind: "date"; day: number; month?: number; year?: number } | { kind: "offset"; unit: Unit; amount: number };

/** The days of a month, which is counted from 1. */
const daysIn = (year: number, month: number): number => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** A year is four digits, so that no hour and no short year is taken for one. */
const yearOf = (field: string | undefined): number | undefined => (field !== undefined && /^[1-9]\d{3}$/.test(field) ? Number(field) : undefined);

/** The digit fields of a label or a date; none when a field holds anything but digits, or the word stands for several (`bl_90x`). */
function fieldsOf(word: LexWord): string[] {
  const value = wordValue(word);
  if (!value || !("fields" in value) || word.plural || wordStem(word)!.groups.some((g) => g.percent !== undefined || g.exponentDigits !== undefined)) return [];
  return value.fields.every((f) => /^\d+$/.test(f)) ? value.fields : [];
}

/** The time a number word says: a date, a clock time, or a year (digit-strings.md#time). */
function numberTime(word: LexWord): Time | undefined {
  const fields = fieldsOf(word);
  if (!fields.length || fields.length > 3) return undefined;
  const [first, second, third] = fields.map(Number) as [number, number?, number?];
  if (wordStem(word)!.calendarOrdinal) {
    const year = yearOf(fields[2]);
    if (first < 1 || (second !== undefined && (second < 1 || second > 12)) || (third !== undefined && year === undefined)) return undefined;
    // With no year, 29 February is a day of some years.
    if (first > (second === undefined ? 31 : daysIn(year ?? 2000, second))) return undefined;
    return { kind: "date", day: first, ...(second === undefined ? {} : { month: second }), ...(year === undefined ? {} : { year }) };
  }
  const year = fields.length === 1 ? yearOf(fields[0]) : undefined;
  if (year !== undefined) return { kind: "date", day: 1, month: 1, year };
  if (first > 23 || (second ?? 0) > 59 || (third ?? 0) > 59) return undefined;
  return { kind: "clock", clock: first * HOUR + (second ?? 0) * MINUTE + (third ?? 0) * SECOND };
}

/** The time a unit with one number says: an offset from now, a month by its rank from January, or a year by its label. */
function unitTime(term: Extract<Term, { kind: "thing" }>, { unit, ms }: (typeof UNITS)[number]): Time | undefined {
  const [amount, ...more] = term.details;
  const word = amount && detailNumber(amount);
  // Whatever else is said of the unit or its number changes the time (*three working days*, *three hours, give or take one*).
  if (!word || more.length || amount.details?.length) return undefined;
  if (unit === "year") {
    const [field, ...others] = wordStem(word)!.calendarOrdinal ? [] : fieldsOf(word);
    const year = others.length ? undefined : yearOf(field);
    if (year !== undefined) return { kind: "date", day: 1, month: 1, year };
  }
  const value = measureValue(term)?.amount;
  if (value?.kind === "rank") {
    const [month] = value.ranks;
    return unit === "month" && value.ranks.length === 1 && !value.fromEnd && Number.isInteger(month) && month! >= 1 && month! <= 12 ? { kind: "date", day: 1, month: month! } : undefined;
  }
  if (value?.kind !== "scalar" || value.percent || Math.abs(value.value) * ms > LONGEST) return undefined;
  // Part of a day has no day that it begins.
  return ms < DAY || Number.isInteger(value.value) ? { kind: "offset", unit, amount: value.value } : undefined;
}

function timeOf(term: Term | undefined, tables: ClassifyTables): Time | undefined {
  if (term?.kind === "number") return term.details?.length ? undefined : numberTime(term.word);
  if (term?.kind !== "thing") return undefined;
  // One root may be a unit in one sense and a time of day in the other (*day*, *sunrise*).
  if (term.values?.["ending"] === ENDING.abstract) {
    const unit = UNITS[HOSTED_KINDS.offset.amountOn.roots.indexOf(term.root)];
    return unit && unitTime(term, unit);
  }
  // A morning with anything said of it, or several, is not the next one.
  if (term.values?.["ending"] !== ENDING.concrete || term.details.length || term.values["plural"]) return undefined;
  const hour = Object.entries(TIMES_OF_DAY).find(([sense]) => rootOf({ sense }, tables) === term.root)?.[1];
  return hour === undefined ? undefined : { kind: "clock", clock: hour * HOUR };
}

/** Whether a landmark says when by itself, so that a wait for it ends: a date or a clock time, an offset from now, a time of day. */
export const isTime = (term: Term | undefined, tables: ClassifyTables): boolean => timeOf(term, tables) !== undefined;

const formats = new Map<string, Intl.DateTimeFormat>();

/** What the clocks of `zone` show at a moment, as the milliseconds of the same date and time in UTC, so that days can be counted on it. */
function shownAt(at: number, zone: string): number {
  let format = formats.get(zone);
  if (!format) formats.set(zone, (format = new Intl.DateTimeFormat("en-US", { timeZone: zone, calendar: "gregory", numberingSystem: "latn", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })));
  const parts = new Map(format.formatToParts(at).map((p) => [p.type, Number(p.value)]));
  const part = (type: Intl.DateTimeFormatPartTypes): number => parts.get(type)!;
  return Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"), part("second")) + (((at % SECOND) + SECOND) % SECOND);
}

/** The moments the clocks of `zone` show `shown`, in order: two when the clocks go back over it, and when they skip it, the moment right after the gap. */
function momentsOf(shown: number, zone: string): number[] {
  const ahead = (at: number): number => shownAt(at, zone) - at;
  // No zone is as much as 15 hours from UTC, so the moment is between these two.
  let [low, high] = [shown - 1.5 * DAY, shown + 1.5 * DAY];
  const [was, is] = [ahead(low), ahead(high)];
  const moments = [...new Set([shown - was, shown - is])].filter((at) => shownAt(at, zone) === shown).sort((a, b) => a - b);
  if (moments.length) return moments;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (ahead(middle) === was) low = middle;
    else high = middle;
  }
  return [high];
}

/** The next day, `today` included, that has the day and the month of a date. */
function nextDay({ day, month, year }: Extract<Time, { kind: "date" }>, today: number): number {
  const now = new Date(today);
  if (year !== undefined) return Date.UTC(year, month! - 1, day);
  for (let at = now.getUTCFullYear() * 12 + now.getUTCMonth(); ; at++) {
    const [y, m] = [Math.floor(at / 12), (at % 12) + 1];
    const found = Date.UTC(y, m - 1, day);
    if ((month === undefined || month === m) && day <= daysIn(y, m) && found >= today) return found;
  }
}

/** The day that is `amount` of a unit on from `today`; in a month too short for it, the month's last day. */
function dayOn(today: number, unit: Unit, amount: number): number {
  if (unit === "day" || unit === "week") return today + amount * (unit === "week" ? 7 : 1) * DAY;
  const now = new Date(today);
  const at = now.getUTCFullYear() * 12 + now.getUTCMonth() + amount * (unit === "year" ? 12 : 1);
  const [y, m] = [Math.floor(at / 12), (at % 12) + 1];
  return Date.UTC(y, m - 1, Math.min(now.getUTCDate(), daysIn(y, m)));
}

function momentOf(time: Time, from: number, zone: string): number {
  if (time.kind === "offset") {
    const { ms } = UNITS.find((u) => u.unit === time.unit)!;
    if (ms < DAY) return from + Math.round(time.amount * ms);
  }
  const today = Math.floor(shownAt(from, zone) / DAY) * DAY;
  if (time.kind === "offset") return momentsOf(dayOn(today, time.unit, time.amount), zone)[0]!;
  if (time.kind === "date") return momentsOf(nextDay(time, today), zone)[0]!;
  for (let day = today; ; day += DAY) {
    const next = momentsOf(day + time.clock, zone).find((at) => at > from);
    if (next !== undefined) return next;
  }
}

/** When a wait ends, in milliseconds since the epoch. `until` is unset for an event, which may not come by itself. */
export type WaitEnds = { until?: number; by?: number };

/** The clock times of a wait that starts at `from`, in the person's time zone (an IANA name). */
export function waitEnds(wait: NonNullable<PlanStep["wait"]>, from: number, zone: string, tables: ClassifyTables): WaitEnds {
  const moment = (term: Term | undefined): number => {
    const time = timeOf(term, tables);
    invariant(time, "a wait's time says when, or the plan reader refuses it");
    return momentOf(time, from, zone);
  };
  return { ...(wait.event ? {} : { until: moment(wait.until.hosted) }), ...(wait.by ? { by: moment(wait.by.hosted) } : {}) };
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A clock time as a person reads it in `zone`, e.g. `Sun 27 Dec 2026, 00:00 (America/New_York)`; with seconds only when they are not zero. */
export function formatClock(at: number, zone: string): string {
  const shown = new Date(shownAt(at, zone));
  const two = (n: number): string => String(n).padStart(2, "0");
  const clock = [shown.getUTCHours(), shown.getUTCMinutes(), ...(shown.getUTCSeconds() ? [shown.getUTCSeconds()] : [])].map(two).join(":");
  return `${WEEKDAYS[shown.getUTCDay()]} ${shown.getUTCDate()} ${MONTHS[shown.getUTCMonth()]} ${shown.getUTCFullYear()}, ${clock} (${zone})`;
}
