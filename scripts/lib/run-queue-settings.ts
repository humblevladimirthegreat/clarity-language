// The runner's settings (docs/meta/procedures/queues.md#the-settings): the standing settings (owner, checker, parallel,
// the Fable override, halt on park, the phase cap, the context threshold, the order of new stories), which carry over
// from one launch to the next, and the run keys (the ceiling, the stories left, a reload, skipRetro, the stops at a time
// and after a story, the story to take next, and the transport its agents are launched by). The backlog's store holds them, one row per key; this module is their
// shape, defaults, refusals and the pure changes the store's settings commands make (`runner-settings-commands.ts`).
import { z } from "zod";

import type { Backlog } from "./backlog.ts";
import { STOP_WHENS } from "./runner-api.ts";
import { DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX, DEFAULT_CHECKER, DEFAULT_OWNER, validCeiling, type AgentSetting, type OwnerSetting } from "./run-queue-state.ts";

const STAMP_PARTS = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZoneName: "shortGeneric",
});

/** A log line's time stamp in the machine's local time zone, to the minute, with the zone's generic code: 2026-12-05 10:34 ET. */
export function logStamp(at = new Date()): string {
  const part = Object.fromEntries(STAMP_PARTS.formatToParts(at).map((p) => [p.type, p.value]));
  return `${part["year"]}-${part["month"]}-${part["day"]} ${part["hour"]}:${part["minute"]} ${part["timeZoneName"]}`;
}

/**
 * What `--stop` writes to `stories`: `now` sets it to 0, `after-story` lowers it to the stories under way,
 * and `clear` takes the cap off (null).
 */
export { STOP_WHENS };
export type StopWhen = (typeof STOP_WHENS)[number];

/**
 * The values of the run key `transport`, how the runner starts its agents: `process`, each as a `claude -p` process of
 * its own; `session`, each as a subagent of a driver session, through a launch request (`launch-requests.ts`).
 */
export const TRANSPORTS = ["process", "session"] as const;
export type Transport = (typeof TRANSPORTS)[number];
/** The transport with no `transport` set: `process`, so the runner works unattended with no driver session open. */
export const DEFAULT_TRANSPORT: Transport = "process";

/** The values `parallel` may take: how many stories may be under way at once. */
export const PARALLEL_VALUES = [1, 2, 3, 4, 5] as const;
export type Parallel = (typeof PARALLEL_VALUES)[number];

/** Whether `value` is one of `PARALLEL_VALUES`. */
export function isParallel(value: unknown): value is Parallel {
  return (PARALLEL_VALUES as readonly unknown[]).includes(value);
}

/**
 * The message that refuses `value` as `parallel`, the same from a settings command, `--parallel`, `backlog next` and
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
 * The run keys; null leaves a limit unset (no ceiling means the run's default, `defaultCeiling`; no stories means no cap).
 * `stories` is how many more stories this run may merge, the running ones included: the runner lowers it by one at each
 * merge, 1 lets the running story merge and ends the run there, and 0 stops the run, with nothing recorded (`--stop`
 * writes it). `reload` asks the runner to start itself again on its current code at the next phase or story boundary.
 * `stopAt` (an ISO timestamp with its zone, as `Date.prototype.toISOString` writes it) starts no new story once that
 * moment has come, and `stopAfter` (a story id) starts none once that story is under way; neither ends a slot.
 * `forceNext` (a story id) is the story the next start takes ahead of every other, once it is ready (`pickStory`).
 * `transport` is how each agent the runner starts is launched (`TRANSPORTS`), read at each launch.
 */
export type RunLimits = { ceiling: number | null; stories: number | null; reload: boolean; skipRetro: boolean; stopAt: string | null; stopAfter: string | null; forceNext: string | null; transport: Transport };

/** The runner's standing settings, defaults filled in. The ceiling is the run's, never here. */
export type QueueSettings = {
  /** The phase owner's model, its effort being each story's own `effort`; `DEFAULT_OWNER` through `resolveAgent` when the settings leave it out. */
  owner: OwnerSetting;
  /** The model and effort of the run merger, the auditor and the retro, the agents that go over a run's work; `DEFAULT_CHECKER` through `resolveAgent` when the settings leave it out. */
  checker: AgentSetting;
  /** How many stories may be under way at once, 1 to 5; `DEFAULT_PARALLEL` when the settings leave it out. */
  parallel: Parallel;
  /** Whether `resolveModel` runs each `opus` launch on `fable`; false when the settings leave it out. */
  fableOverride: boolean;
  /** Whether a story that parks ends the run: no new story starts, the others finish, and the runner exits 3; false when the settings leave it out. */
  haltOnPark: boolean;
  /** How many phases a story may run before it parks with its handoff for the user; `DEFAULT_PHASE_CAP` when the settings leave it out. */
  phaseCap: number;
  /** The context size, in tokens, at which the context hook tells a phase owner to hand off; `DEFAULT_CONTEXT_THRESHOLD` when the settings leave it out. */
  contextThreshold: number;
  /**
   * The order in which the runner starts new stories (`rankedNext`): `largest` the most phases first, `widest` the most
   * areas first, each tie in priority order. Null, as when the settings leave it out, is plain priority order.
   */
  prioritize: Prioritize | null;
};

/** The values of the standing key `prioritize` besides null, in the runner UI's order. */
export const PRIORITIZE_ORDERS = ["largest", "widest"] as const;
export type Prioritize = (typeof PRIORITIZE_ORDERS)[number];

/** The standing keys as the store holds them: null uses the default. */
export type StandingKeys = { [K in keyof QueueSettings]: QueueSettings[K] | null };

/** Every key of the settings. */
export type RunnerSettings = StandingKeys & RunLimits;

export const DEFAULT_PARALLEL = 1;
export const DEFAULT_PHASE_CAP = 6;
/** The context hook's own default, 200k tokens: `DEFAULT_THRESHOLD` of `scripts/hooks/count-calls.mjs`, which `context-threshold.mjs` re-exports; `count-calls.test.ts` checks that they agree. */
export const DEFAULT_CONTEXT_THRESHOLD = 200000;
export const NO_STANDING: StandingKeys = { owner: null, checker: null, parallel: null, fableOverride: null, haltOnPark: null, phaseCap: null, contextThreshold: null, prioritize: null };

/** The model a launch runs on: `fable` for `opus` when `fableOverride` is on, `model` otherwise. The only place the swap is spelled. */
export function resolveModel(model: string, settings: { fableOverride: boolean }): string {
  return settings.fableOverride && model === "opus" ? "fable" : model;
}

/** `agent` with its model through `resolveModel`, its effort (a checker's) kept. */
export function resolveAgent<T extends OwnerSetting>(agent: T, settings: { fableOverride: boolean }): T {
  return { ...agent, model: resolveModel(agent.model, settings) };
}

/**
 * The standing settings `keys` set, each left-out one its default. A left-out owner or checker is its default through
 * `resolveAgent`; one the settings set, `opus` included, stays as set.
 */
export function standingOf(keys: StandingKeys): QueueSettings {
  const fableOverride = keys.fableOverride ?? false;
  return {
    owner: keys.owner ?? resolveAgent(DEFAULT_OWNER, { fableOverride }),
    checker: keys.checker ?? resolveAgent(DEFAULT_CHECKER, { fableOverride }),
    parallel: keys.parallel ?? DEFAULT_PARALLEL,
    fableOverride,
    haltOnPark: keys.haltOnPark ?? false,
    phaseCap: keys.phaseCap ?? DEFAULT_PHASE_CAP,
    contextThreshold: keys.contextThreshold ?? DEFAULT_CONTEXT_THRESHOLD,
    prioritize: keys.prioritize,
  };
}

/** The run keys of `settings` alone. */
export function runKeys(settings: RunLimits): RunLimits {
  const { ceiling, stories, reload, skipRetro, stopAt, stopAfter, forceNext, transport } = settings;
  return { ceiling, stories, reload, skipRetro, stopAt, stopAfter, forceNext, transport };
}

/** Run keys with no limit, no reload, no stop, the retro on and the default transport. */
export const NO_RUN_KEYS: RunLimits = { ceiling: null, stories: null, reload: false, skipRetro: false, stopAt: null, stopAfter: null, forceNext: null, transport: DEFAULT_TRANSPORT };

/** A story id, a file name in the backlog's folders: `stopAfter` and `forceNext` hold one. */
export const STORY_ID = /^[a-z0-9][a-z0-9._-]*$/i;

/** Whether `text` is an ISO timestamp with its zone that names a real moment, such as `2026-12-08T18:00:00.000Z`. */
function isIsoTimestamp(text: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(text) && !Number.isNaN(Date.parse(text));
}

/** The standing keys of `settings` alone. */
export function standingKeys(settings: StandingKeys): StandingKeys {
  const { owner, checker, parallel, fableOverride, haltOnPark, phaseCap, contextThreshold, prioritize } = settings;
  return { owner, checker, parallel, fableOverride, haltOnPark, phaseCap, contextThreshold, prioritize };
}

/**
 * The settings `--stop <when>` writes over `settings`: `now` sets `stories` to 0; `after-story` lowers it to the
 * number of stories `underWay`, never raising it (so 0 with none under way); `clear` sets it to null, no cap, and
 * takes off a `stopAfter` too, leaving `stopAt`. Nothing remembers an earlier value.
 */
export function stopLimits<T extends RunLimits>(settings: T, when: StopWhen, underWay = 0): T {
  if (when === "now") return { ...settings, stories: 0 };
  if (when === "clear") return { ...settings, stories: null, stopAfter: null };
  return { ...settings, stories: settings.stories === null ? underWay : Math.min(settings.stories, underWay) };
}

/** A merge counted off `settings`: `stories` one lower. */
export function countedMerge<T extends RunLimits>(settings: T): T {
  return { ...settings, stories: settings.stories === null ? null : Math.max(0, settings.stories - 1) };
}

export function isStopWhen(word: string): word is StopWhen {
  return (STOP_WHENS as readonly string[]).includes(word);
}

/** A `MODEL/EFFORT` word as a model and effort, or null when it is not one: the `checker` setting. */
export function parseAgentSetting(word: string): AgentSetting | null {
  const m = /^([^/\s]+)\/([^/\s]+)$/.exec(word);
  return m ? { model: m[1]!, effort: m[2]! } : null;
}

/** A `MODEL` word as the `owner` setting, or null when it is not one (a `MODEL/EFFORT` word included: a story's `effort` sets the owner's). */
export function parseOwnerSetting(word: string): OwnerSetting | null {
  return /^[^/\s]+$/.test(word) ? { model: word } : null;
}


/** A key that may be left out or null, read as null. */
const orNull = <T extends z.ZodType>(schema: T) => schema.nullish().transform((v) => v ?? null);
/** A run flag that may be left out or null, read as false. */
const flag = z.boolean().nullish().transform((v) => v ?? false);
const agentSchema = z.object({ model: z.string().min(1), effort: z.string().min(1) });
/** The `owner` setting: a model. An effort an older runner stored beside it is dropped, so the old value reads as its model. */
const ownerSchema = z.object({ model: z.string().min(1) });

/**
 * Every key of the settings, each as the store keeps it in a row of its own. A missing or null key reads as null (a
 * standing key's default, an unset limit), `reload` and `skipRetro` as false, `transport` as `DEFAULT_TRANSPORT`; an unknown key is dropped, so the old
 * settings file's keys an older runner wrote are left behind at its import. `parseSettingsValue` names a refused key
 * with `SETTINGS_REFUSALS`.
 */
export const settingsSchema = z.object({
  owner: orNull(ownerSchema),
  checker: orNull(agentSchema),
  parallel: orNull(z.literal(PARALLEL_VALUES)),
  fableOverride: orNull(z.boolean()),
  haltOnPark: orNull(z.boolean()),
  phaseCap: orNull(z.number().int().min(1)),
  contextThreshold: orNull(z.number().int().positive()),
  prioritize: orNull(z.enum(PRIORITIZE_ORDERS)),
  ceiling: orNull(z.number().refine(validCeiling)),
  stories: orNull(z.number().int().min(0)),
  reload: flag,
  skipRetro: flag,
  stopAt: orNull(z.string().refine(isIsoTimestamp)),
  stopAfter: orNull(z.string().regex(STORY_ID)),
  forceNext: orNull(z.string().regex(STORY_ID)),
  transport: z.enum(TRANSPORTS).nullish().transform((v) => v ?? DEFAULT_TRANSPORT),
});

/** A key of the settings. */
export type SettingKey = keyof z.infer<typeof settingsSchema>;
/** Every key of the settings, in the schema's order. */
export const SETTING_KEYS = Object.keys(settingsSchema.shape) as SettingKey[];

/** Whether `key` is a key of the settings. */
export function isSettingKey(key: string): key is SettingKey {
  return Object.hasOwn(settingsSchema.shape, key);
}

/** The message that refuses each key of the settings, given the value it was given. */
const SETTINGS_REFUSALS: Record<SettingKey, (value: unknown) => string> = {
  owner: () => 'owner must be null or { "model": … }',
  checker: () => 'checker must be null or { "model": …, "effort": … }',
  parallel: parallelRefusal,
  fableOverride: () => "fableOverride must be null, true or false",
  haltOnPark: () => "haltOnPark must be null, true or false",
  phaseCap: () => "phaseCap must be null or a whole number, at least 1",
  contextThreshold: () => "contextThreshold must be null or a whole number of tokens above 0",
  prioritize: () => `prioritize must be null, ${PRIORITIZE_ORDERS.map((o) => `"${o}"`).join(" or ")}`,
  ceiling: () => "ceiling must be null or a percentage above 0 and at most 100",
  stories: () => "stories must be null or a whole number, at least 0",
  reload: () => "reload must be true or false",
  skipRetro: () => "skipRetro must be true or false",
  stopAt: () => "stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z",
  stopAfter: () => "stopAfter must be null or a story id",
  forceNext: () => "forceNext must be null or a story id",
  transport: () => `transport must be null, ${TRANSPORTS.map((t) => `"${t}"`).join(" or ")}`,
};

/**
 * The settings the old settings file's text holds (`settingsSchema`), or a message naming what is wrong with it: the first
 * refused key's, in the schema's key order; only the store's upgrade reads such a text (`runner-settings-import.ts`). Settings with neither `ceiling` nor `stories` are usable too: they read as the run's default ceiling and no `stories` cap.
 */
export function parseSettings(text: string): RunnerSettings | string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
    // fallback: user input; the parse error is the message its callers log or refuse the launch with
  } catch (e) {
    return `not JSON (${(e as Error).message})`;
  }
  return parseSettingsValue(raw);
}

/**
 * The settings an object holds (`settingsSchema`), or the message naming the first refused key's problem, in the
 * schema's key order: what the store checks every settings command's result with.
 */
export function parseSettingsValue(raw: unknown): RunnerSettings | string {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return "not a JSON object";
  const parsed = settingsSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const key = parsed.error.issues[0]!.path[0] as SettingKey;
  return SETTINGS_REFUSALS[key]((raw as Record<string, unknown>)[key]);
}

/** One stored setting's value parsed by its key, as the store reads a row; throws on a key that is none or a value it refuses. */
export function parseSetting(key: string, value: unknown): unknown {
  if (!isSettingKey(key)) throw new Error(`${JSON.stringify(key)} is not a key of the runner's settings`);
  const parsed = settingsSchema.shape[key].safeParse(value);
  if (!parsed.success) throw new Error(SETTINGS_REFUSALS[key](value));
  return parsed.data;
}

/**
 * What a launch's flags set: the run keys' `--ceiling`, `--stories`, `--skip-retro` and `--transport`, and the standing keys'
 * `--parallel`, `--owner`, `--checker` and `--fable-override` / `--no-fable-override`.
 */
export type LaunchFlags = {
  ceiling?: number | undefined;
  stories?: number | undefined;
  skipRetro?: boolean | undefined;
  transport?: Transport | undefined;
  parallel?: Parallel | undefined;
  owner?: OwnerSetting | undefined;
  checker?: AgentSetting | undefined;
  fableOverride?: boolean | undefined;
};

/**
 * The settings a launch writes. Each standing flag sets its own key; the others stand. `--ceiling` or `--stories`
 * replaces the ceiling, `stories` and `skipRetro`, so a limit not passed is unset, and keeps the stored `stopAt`,
 * `stopAfter` and `forceNext` (`clearedStops` takes off the ones that no longer apply); with neither, the stored limits stand, except that a
 * `stories` of 0 becomes null (no cap) in any launch but the one a reload makes, where a stop asked for before the
 * reload still stands. Either way the reload is cleared. `skipRetro` is set by `--skip-retro`, and `transport` by
 * `--transport`; otherwise a fresh start clears each (to false, and to `DEFAULT_TRANSPORT`), and a `--resume` or a
 * reload keeps the stored one. Null when there is no limit to run with.
 */
export function launchSettings(existing: RunnerSettings | null, flags: LaunchFlags, reloaded = false, resumed = false): RunnerSettings | null {
  const standing: StandingKeys = {
    owner: flags.owner ?? existing?.owner ?? null,
    checker: flags.checker ?? existing?.checker ?? null,
    parallel: flags.parallel ?? existing?.parallel ?? null,
    fableOverride: flags.fableOverride ?? existing?.fableOverride ?? null,
    haltOnPark: existing?.haltOnPark ?? null,
    phaseCap: existing?.phaseCap ?? null,
    contextThreshold: existing?.contextThreshold ?? null,
    prioritize: existing?.prioritize ?? null,
  };
  const skipRetro = !!flags.skipRetro || ((reloaded || resumed) && !!existing?.skipRetro);
  const transport = flags.transport ?? ((reloaded || resumed) && existing ? existing.transport : DEFAULT_TRANSPORT);
  const stops = { stopAt: existing?.stopAt ?? null, stopAfter: existing?.stopAfter ?? null, forceNext: existing?.forceNext ?? null };
  if (flags.ceiling !== undefined || flags.stories !== undefined) return { ...standing, ...NO_RUN_KEYS, ceiling: flags.ceiling ?? null, stories: flags.stories ?? null, skipRetro, transport, ...stops };
  if (!existing) return null;
  // A reload keeps a stop (stories 0); any other launch takes it back.
  const limits = reloaded || existing.stories !== 0 ? runKeys(existing) : { ...runKeys(existing), stories: null };
  return { ...standing, ...limits, reload: false, skipRetro, transport };
}

/** Where a story stands for a launch's clearing: `done`, `open` (any other status), or `missing` (no story file). */
export type StoryStanding = "done" | "open" | "missing";

/** Where story `id` stands in `backlog`: a story file that does not parse is still open. */
export function storyStanding(backlog: Backlog, id: string): StoryStanding {
  const story = backlog.stories.find((s) => s.id === id);
  return story ? (story.status === "done" ? "done" : "open") : backlog.unparsed.includes(id) ? "open" : "missing";
}

/**
 * The stops a launch clears from `limits`, the settings `launchSettings` gave, with a log note for each: a launch
 * other than a reload's clears a `stopAt` at or before `now` and a `stopAfter` whose story is `done`; any launch, a
 * reload's included, clears a `stopAfter` that names no story file, and a `forceNext` whose story is `done` or has no file.
 */
export function clearedStops<T extends RunLimits>(limits: T, opts: { now: Date; reloaded: boolean; storyStatus: (id: string) => StoryStanding }): { limits: T; notes: string[] } {
  const notes: string[] = [];
  let out = limits;
  if (out.stopAt !== null && !opts.reloaded && Date.parse(out.stopAt) <= opts.now.getTime()) {
    notes.push(`stop at ${logStamp(new Date(out.stopAt))} had passed; this launch cleared it`);
    out = { ...out, stopAt: null };
  }
  if (out.stopAfter !== null) {
    const status = opts.storyStatus(out.stopAfter);
    if (status === "missing") notes.push(`stop after ${out.stopAfter} names no story; this launch cleared it`);
    else if (status === "done" && !opts.reloaded) notes.push(`stop after ${out.stopAfter}: the story is done; this launch cleared it`);
    if (status === "missing" || (status === "done" && !opts.reloaded)) out = { ...out, stopAfter: null };
  }
  if (out.forceNext !== null) {
    const status = opts.storyStatus(out.forceNext);
    if (status !== "open") {
      notes.push(`force next ${out.forceNext}${status === "done" ? ": the story is done" : " names no story"}; this launch cleared it`);
      out = { ...out, forceNext: null };
    }
  }
  return { limits: out, notes };
}

/** The phase cap `settings` give: its `phaseCap`, else the default, as when the store holds no settings. */
export function phaseCapOf(settings: RunnerSettings | null): number {
  return settings?.phaseCap ?? DEFAULT_PHASE_CAP;
}

/**
 * One line for the log and `--status`: `ceiling 90%, stories 3 left`, then `, retro skipped`, `, reload asked`,
 * `, stop at <logStamp>`, `, stop after <id>`, `, force next <id>` and `, transport session` when they are. An unset ceiling shows the run's default when `fallback` gives it, else how the default is made.
 */
export function limitsLine(limits: RunLimits, fallback: number | null = null): string {
  const unset = fallback === null ? `ceiling default (use at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%)` : `ceiling ${fallback}% (default)`;
  const ceiling = limits.ceiling === null ? unset : `ceiling ${limits.ceiling}%`;
  return `${ceiling}, stories ${limits.stories === null ? "no cap" : `${limits.stories} left`}${limits.skipRetro ? ", retro skipped" : ""}${limits.reload ? ", reload asked" : ""}${limits.stopAt !== null ? `, stop at ${logStamp(new Date(limits.stopAt))}` : ""}${limits.stopAfter !== null ? `, stop after ${limits.stopAfter}` : ""}${limits.forceNext !== null ? `, force next ${limits.forceNext}` : ""}${limits.transport !== DEFAULT_TRANSPORT ? `, transport ${limits.transport}` : ""}`;
}

/**
 * One line for the log and `--status`: `owner opus (default), checker opus/high (default), parallel 1 (default),
 * phaseCap 6 (default), contextThreshold 200000 (default)`. The owner (a model) and checker show resolved, each followed by
 * ` (fableOverride)` when the override changed its model (before any ` (default)`), and `, fableOverride on`,
 * `, haltOnPark on` and `, prioritize largest` end the line when those keys are set.
 */
export function standingLine(keys: StandingKeys): string {
  const s = standingOf(keys);
  const dflt = (key: keyof StandingKeys) => (keys[key] === null ? " (default)" : "");
  const swapped = (key: "owner" | "checker", base: OwnerSetting) => (s[key].model !== base.model ? " (fableOverride)" : "");
  const agent = (key: "owner" | "checker", word: string, base: OwnerSetting) => `${key} ${word}${swapped(key, keys[key] ?? base)}${dflt(key)}`;
  const counts = `phaseCap ${s.phaseCap}${dflt("phaseCap")}, contextThreshold ${s.contextThreshold}${dflt("contextThreshold")}`;
  return `${agent("owner", s.owner.model, DEFAULT_OWNER)}, ${agent("checker", `${s.checker.model}/${s.checker.effort}`, DEFAULT_CHECKER)}, parallel ${s.parallel}${dflt("parallel")}, ${counts}${s.fableOverride ? ", fableOverride on" : ""}${s.haltOnPark ? ", haltOnPark on" : ""}${s.prioritize !== null ? `, prioritize ${s.prioritize}` : ""}`;
}
