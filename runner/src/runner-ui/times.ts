/**
 * The runner UI page's times, with no DOM: a moment as the reader's locale writes it, and how long ago one was, in the
 * one short form every card uses (`12m`, `1h 05m`). The tests import this module directly.
 */

/** A time as the page shows it, in the reader's locale; `none` for null, and the text itself when it does not parse. */
export function when(iso: string | number | null): string {
  if (iso === null) return "none";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(iso) : date.toLocaleString();
}

/**
 * How long ago `since` was, before `now`: `<1m`, `12m`, `1h 05m`, `2d 3h`; null with no time, or a time that does not
 * parse. A time after `now` reads `<1m`.
 */
export function elapsed(since: string | null, now: Date): string | null {
  const at = since === null ? NaN : Date.parse(since);
  if (Number.isNaN(at)) return null;
  const min = Math.max(0, Math.floor((now.getTime() - at) / 60_000));
  if (min < 1) return "<1m";
  if (min < 60) return `${min}m`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}h ${String(min % 60).padStart(2, "0")}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}
