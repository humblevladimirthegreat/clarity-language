/**
 * The last passes of checks too slow for a build, as a file keeps them (docs/meta/full-check.md#passes; an epic's
 * **Passes:** line names the file, `standing-epics.md#the-epic-file`): how old the oldest one is, the words every view
 * shows for it, and the age a release warns past. No Node API, since the runner UI's page loads it.
 */

/** A check's last pass: the commit of `main`, and the day. */
export type Pass = { commit: string; date: string };
/** Every check's last pass, by its name; null for a check that never passed. */
export type Passes = Record<string, Pass | null>;

/** How many days old the oldest pass may be before a release warns of it. */
export const PASSES_LIMIT_DAYS = 14;

/** The checks that never passed, and the oldest pass of the others, its age in whole days; null when no check passed. */
export type PassesAge = { never: string[]; oldest: { check: string; date: string; days: number } | null };

/** The whole days from ISO day `from` to ISO day `to`, 0 when `from` is the later one. */
export const daysBetween = (from: string, to: string): number => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000));

/** A passes file whose text holds no passes; its message names the file. */
export class PassesFileError extends Error {}

/** A pass as a file holds it: a commit and an ISO day. */
function isPass(value: unknown): value is Pass {
  if (typeof value !== "object" || value === null) return false;
  const { commit, date } = value as Partial<Record<string, unknown>>;
  return typeof commit === "string" && typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
}

/** The passes a passes file's text holds. Throws a `PassesFileError` on text that is not JSON, holds no check, or gives a check something other than a pass or null. */
export function parsePasses(text: string, file: string): Passes {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (e) {
    throw new PassesFileError(`${file} is not JSON: ${(e as Error).message}`, { cause: e });
  }
  if (typeof value !== "object" || value === null || Array.isArray(value) || !Object.keys(value).length) throw new PassesFileError(`${file} holds no check's pass`);
  for (const [check, pass] of Object.entries(value)) {
    if (pass !== null && !isPass(pass)) throw new PassesFileError(`${file} gives ${check} neither null nor a pass, which is a commit and a day (YYYY-MM-DD)`);
  }
  return value as Passes;
}

/** How old `passes` are on ISO day `today`. */
export function passesAge(passes: Passes, today: string): PassesAge {
  const never = Object.keys(passes).filter((check) => passes[check] === null);
  const passed = Object.entries(passes).flatMap(([check, pass]) => (pass === null ? [] : [{ check, date: pass.date, days: daysBetween(pass.date, today) }]));
  return { never, oldest: passed.sort((a, b) => a.date.localeCompare(b.date))[0] ?? null };
}

/** An age in the words every view shows: `last full pass 9 days ago`, or `never passed: a, b` while a check has no pass, since no pass was full yet. */
export function passesWords({ never, oldest }: PassesAge): string {
  if (never.length || oldest === null) return `never passed: ${never.join(", ")}`;
  return oldest.days === 0 ? "last full pass today" : `last full pass ${oldest.days} day${oldest.days === 1 ? "" : "s"} ago`;
}

/** Whether a release warns of an age: a check never passed, or the oldest pass is past the limit. */
export const passesOverdue = ({ never, oldest }: PassesAge): boolean => never.length > 0 || oldest === null || oldest.days > PASSES_LIMIT_DAYS;
