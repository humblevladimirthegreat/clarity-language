// A run queue's limits file (docs/meta/procedures/queues.md#the-limits-file): the ceiling, the plan cap, a stop
// request and a reload request, which the running queue reads again at each point that checks one, so the user
// changes them by editing it.
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { DEFAULT_CEILING, validCeiling } from "./run-queue-state.ts";

/** When a requested stop takes effect: between any two steps, before the next phase, or before the next plan. */
export const STOP_WHENS = ["now", "after-phase", "after-plan"] as const;
export type StopWhen = (typeof STOP_WHENS)[number];

/**
 * The limits file's fields; null leaves a limit unset (no ceiling means 98%, no plans means no cap). `reload` asks
 * the queue to start itself again on its current code at the next phase or ticket boundary.
 */
export type RunLimits = { ceiling: number | null; plans: number | null; stop: StopWhen | null; reload: boolean };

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
  if (plans !== null && !(typeof plans === "number" && Number.isInteger(plans) && plans >= 1)) return "plans must be null or a whole number, at least 1";
  const stop = o.stop ?? null;
  if (stop !== null && !(typeof stop === "string" && isStopWhen(stop))) return `stop must be null or one of ${STOP_WHENS.map((s) => `"${s}"`).join(", ")}`;
  const reload = o.reload ?? false;
  if (typeof reload !== "boolean") return "reload must be true or false";
  if (ceiling === null && plans === null) return "set ceiling or plans: a run needs a limit";
  return { ceiling, plans, stop, reload };
}

/** The file's text for `limits`: every key written, null included, so the user sees what can be set. */
export function formatLimits(limits: RunLimits): string {
  return `${JSON.stringify({ ceiling: limits.ceiling, plans: limits.plans, stop: limits.stop, reload: limits.reload }, null, 2)}\n`;
}

/**
 * The limits a launch writes. `--ceiling` or `--plans` replaces the whole file, so a limit not passed is unset; with
 * neither, the file's limits stand. Either way the reload is cleared, and so is the stop, except in the launch a
 * reload makes: a stop asked for before it still stands. Null when there is no limit to run with.
 */
export function launchLimits(existing: RunLimits | null, flags: { ceiling?: number; plans?: number }, reloaded = false): RunLimits | null {
  if (flags.ceiling !== undefined || flags.plans !== undefined) return { ceiling: flags.ceiling ?? null, plans: flags.plans ?? null, stop: null, reload: false };
  return existing ? { ...existing, stop: reloaded ? existing.stop : null, reload: false } : null;
}

/** One line for the log and `--status`: `ceiling 90%, plans 3, stop none`, then `, reload asked` when it is. */
export function limitsLine(limits: RunLimits): string {
  const ceiling = limits.ceiling === null ? `ceiling ${DEFAULT_CEILING}% (default)` : `ceiling ${limits.ceiling}%`;
  return `${ceiling}, plans ${limits.plans ?? "no cap"}, stop ${limits.stop ?? "none"}${limits.reload ? ", reload asked" : ""}`;
}
