// The runner's settings file (docs/meta/procedures/queues.md#the-settings-file): the standing settings (planner,
// checker, phase price, parallel), which carry over from one launch to the next, and the run's limits (the ceiling, the plans
// left, a stop, a reload and skipRetro). The running runner reads it again at each point that checks one, so the user
// changes them by editing it. The file is not in git; with none, every standing setting is its default.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX, DEFAULT_CHECKER, DEFAULT_PLANNER, validCeiling, type AgentSetting } from "./run-queue-state.ts";

/**
 * When `--stop` asks a stop to take effect: between any two steps (the file's `stop`), before the next phase
 * (`plans` 0), before the next plan (`plans` 1), or `clear`, which turns the file's `stop` off.
 */
export const STOP_WHENS = ["now", "after-phase", "after-plan", "clear"] as const;
export type StopWhen = (typeof STOP_WHENS)[number];

/** The values `parallel` may take: how many stories may be under way at once. */
export const PARALLEL_VALUES = [1, 2, 3, 4, 5] as const;
export type Parallel = (typeof PARALLEL_VALUES)[number];

/** Whether `value` is one of `PARALLEL_VALUES`. */
export function isParallel(value: unknown): value is Parallel {
  return (PARALLEL_VALUES as readonly unknown[]).includes(value);
}

/**
 * The message that refuses `value` as `parallel`, the same from the settings file, `--parallel`, `backlog next` and
 * the runner UI. The value shows as JSON, so a string `"2"` is told from the number; a missing one shows as `nothing`.
 */
export function parallelRefusal(value: unknown): string {
  return `parallel must be 1, 2, 3, 4 or 5, not ${value === undefined ? "nothing" : JSON.stringify(value)}`;
}

/** A command-line word as a `parallel` value: a whole number as that number, any other word as itself. */
export function parallelWord(word: string | undefined): unknown {
  return word !== undefined && /^\d+$/.test(word) ? Number(word) : word;
}

/**
 * The run keys; null leaves a limit unset (no ceiling means the run's default, `defaultCeiling`; no plans means no cap). `plans` is how
 * many more plans this run may merge, the running one included: the runner lowers it by one at each merge, 1 lets the
 * running plan merge and ends the run there, and 0 starts no new phase. `stop` stops the runner between any two steps
 * and records it. `stopAfter` records a stop after the phase or the plan, which lowered `plans`, and the `plans` it
 * lowered, so a clear or another stop puts it back. `reload` asks the runner to start itself again on its current code
 * at the next phase or story boundary.
 */
export type RunLimits = { ceiling: number | null; plans: number | null; stop: boolean; stopAfter: StopAfter | null; reload: boolean; skipRetro: boolean };

/** A stop after the phase or the plan, and the `plans` it lowered (null for no cap). */
export type StopAfter = { when: "phase" | "plan"; plans: number | null };

/** The runner's standing settings, defaults filled in. The ceiling is the run's, never here. */
export type QueueSettings = {
  /** The planner's model and effort; `DEFAULT_PLANNER` when the file leaves it out. */
  planner: AgentSetting;
  /** The model and effort of the run merger, the auditor and the retro, the agents that go over a run's work; `DEFAULT_CHECKER` when the file leaves it out. */
  checker: AgentSetting;
  /** The 7-day window points one phase is forecast to cost; `DEFAULT_PHASE_PRICE` when the file leaves it out. */
  phasePrice: number;
  /** How many stories may be under way at once, 1 to 5; `DEFAULT_PARALLEL` when the file leaves it out. */
  parallel: Parallel;
};

/** The standing keys as the file holds them: null uses the default. */
export type StandingKeys = { [K in keyof QueueSettings]: QueueSettings[K] | null };

/** Every key of the settings file. */
export type RunnerSettings = StandingKeys & RunLimits;

export const DEFAULT_PHASE_PRICE = 1;
export const DEFAULT_PARALLEL = 1;
export const NO_STANDING: StandingKeys = { planner: null, checker: null, phasePrice: null, parallel: null };

/** The standing settings `keys` set, each left-out one its default. */
export function standingOf(keys: StandingKeys): QueueSettings {
  return { planner: keys.planner ?? { ...DEFAULT_PLANNER }, checker: keys.checker ?? { ...DEFAULT_CHECKER }, phasePrice: keys.phasePrice ?? DEFAULT_PHASE_PRICE, parallel: keys.parallel ?? DEFAULT_PARALLEL };
}

/** The run keys of `settings` alone. */
export function runKeys(settings: RunLimits): RunLimits {
  const { ceiling, plans, stop, stopAfter, reload, skipRetro } = settings;
  return { ceiling, plans, stop, stopAfter, reload, skipRetro };
}

/** Run keys with no limit, no stop, no reload and the retro on. */
export const NO_RUN_KEYS: RunLimits = { ceiling: null, plans: null, stop: false, stopAfter: null, reload: false, skipRetro: false };

/** The standing keys of `settings` alone. */
export function standingKeys(settings: StandingKeys): StandingKeys {
  const { planner, checker, phasePrice, parallel } = settings;
  return { planner, checker, phasePrice, parallel };
}

/**
 * The settings `--stop <when>` writes over `settings`. One stop stands at a time, so each first takes back the one
 * there: `stop` goes off, and a `stopAfter` puts back the `plans` it lowered. Then `now` sets `stop`; `after-phase`
 * lowers `plans` to 0 and `after-plan` to the number of stories `underWay` (1 when none), never raising it, and records
 * the stop and the `plans` it lowered in `stopAfter`; `clear` stops there.
 */
export function stopLimits<T extends RunLimits>(settings: T, when: StopWhen, underWay = 0): T {
  const plans = settings.stopAfter ? settings.stopAfter.plans : settings.plans;
  const cleared: T = { ...settings, plans, stop: false, stopAfter: null };
  if (when === "now") return { ...cleared, stop: true };
  if (when === "clear") return cleared;
  const cap = when === "after-phase" ? 0 : Math.max(1, underWay);
  const stopAfter: StopAfter = { when: when === "after-phase" ? "phase" : "plan", plans };
  return { ...cleared, plans: plans === null ? cap : Math.min(plans, cap), stopAfter };
}

/** A merge counted off `settings`: `plans` one lower, and so is the `plans` a `stopAfter` puts back. */
export function countedMerge<T extends RunLimits>(settings: T): T {
  const less = (n: number | null): number | null => (n === null ? null : Math.max(0, n - 1));
  const stopAfter = settings.stopAfter ? { ...settings.stopAfter, plans: less(settings.stopAfter.plans) } : null;
  return { ...settings, plans: less(settings.plans), stopAfter };
}

/** The runner's settings file, next to its lock. */
export function settingsPath(root: string): string {
  return join(root, tmpRel("state", "queues", "runner.settings.json"));
}

export function isStopWhen(word: string): word is StopWhen {
  return (STOP_WHENS as readonly string[]).includes(word);
}

/** A `MODEL/EFFORT` word as a model and effort, or null when it is not one. */
export function parseAgentSetting(word: string): AgentSetting | null {
  const m = /^([^/\s]+)\/([^/\s]+)$/.exec(word);
  return m ? { model: m[1]!, effort: m[2]! } : null;
}

const isAgentSetting = (v: unknown): v is AgentSetting =>
  typeof v === "object" && v !== null && typeof (v as AgentSetting).model === "string" && !!(v as AgentSetting).model && typeof (v as AgentSetting).effort === "string" && !!(v as AgentSetting).effort;

/**
 * The settings a file's text holds, or a message naming what is wrong with it. A missing key reads as null (a
 * standing key's default, an unset limit); an unknown one is ignored, so a runner on older code still reads a file a
 * newer `--stop` or `--reload` wrote. The run keys must set `ceiling` or `plans`.
 */
export function parseSettings(text: string): RunnerSettings | string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return `not JSON (${(e as Error).message})`;
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return "not a JSON object";
  const o = raw as Record<string, unknown>;
  const planner = o.planner ?? null;
  if (planner !== null && !isAgentSetting(planner)) return "planner must be null or { \"model\": …, \"effort\": … }";
  const checker = o.checker ?? null;
  if (checker !== null && !isAgentSetting(checker)) return "checker must be null or { \"model\": …, \"effort\": … }";
  const phasePrice = o.phasePrice ?? null;
  if (phasePrice !== null && !(typeof phasePrice === "number" && Number.isFinite(phasePrice) && phasePrice > 0)) return "phasePrice must be null or a positive number";
  const parallel = o.parallel ?? null;
  if (parallel !== null && !isParallel(parallel)) return parallelRefusal(parallel);
  const ceiling = o.ceiling ?? null;
  if (ceiling !== null && !(typeof ceiling === "number" && validCeiling(ceiling))) return "ceiling must be null or a percentage above 0 and at most 100";
  const plans = o.plans ?? null;
  if (plans !== null && !(typeof plans === "number" && Number.isInteger(plans) && plans >= 0)) return "plans must be null or a whole number, at least 0";
  // null is an older file's unset stop.
  const stop = o.stop ?? false;
  if (typeof stop !== "boolean") return "stop must be true or false (for a stop after the phase or the plan, set plans to 0 or 1)";
  const stopAfter = o.stopAfter ?? null;
  if (stopAfter !== null && !isStopAfter(stopAfter)) return 'stopAfter must be null or { "when": "phase" or "plan", "plans": null or a whole number, at least 0 }';
  const reload = o.reload ?? false;
  if (typeof reload !== "boolean") return "reload must be true or false";
  const skipRetro = o.skipRetro ?? false;
  if (typeof skipRetro !== "boolean") return "skipRetro must be true or false";
  if (ceiling === null && plans === null) return "set ceiling or plans: a run needs a limit";
  return { planner: planner as AgentSetting | null, checker: checker as AgentSetting | null, phasePrice: phasePrice as number | null, parallel, ceiling, plans, stop, stopAfter, reload, skipRetro };
}

function isStopAfter(v: unknown): v is StopAfter {
  if (typeof v !== "object" || v === null) return false;
  const { when, plans } = v as StopAfter;
  return (when === "phase" || when === "plan") && (plans === null || (typeof plans === "number" && Number.isInteger(plans) && plans >= 0));
}

/** The file's text for `settings`: every key written, null included, so the user sees what can be set. */
export function formatSettings(settings: RunnerSettings): string {
  return `${JSON.stringify({ ...standingKeys(settings), ...runKeys(settings) }, null, 2)}\n`;
}

/** What a launch's flags set: the run keys' `--ceiling`, `--plans` and `--skip-retro`, and the standing keys' `--phase-price`, `--parallel`, `--planner` and `--checker`. */
export type LaunchFlags = { ceiling?: number | undefined; plans?: number | undefined; skipRetro?: boolean | undefined; phasePrice?: number | undefined; parallel?: Parallel | undefined; planner?: AgentSetting | undefined; checker?: AgentSetting | undefined };

/**
 * The settings a launch writes. Each standing flag sets its own key; the others stand. `--ceiling` or `--plans`
 * replaces the run keys, so a limit not passed is unset; with neither, the file's limits stand. Either way the reload
 * is cleared, and so is the stop, except in the launch a reload makes: a stop asked for before it still stands.
 * `skipRetro` is set by `--skip-retro`; otherwise a fresh start clears it, and a `--resume` or a reload keeps the
 * file's. Null when there is no limit to run with.
 */
export function launchSettings(existing: RunnerSettings | null, flags: LaunchFlags, reloaded = false, resumed = false): RunnerSettings | null {
  const standing: StandingKeys = {
    planner: flags.planner ?? existing?.planner ?? null,
    checker: flags.checker ?? existing?.checker ?? null,
    phasePrice: flags.phasePrice ?? existing?.phasePrice ?? null,
    parallel: flags.parallel ?? existing?.parallel ?? null,
  };
  const skipRetro = !!flags.skipRetro || ((reloaded || resumed) && !!existing?.skipRetro);
  if (flags.ceiling !== undefined || flags.plans !== undefined) return { ...standing, ...NO_RUN_KEYS, ceiling: flags.ceiling ?? null, plans: flags.plans ?? null, skipRetro };
  if (!existing) return null;
  // A reload keeps a stop; any other launch takes it back, a stop after the phase or the plan with the plans it lowered.
  const limits = reloaded ? runKeys(existing) : stopLimits(runKeys(existing), "clear");
  return { ...standing, ...limits, reload: false, skipRetro };
}

/** Writes `text` to `file` through a temp file beside it renamed over it, so a reader never sees half a file; makes the folder. */
export function writeAtomic(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, text);
  renameSync(temp, file);
}

/** The settings file's text at `file`, parsed; null when there is no file. */
export function readSettings(file: string): RunnerSettings | string | null {
  return existsSync(file) ? parseSettings(readFileSync(file, "utf8")) : null;
}

/**
 * What `--stop` and `--reload` do to a running runner's settings: `change` written over the settings file, which is
 * never created here. `settings` is the file's settings after the change, or what kept it from being made: null for
 * no file, a message for one that does not parse.
 */
export function askRunner(root: string, change: (settings: RunnerSettings) => RunnerSettings): { file: string; settings: RunnerSettings | string | null } {
  const file = settingsPath(root);
  const existing = readSettings(file);
  if (existing === null || typeof existing === "string") return { file, settings: existing };
  const settings = change(existing);
  writeAtomic(file, formatSettings(settings));
  return { file, settings };
}

/** The `--status` lines for the settings: the standing settings, then the limits. */
export function settingsStatusLines(root: string): string[] {
  const file = settingsPath(root);
  const rel = relative(root, file);
  const s = readSettings(file);
  if (s === null) return [`settings: ${standingLine(NO_STANDING)}`, `limits: no ${rel}`];
  if (typeof s === "string") return [`settings: ${rel} is not usable: ${s}`];
  return [`settings: ${standingLine(s)}`, `limits: ${limitsLine(s)}`];
}

/** Writes `settings` to the settings file, making its folder. */
export function writeSettings(root: string, settings: RunnerSettings): void {
  writeAtomic(settingsPath(root), formatSettings(settings));
}

/**
 * Sets the run keys `ceiling`, `plans` and `skipRetro` that `keys` gives in the settings file, making the file (all
 * defaults) when there is none. An absent (or `undefined`) key keeps the file's value, and `null` clears it: the UI
 * sends only the key the user changed, so a `plans` a merge counted down is never written back. A `plans` set to a new
 * value drops a `stopAfter`, whose `plans` it replaces. The settings the file then holds, or the message naming why
 * they are refused (nothing is written then).
 */
export function setRunKeys(root: string, keys: { ceiling?: number | null | undefined; plans?: number | null | undefined; skipRetro?: boolean | undefined }): RunnerSettings | string {
  const file = settingsPath(root);
  const existing = readSettings(file);
  if (typeof existing === "string") return existing;
  const base: RunnerSettings = existing ?? { ...NO_STANDING, ...NO_RUN_KEYS };
  const skipRetro = keys.skipRetro ?? base.skipRetro;
  const ceiling = keys.ceiling === undefined ? base.ceiling : keys.ceiling;
  const plans = keys.plans === undefined ? base.plans : keys.plans;
  const stopAfter = plans === base.plans ? base.stopAfter : null;
  const checked = parseSettings(formatSettings({ ...base, ceiling, plans, stopAfter, skipRetro }));
  if (typeof checked === "string") return checked;
  writeAtomic(file, formatSettings(checked));
  return checked;
}

/**
 * Sets the standing keys `keys` gives in the settings file, leaving the others, making the file (all defaults) when
 * there is none. The settings the file then holds, or the message naming why they are refused (nothing is written then).
 */
export function setStandingKeys(root: string, keys: Partial<StandingKeys>): RunnerSettings | string {
  const file = settingsPath(root);
  const existing = readSettings(file);
  if (typeof existing === "string") return existing;
  const base: RunnerSettings = existing ?? { ...NO_STANDING, ...NO_RUN_KEYS };
  const given = Object.fromEntries(Object.entries(keys).filter(([k, v]) => k in NO_STANDING && v !== undefined));
  const checked = parseSettings(formatSettings({ ...base, ...given }));
  if (typeof checked === "string") return checked;
  writeAtomic(file, formatSettings(checked));
  return checked;
}

/**
 * One line for the log and `--status`: `ceiling 90%, plans 3 left`, then `, retro skipped`, `, stop asked` (or
 * `, stop after the phase asked`, `, stop after the plan asked`) and `, reload asked` when they are. An unset ceiling
 * shows the run's default when `fallback` gives it, else how the default is made.
 */
export function limitsLine(limits: RunLimits, fallback: number | null = null): string {
  const unset = fallback === null ? `ceiling default (use at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%)` : `ceiling ${fallback}% (default)`;
  const ceiling = limits.ceiling === null ? unset : `ceiling ${limits.ceiling}%`;
  const stopAfter = limits.stopAfter ? `, stop after the ${limits.stopAfter.when} asked` : "";
  return `${ceiling}, plans ${limits.plans === null ? "no cap" : `${limits.plans} left`}${limits.skipRetro ? ", retro skipped" : ""}${limits.stop ? ", stop asked" : ""}${stopAfter}${limits.reload ? ", reload asked" : ""}`;
}

/** One line for the log and `--status`: `planner opus/high (default), checker fable/high (default), phase price 2, parallel 1 (default)`. */
export function standingLine(keys: StandingKeys): string {
  const s = standingOf(keys);
  const dflt = (key: keyof StandingKeys) => (keys[key] === null ? " (default)" : "");
  return `planner ${s.planner.model}/${s.planner.effort}${dflt("planner")}, checker ${s.checker.model}/${s.checker.effort}${dflt("checker")}, phase price ${s.phasePrice}${dflt("phasePrice")}, parallel ${s.parallel}${dflt("parallel")}`;
}
