/**
 * The runner's two graceful stops at a start, `stopAt` (a time) and `stopAfter` (a story), as the runner's settings hold
 * them (docs/meta/procedures/queues.md#the-settings): when the time comes round, whether a new story may start,
 * and the status words. The runner UI's page bundles this file, so it imports no Node module and touches no DOM.
 */

/** The two stop keys of the runner's settings: an ISO timestamp with its zone, and a story id; null while unset. */
export type StopKeys = { stopAt: string | null; stopAfter: string | null };

const HHMM = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/**
 * The next moment the local time of day `hhmm` (`HH:MM`, 24-hour) comes round after `now`: today while it is still
 * ahead, else tomorrow (a time equal to `now` is tomorrow's). Null for a malformed time.
 */
export function nextTimeOfDay(hhmm: string, now: Date): Date | null {
  const m = HHMM.exec(hhmm);
  if (!m) return null;
  const [hour, minute] = [Number(m[1]), Number(m[2])];
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute);
  return today.getTime() > now.getTime() ? today : new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hour, minute);
}

const two = (n: number): string => String(n).padStart(2, "0");

/** The local calendar day of `at` as a comparable string. */
const dayOf = (at: Date): string => `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;

/**
 * A `stopAt` timestamp for the page, in local time: `today 18:00`, `tomorrow 07:30`, or `2026-12-10 18:00` when it is
 * neither (a hand-edited key). A timestamp that does not parse shows as itself.
 */
export function stopAtLabel(iso: string, now: Date): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return iso;
  const time = `${two(at.getHours())}:${two(at.getMinutes())}`;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const day = dayOf(at) === dayOf(now) ? "today" : dayOf(at) === dayOf(tomorrow) ? "tomorrow" : dayOf(at);
  return `${day} ${time}`;
}

/** Whether the `stopAt` timestamp `iso` is at or before `now`. */
const passed = (iso: string, now: Date): boolean => new Date(iso).getTime() <= now.getTime();

/** Whether the `stopAfter` story `id` is under way in a slot, or has already fired. */
const marked = (id: string, underWay: string[], fired: string | null): boolean => underWay.includes(id) || id === fired;

/**
 * Whether a new story may start. `hold` is the reason it may not: `stop at <iso> passed` once `stopAt` is at or before
 * `now`, or `stop after <id>` while the `stopAfter` story is under way (`underWay`, the slots' ids) or has fired
 * (`fired`, the id the lock recorded); null when a story may start. `fires` is the `stopAfter` id when that story is
 * under way, so the caller records it, else null.
 */
export function startHold(limits: StopKeys, opts: { now: Date; underWay: string[]; fired: string | null }): { hold: string | null; fires: string | null } {
  const { stopAt, stopAfter } = limits;
  const fires = stopAfter !== null && opts.underWay.includes(stopAfter) ? stopAfter : null;
  if (stopAt !== null && passed(stopAt, opts.now)) return { hold: `stop at ${stopAt} passed`, fires };
  if (stopAfter !== null && marked(stopAfter, opts.underWay, opts.fired)) return { hold: `stop after ${stopAfter}`, fires };
  return { hold: null, fires };
}

/**
 * The status words for the two stops, each while it is set. `stopAt`: `stop at <stamp>`, or `stopping at <stamp>` once
 * it has passed while the runner runs. `stopAfter`: `stopping after <id>` while that story is under way or once it
 * fired, `stop after <id> (waiting)` while the runner runs without it, `stop after <id>` otherwise. `stamp` shows a
 * timestamp: the CLI passes `logStamp`, the page `stopAtLabel`.
 */
export function stopNotes(settings: StopKeys, opts: { running: boolean; underWay: string[]; fired: string | null; now: Date; stamp: (iso: string) => string }): string[] {
  const notes: string[] = [];
  const { stopAt, stopAfter } = settings;
  if (stopAt !== null) notes.push(`${opts.running && passed(stopAt, opts.now) ? "stopping" : "stop"} at ${opts.stamp(stopAt)}`);
  if (stopAfter !== null) {
    if (marked(stopAfter, opts.underWay, opts.fired)) notes.push(`stopping after ${stopAfter}`);
    else notes.push(`stop after ${stopAfter}${opts.running ? " (waiting)" : ""}`);
  }
  return notes;
}
