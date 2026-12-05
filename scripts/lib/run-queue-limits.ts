// A run queue's limits file (docs/meta/procedures/queues.md#the-limits-file): the ceiling, the plans left, a stop
// request, a reload request and whether to skip the retro and optimize, which the running queue reads again at each
// point that checks one, so the user changes them by editing it.
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX, validCeiling } from "./run-queue-state.ts";

/**
 * When `--stop` asks a stop to take effect: between any two steps (the file's `stop`), before the next phase
 * (`plans` 0), or before the next plan (`plans` 1).
 */
export const STOP_WHENS = ["now", "after-phase", "after-plan"] as const;
export type StopWhen = (typeof STOP_WHENS)[number];

/**
 * The limits file's fields; null leaves a limit unset (no ceiling means the run's default, `defaultCeiling`; no plans means no cap). `plans` is how
 * many more plans this run may merge, the running one included: the queue lowers it by one at each merge, 1 lets the
 * running plan merge and ends the run there, and 0 starts no new phase. `stop` stops the queue between any two steps
 * and records it. `reload` asks the queue to start itself again on its current code at the next phase or ticket
 * boundary. `skipRetro` skips each merge's retro and optimize, read when the merge reaches them.
 */
export type RunLimits = { ceiling: number | null; plans: number | null; stop: boolean; reload: boolean; skipRetro: boolean };

/** The limits `--stop <when>` writes over `limits`: `now` sets `stop`; the others lower `plans` to 0 or 1, never raise it. */
export function stopLimits(limits: RunLimits, when: StopWhen): RunLimits {
  if (when === "now") return { ...limits, stop: true };
  const cap = when === "after-phase" ? 0 : 1;
  return { ...limits, plans: limits.plans === null ? cap : Math.min(limits.plans, cap) };
}

/** The limits file of the queue `name`, next to its lock. */
export function limitsPath(root: string, name: string): string {
  return join(root, tmpRel("state", "queues", `${name}.limits.json`));
}

export function isStopWhen(word: string): word is StopWhen {
  return (STOP_WHENS as readonly string[]).includes(word);
}

/**
 * The limits a file's text holds, or a message naming what is wrong with it. A missing key reads as null; an unknown
 * one is ignored, so a queue running older code still reads a file a newer `--stop` or `--reload` wrote.
 */
export function parseLimits(text: string): RunLimits | string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return `not JSON (${(e as Error).message})`;
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return "not a JSON object";
  const o = raw as Record<string, unknown>;
  const ceiling = o.ceiling ?? null;
  if (ceiling !== null && !(typeof ceiling === "number" && validCeiling(ceiling))) return "ceiling must be null or a percentage above 0 and at most 100";
  const plans = o.plans ?? null;
  if (plans !== null && !(typeof plans === "number" && Number.isInteger(plans) && plans >= 0)) return "plans must be null or a whole number, at least 0";
  // null is an older file's unset stop.
  const stop = o.stop ?? false;
  if (typeof stop !== "boolean") return "stop must be true or false (for a stop after the phase or the plan, set plans to 0 or 1)";
  const reload = o.reload ?? false;
  if (typeof reload !== "boolean") return "reload must be true or false";
  const skipRetro = o.skipRetro ?? false;
  if (typeof skipRetro !== "boolean") return "skipRetro must be true or false";
  if (ceiling === null && plans === null) return "set ceiling or plans: a run needs a limit";
  return { ceiling, plans, stop, reload, skipRetro };
}

/** The file's text for `limits`: every key written, null included, so the user sees what can be set. */
export function formatLimits(limits: RunLimits): string {
  const { ceiling, plans, stop, reload, skipRetro } = limits;
  return `${JSON.stringify({ ceiling, plans, stop, reload, skipRetro }, null, 2)}\n`;
}

/**
 * The limits a launch writes. `--ceiling` or `--plans` replaces the whole file, so a limit not passed is unset; with
 * neither, the file's limits stand. Either way the reload is cleared, and so is the stop, except in the launch a
 * reload makes: a stop asked for before it still stands. `skipRetro` is set by `--skip-retro`; otherwise a fresh
 * start clears it, and a `--resume` or a reload keeps the file's. Null when there is no limit to run with.
 */
export function launchLimits(
  existing: RunLimits | null,
  flags: { ceiling?: number; plans?: number; skipRetro?: boolean },
  reloaded = false,
  resumed = false,
): RunLimits | null {
  const skipRetro = !!flags.skipRetro || ((reloaded || resumed) && !!existing?.skipRetro);
  if (flags.ceiling !== undefined || flags.plans !== undefined) return { ceiling: flags.ceiling ?? null, plans: flags.plans ?? null, stop: false, reload: false, skipRetro };
  return existing ? { ...existing, stop: reloaded && existing.stop, reload: false, skipRetro } : null;
}

/**
 * One line for the log and `--status`: `ceiling 90%, plans 3 left`, then `, retro skipped`, `, stop asked` and
 * `, reload asked` when they are. An unset ceiling shows the run's default when `fallback` gives it, else how the default is made.
 */
export function limitsLine(limits: RunLimits, fallback: number | null = null): string {
  const unset = fallback === null ? `ceiling default (use at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%)` : `ceiling ${fallback}% (default)`;
  const ceiling = limits.ceiling === null ? unset : `ceiling ${limits.ceiling}%`;
  return `${ceiling}, plans ${limits.plans === null ? "no cap" : `${limits.plans} left`}${limits.skipRetro ? ", retro skipped" : ""}${limits.stop ? ", stop asked" : ""}${limits.reload ? ", reload asked" : ""}`;
}
