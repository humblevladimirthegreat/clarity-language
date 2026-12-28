// The runner's settings (docs/meta/procedures/queues.md#the-settings): the standing settings (parallel,
// the model overrides, halt on park, the automatic reload, the phase cap, the context threshold, the order of new stories, the focus epic), which carry over
// from one launch to the next, and the run keys (the ceiling, the stories left, a reload, skipRetro, the stops at a time
// and after a story, the story to take next, the transport its agents are launched by, and an end at once of the steps a lowered parallel owes). The backlog's store holds them, one row per key; this module is their
// shape, defaults, refusals and the pure changes the store's settings commands make (`runner-settings-commands.ts`).
import { z } from "zod";

import type { Backlog } from "./backlog.ts";
import { TRANSPORTS, type Transport } from "./full-runs-line.ts";
import { ALIASES, FABLE_OVERRIDE_MAP, isAlias, isModelName } from "./models/names.ts";
import { STOP_WHENS } from "./runner-api.ts";
import { DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX, validCeiling } from "./run-queue-state.ts";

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
 * What `--stop` writes to `stories`: `now` sets it to 0, `after-story` lowers it to the stories under way (or raises a 0),
 * and `clear` takes the cap off (null).
 */
export { STOP_WHENS };
export type StopWhen = (typeof STOP_WHENS)[number];

/** The values of the run key `transport`, how the runner starts its agents (`TRANSPORTS` of full-runs-line.ts). */
export { TRANSPORTS };
export type { Transport };
/** The transport with no `transport` set: `session`, each agent a subagent of the driver session (driver-session.md#the-driver-session). */
export const DEFAULT_TRANSPORT: Transport = "session";

/** The values `parallel` may take: how many stories may be under way at once; at 0 the runner starts none and stays up (queues.md#standing-keys). */
export const PARALLEL_VALUES = [0, 1, 2, 3, 4, 5] as const;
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
  return `parallel must be 0, 1, 2, 3, 4 or 5, not ${value === undefined ? "nothing" : JSON.stringify(value)}`;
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
 * `transport` is how each agent the runner starts is launched (`TRANSPORTS`), read at each launch. `parallelNow`
 * (`--parallel N --now`, **Pause all now**) asks the runner to end at once the steps of the stories a lowered
 * `parallel` owes (slots.md#slots); the runner clears it once it has ended them, and every launch clears it.
 */
export type RunLimits = { ceiling: number | null; stories: number | null; reload: boolean; skipRetro: boolean; stopAt: string | null; stopAfter: string | null; forceNext: string | null; transport: Transport; parallelNow: boolean };

/** The runner's standing settings, defaults filled in. The ceiling is the run's, never here. */
export type QueueSettings = {
  /** How many stories may be under way at once, 0 to 5; `DEFAULT_PARALLEL` when the settings leave it out. */
  parallel: Parallel;
  /**
   * The model overrides (`resolveModel`): each alias the map names runs on the alias it maps to, after a tier resolves;
   * `{}` when the settings leave it out.
   */
  modelOverrides: ModelOverrides;
  /** Whether a story that parks ends the run: no new story starts, the others finish, and the runner exits 3; false when the settings leave it out. */
  haltOnPark: boolean;
  /** Whether a change to the runner's own code on `main` since its launch reloads it as `reload` does (`QueueRun.codeChanged`); false when the settings leave it out. */
  autoReload: boolean;
  /** How many phases a story may run before it parks with its handoff for the user; `DEFAULT_PHASE_CAP` when the settings leave it out. */
  phaseCap: number;
  /**
   * The context size, in thousands of tokens (`300` is 300k), at which the context hook tells a phase owner to hand
   * off, from `MIN_CONTEXT_THRESHOLD` to `MAX_CONTEXT_THRESHOLD`; `DEFAULT_CONTEXT_THRESHOLD` when the settings leave it
   * out. `contextTokens` turns it into the tokens a launch carries.
   */
  contextThreshold: number;
  /**
   * The order in which the runner starts new stories (`rankedNext`): `largest` the most phases first, `widest` the most
   * areas first, `blocking` the most open stories waiting on it first, with the area preference skipped (`pickStory`),
   * each tie in priority order. Null, as when the settings leave it out, is plain priority order.
   */
  prioritize: Prioritize | null;
  /**
   * The focus epic (an epic's file name, `my-epic.md`): a free slot takes a ready story of it before any other
   * new story (`pickStory`). Null, as when the settings leave it out, is no focus.
   */
  focusEpic: string | null;
  /**
   * How many stories the runner keeps in the cloud (cloud-runs.md), from 0 to `MAX_CLOUD_CAP`: while fewer are there, it
   * launches a ready cloud-safe story before it fills a local slot, and a local slot passes the cloud-safe ones over
   * (`pickStory`). 0, as when the settings leave it out, launches none.
   */
  cloudCap: number;
};

/** The values of the standing key `prioritize` besides null, in the runner UI's order. */
export const PRIORITIZE_ORDERS = ["largest", "widest", "blocking"] as const;
export type Prioritize = (typeof PRIORITIZE_ORDERS)[number];

/** The standing keys as the store holds them: null uses the default. */
export type StandingKeys = { [K in keyof QueueSettings]: QueueSettings[K] | null };

/** Every key of the settings. */
export type RunnerSettings = StandingKeys & RunLimits;

export const DEFAULT_PARALLEL = 1;
export const DEFAULT_PHASE_CAP = 6;
/** The context hook's own default in thousands of tokens, 300k: `DEFAULT_THRESHOLD` of `runner/src/hooks/count-calls.mjs`, which `context-threshold.mjs` re-exports; `count-calls.test.ts` checks that they agree. */
export const DEFAULT_CONTEXT_THRESHOLD = 300;
/** The least and the most `contextThreshold` the settings take, in thousands of tokens. */
export const MIN_CONTEXT_THRESHOLD = 50;
export const MAX_CONTEXT_THRESHOLD = 1000;

/** The tokens of a `contextThreshold` of `thousands`: what a launch carries (`PHASE_OWNER_CONTEXT`, the launch request). */
export function contextTokens(thousands: number): number {
  return thousands * 1000;
}

/**
 * The most `cloudCap` the settings take: a third of the routine's 30 fires an hour (cloud-runs.md#limits), so a full
 * cap's launches and the `--again`s of its stories stay beneath that.
 */
export const MAX_CLOUD_CAP = 10;

/**
 * The message that refuses `value` as `cloudCap`, the same from a settings command, `--cloud-cap` and the runner UI;
 * the value shows as JSON, a missing one as `nothing`.
 */
export function cloudCapRefusal(value: unknown): string {
  return `cloudCap must be null or a whole number from 0 to ${MAX_CLOUD_CAP}, not ${value === undefined ? "nothing" : JSON.stringify(value)}`;
}

/** Whether `value` is a `cloudCap` the settings take: a whole number from 0 to `MAX_CLOUD_CAP`. */
export function isCloudCap(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_CLOUD_CAP;
}

export const NO_STANDING: StandingKeys = { parallel: null, modelOverrides: null, haltOnPark: null, autoReload: null, phaseCap: null, contextThreshold: null, prioritize: null, focusEpic: null, cloudCap: null };

/** The model overrides: an alias to the alias it runs on (`resolveModel`), both aliases of the registry. */
export type ModelOverrides = Readonly<Record<string, string>>;

/** One edit a launch's flags make to `modelOverrides`: `--model-override FROM=TO` sets `from` to `to`, `--no-model-override FROM` (`to` null) drops it. */
export type ModelOverrideEdit = { from: string; to: string | null };

/** The environment variable that carries the map to a `-p` phase owner, whose hook (`runner/src/hooks/model-override.mjs`) reads it: `FROM=TO` pairs joined by `,`. */
export const MODEL_OVERRIDES_ENV = "MODEL_OVERRIDES";

/** What refuses `from` → `to` as a pair of `modelOverrides`, or null for a pair it takes: two aliases of the registry that differ, never a tier. */
export function modelOverrideRefusal(from: string, to: string): string | null {
  const bad = [from, to].filter((name) => !isAlias(name));
  if (bad.length) return `a model override maps an alias to an alias, and ${bad.map((n) => JSON.stringify(n)).join(" and ")} ${bad.length === 1 ? "is" : "are"} none; the aliases are ${ALIASES.join(", ")}`;
  return from === to ? `a model override maps an alias to another, not ${from} to itself` : null;
}

/** `FROM=TO` (`--model-override`, the runner UI's field) as a pair, or the refusal naming what is wrong with it. */
export function parseModelOverride(text: string): { from: string; to: string } | string {
  const m = /^([^=\s]+)=([^=\s]+)$/.exec(text.trim());
  if (!m) return `a model override is FROM=TO, two aliases, such as ${modelOverridesText(FABLE_OVERRIDE_MAP)}, not ${JSON.stringify(text)}`;
  return modelOverrideRefusal(m[1]!, m[2]!) ?? { from: m[1]!, to: m[2]! };
}

/** `map` as `FROM=TO` pairs in its order, joined by `sep`: a space in the status line and the runner UI's field, `,` in `MODEL_OVERRIDES`. */
export function modelOverridesText(map: ModelOverrides, sep = " "): string {
  return Object.entries(map)
    .map(([from, to]) => `${from}=${to}`)
    .join(sep);
}

/** The environment a `-p` phase owner gets for `map`: `MODEL_OVERRIDES` set to its pairs, or nothing for an empty map. */
export function modelOverridesEnv(map: ModelOverrides): Record<string, string> {
  return Object.keys(map).length ? { [MODEL_OVERRIDES_ENV]: modelOverridesText(map, ",") } : {};
}

/** The map `edits` make over `map`, in order: a set replaces its alias's pair, a drop takes it out. */
export function editedOverrides(map: ModelOverrides, edits: readonly ModelOverrideEdit[]): ModelOverrides {
  const out: Record<string, string> = { ...map };
  for (const { from, to } of edits) {
    if (to === null) delete out[from];
    else out[from] = to;
  }
  return out;
}

/** The settings a launch's model resolves through: their `modelOverrides`, null or left out for none. */
export type OverrideSettings = { readonly modelOverrides?: ModelOverrides | null | undefined };

/** The map `settings` resolve through: their `modelOverrides`, `{}` for none. */
export function overridesOf(settings: OverrideSettings): ModelOverrides {
  return settings.modelOverrides ?? {};
}

/** The standing settings `keys` set, each left-out one its default. */
export function standingOf(keys: StandingKeys): QueueSettings {
  return {
    parallel: keys.parallel ?? DEFAULT_PARALLEL,
    modelOverrides: overridesOf(keys),
    haltOnPark: keys.haltOnPark ?? false,
    autoReload: keys.autoReload ?? false,
    phaseCap: keys.phaseCap ?? DEFAULT_PHASE_CAP,
    contextThreshold: keys.contextThreshold ?? DEFAULT_CONTEXT_THRESHOLD,
    prioritize: keys.prioritize,
    focusEpic: keys.focusEpic,
    cloudCap: keys.cloudCap ?? 0,
  };
}

/** The run keys of `settings` alone. */
export function runKeys(settings: RunLimits): RunLimits {
  const { ceiling, stories, reload, skipRetro, stopAt, stopAfter, forceNext, transport, parallelNow } = settings;
  return { ceiling, stories, reload, skipRetro, stopAt, stopAfter, forceNext, transport, parallelNow };
}

/** Run keys with no limit, no reload, no stop, the retro on, the default transport and no end at once asked. */
export const NO_RUN_KEYS: RunLimits = { ceiling: null, stories: null, reload: false, skipRetro: false, stopAt: null, stopAfter: null, forceNext: null, transport: DEFAULT_TRANSPORT, parallelNow: false };

/** A story id, a file name in the backlog's folders: `stopAfter` and `forceNext` hold one. */
export const STORY_ID = /^[a-z0-9][a-z0-9._-]*$/i;

/** An epic's file name, `.md` included (`epicFile`): `focusEpic` holds one. */
export const EPIC_FILE = /^[a-z0-9][a-z0-9._-]*\.md$/i;

/** Whether `text` is an ISO timestamp with its zone that names a real moment, such as `2026-12-08T18:00:00.000Z`. */
function isIsoTimestamp(text: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(text) && !Number.isNaN(Date.parse(text));
}

/** The standing keys of `settings` alone. */
export function standingKeys(settings: StandingKeys): StandingKeys {
  const { parallel, modelOverrides, haltOnPark, autoReload, phaseCap, contextThreshold, prioritize, focusEpic, cloudCap } = settings;
  return { parallel, modelOverrides, haltOnPark, autoReload, phaseCap, contextThreshold, prioritize, focusEpic, cloudCap };
}

/**
 * The settings `--stop <when>` writes over `settings`: `now` sets `stories` to 0; `after-story` lowers it to the
 * number of stories `underWay`, never raising it (so 0 with none under way), but for a 0, a stop now's, which it
 * raises, so a stop after story replaces a stop now; `clear` sets it to null, no cap, and
 * takes off a `stopAfter` too, leaving `stopAt`. Nothing remembers an earlier value.
 */
export function stopLimits<T extends RunLimits>(settings: T, when: StopWhen, underWay = 0): T {
  if (when === "now") return { ...settings, stories: 0 };
  if (when === "clear") return { ...settings, stories: null, stopAfter: null };
  return { ...settings, stories: settings.stories === null || settings.stories === 0 ? underWay : Math.min(settings.stories, underWay) };
}

/** A merge counted off `settings`: `stories` one lower. */
export function countedMerge<T extends RunLimits>(settings: T): T {
  return { ...settings, stories: settings.stories === null ? null : Math.max(0, settings.stories - 1) };
}

export function isStopWhen(word: string): word is StopWhen {
  return (STOP_WHENS as readonly string[]).includes(word);
}

/**
 * Whether `word` is a model word: a tier or an alias of the registry (`MODEL_NAMES`), each one word with no `/` (a
 * story's `model`, `backlog new --model`, `conduct --model`).
 */
export function isModelWord(word: string): boolean {
  return isModelName(word);
}

/** The message that refuses `value` as `modelOverrides`: its first pair's problem, or the shape it must have. */
function modelOverridesRefusal(value: unknown): string {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    for (const [from, to] of Object.entries(value)) {
      const refusal = typeof to === "string" ? modelOverrideRefusal(from, to) : `a model override maps an alias to an alias, not ${from} to ${JSON.stringify(to)}`;
      if (refusal) return `modelOverrides must be null or a map from alias to alias: ${refusal}`;
    }
  }
  return `modelOverrides must be null or a map from alias to alias, such as {"${Object.keys(FABLE_OVERRIDE_MAP)[0]}":"${Object.values(FABLE_OVERRIDE_MAP)[0]}"}`;
}


/** A key that may be left out or null, read as null. */
const orNull = <T extends z.ZodType>(schema: T) => schema.nullish().transform((v) => v ?? null);
/** A run flag that may be left out or null, read as false. */
const flag = z.boolean().nullish().transform((v) => v ?? false);

/**
 * Every key of the settings, each as the store keeps it in a row of its own. A missing or null key reads as null (a
 * standing key's default, an unset limit), `reload`, `skipRetro` and `parallelNow` as false, `transport` as `DEFAULT_TRANSPORT`; an unknown key is dropped, so the old
 * settings file's keys an older runner wrote are left behind at its import. `parseSettingsValue` names a refused key
 * with `SETTINGS_REFUSALS`.
 */
export const settingsSchema = z.object({
  parallel: orNull(z.literal(PARALLEL_VALUES)),
  modelOverrides: orNull(z.record(z.string(), z.string()).refine((map) => Object.entries(map).every(([from, to]) => modelOverrideRefusal(from, to) === null))),
  haltOnPark: orNull(z.boolean()),
  autoReload: orNull(z.boolean()),
  phaseCap: orNull(z.number().int().min(1)),
  contextThreshold: orNull(z.number().int().min(MIN_CONTEXT_THRESHOLD).max(MAX_CONTEXT_THRESHOLD)),
  prioritize: orNull(z.enum(PRIORITIZE_ORDERS)),
  focusEpic: orNull(z.string().regex(EPIC_FILE)),
  cloudCap: orNull(z.number().int().min(0).max(MAX_CLOUD_CAP)),
  ceiling: orNull(z.number().refine(validCeiling)),
  stories: orNull(z.number().int().min(0)),
  reload: flag,
  skipRetro: flag,
  stopAt: orNull(z.string().refine(isIsoTimestamp)),
  stopAfter: orNull(z.string().regex(STORY_ID)),
  forceNext: orNull(z.string().regex(STORY_ID)),
  transport: z.enum(TRANSPORTS).nullish().transform((v) => v ?? DEFAULT_TRANSPORT),
  parallelNow: flag,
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
  parallel: parallelRefusal,
  modelOverrides: modelOverridesRefusal,
  haltOnPark: () => "haltOnPark must be null, true or false",
  autoReload: () => "autoReload must be null, true or false",
  phaseCap: () => "phaseCap must be null or a whole number, at least 1",
  contextThreshold: () => `contextThreshold must be null or a whole number of thousands of tokens, from ${MIN_CONTEXT_THRESHOLD} to ${MAX_CONTEXT_THRESHOLD}`,
  prioritize: () => `prioritize must be null, ${PRIORITIZE_ORDERS.slice(0, -1).map((o) => `"${o}"`).join(", ")} or "${PRIORITIZE_ORDERS.at(-1)}"`,
  focusEpic: () => "focusEpic must be null or an epic's file name, such as my-epic.md",
  cloudCap: cloudCapRefusal,
  ceiling: () => "ceiling must be null or a percentage above 0 and at most 100",
  stories: () => "stories must be null or a whole number, at least 0",
  reload: () => "reload must be true or false",
  skipRetro: () => "skipRetro must be true or false",
  stopAt: () => "stopAt must be null or an ISO timestamp, such as 2026-12-08T18:00:00.000Z",
  stopAfter: () => "stopAfter must be null or a story id",
  forceNext: () => "forceNext must be null or a story id",
  transport: () => `transport must be null, ${TRANSPORTS.map((t) => `"${t}"`).join(" or ")}`,
  parallelNow: () => "parallelNow must be true or false",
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
  const rows = withOldOverride(raw as Record<string, unknown>);
  if (typeof rows === "string") return rows;
  const parsed = settingsSchema.safeParse(rows);
  if (parsed.success) return parsed.data;
  const key = parsed.error.issues[0]!.path[0] as SettingKey;
  return SETTINGS_REFUSALS[key](rows[key]);
}

/**
 * The row a store from before `modelOverrides` may still hold, `true` for `FABLE_OVERRIDE_MAP`. The store parses it by
 * key (`parseSetting`) and the settings read it (`withOldOverride`); it is no key of the settings, so the next write's
 * rows leave it out and the store deletes it.
 */
const OLD_OVERRIDE_KEY = "fableOverride";
const OLD_OVERRIDE_REFUSAL = `${OLD_OVERRIDE_KEY} must be null, true or false`;

/** `rows` with the old row read: `true` as `FABLE_OVERRIDE_MAP` unless `modelOverrides` is set, `false` or null as none; its refusal for any other value. */
function withOldOverride(rows: Record<string, unknown>): Record<string, unknown> | string {
  if (!Object.hasOwn(rows, OLD_OVERRIDE_KEY)) return rows;
  const { [OLD_OVERRIDE_KEY]: old, ...rest } = rows;
  if (old !== null && old !== undefined && typeof old !== "boolean") return OLD_OVERRIDE_REFUSAL;
  const set = rest["modelOverrides"] !== null && rest["modelOverrides"] !== undefined;
  return old === true && !set ? { ...rest, modelOverrides: FABLE_OVERRIDE_MAP } : rest;
}

/**
 * One stored setting's value parsed by its key, as the store reads a row, the old row `fableOverride` (`OLD_OVERRIDE_KEY`)
 * included; throws on a key that is none or a value it refuses.
 */
export function parseSetting(key: string, value: unknown): unknown {
  if (key === OLD_OVERRIDE_KEY) {
    if (value === null || typeof value === "boolean") return value;
    throw new Error(OLD_OVERRIDE_REFUSAL);
  }
  if (!isSettingKey(key)) throw new Error(`${JSON.stringify(key)} is not a key of the runner's settings`);
  const parsed = settingsSchema.shape[key].safeParse(value);
  if (!parsed.success) throw new Error(SETTINGS_REFUSALS[key](value));
  return parsed.data;
}

/**
 * What a launch's flags set: the run keys' `--ceiling`, `--stories`, `--skip-retro` and `--transport`, and the standing keys'
 * `--parallel`, and `--model-override FROM=TO` / `--no-model-override FROM` (`modelOverrides`, the edits in
 * command-line order).
 */
export type LaunchFlags = {
  ceiling?: number | undefined;
  stories?: number | undefined;
  skipRetro?: boolean | undefined;
  transport?: Transport | undefined;
  parallel?: Parallel | undefined;
  modelOverrides?: readonly ModelOverrideEdit[] | undefined;
};

/** The stored map after a launch's `edits` over `existing`'s: null (the default, none) for an empty one; with no edits, the stored one stands. */
function launchOverrides(existing: ModelOverrides | null | undefined, edits: readonly ModelOverrideEdit[] | undefined): ModelOverrides | null {
  if (!edits?.length) return existing ?? null;
  const map = editedOverrides(existing ?? {}, edits);
  return Object.keys(map).length ? map : null;
}

/**
 * The settings a launch writes. Each standing flag sets its own key; the others stand. `--ceiling` or `--stories`
 * replaces the ceiling, `stories` and `skipRetro`, so a limit not passed is unset, and keeps the stored `stopAt`,
 * `stopAfter` and `forceNext` (`clearedStops` takes off the ones that no longer apply); with neither, the stored limits stand, except that a
 * `stories` of 0 becomes null (no cap) in any launch but the one a reload makes, where a stop asked for before the
 * reload still stands. Either way the reload and `parallelNow` are cleared, since no step of this launch is under way to end. `skipRetro` is set by `--skip-retro`, and `transport` by
 * `--transport`; otherwise a fresh start clears each (to false, and to `DEFAULT_TRANSPORT`), and a `--resume` or a
 * reload keeps the stored one. Null when there is no limit to run with.
 */
export function launchSettings(existing: RunnerSettings | null, flags: LaunchFlags, reloaded = false, resumed = false): RunnerSettings | null {
  const standing: StandingKeys = {
    parallel: flags.parallel ?? existing?.parallel ?? null,
    modelOverrides: launchOverrides(existing?.modelOverrides, flags.modelOverrides),
    haltOnPark: existing?.haltOnPark ?? null,
    autoReload: existing?.autoReload ?? null,
    phaseCap: existing?.phaseCap ?? null,
    contextThreshold: existing?.contextThreshold ?? null,
    prioritize: existing?.prioritize ?? null,
    focusEpic: existing?.focusEpic ?? null,
    cloudCap: existing?.cloudCap ?? null,
  };
  const skipRetro = !!flags.skipRetro || ((reloaded || resumed) && !!existing?.skipRetro);
  const transport = flags.transport ?? ((reloaded || resumed) && existing ? existing.transport : DEFAULT_TRANSPORT);
  const stops = { stopAt: existing?.stopAt ?? null, stopAfter: existing?.stopAfter ?? null, forceNext: existing?.forceNext ?? null };
  if (flags.ceiling !== undefined || flags.stories !== undefined) return { ...standing, ...NO_RUN_KEYS, ceiling: flags.ceiling ?? null, stories: flags.stories ?? null, skipRetro, transport, ...stops };
  if (!existing) return null;
  // A reload keeps a stop (stories 0); any other launch takes it back.
  const limits = reloaded || existing.stories !== 0 ? runKeys(existing) : { ...runKeys(existing), stories: null };
  return { ...standing, ...limits, reload: false, parallelNow: false, skipRetro, transport };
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
 * `, stop at <logStamp>`, `, stop after <id>`, `, force next <id>`, `, transport process` and `, parallel now asked` when they are. An unset ceiling shows the run's default when `fallback` gives it, else how the default is made.
 */
export function limitsLine(limits: RunLimits, fallback: number | null = null): string {
  const unset = fallback === null ? `ceiling default (use at launch + ${DEFAULT_CEILING_HEADROOM}, at most ${DEFAULT_CEILING_MAX}%)` : `ceiling ${fallback}% (default)`;
  const ceiling = limits.ceiling === null ? unset : `ceiling ${limits.ceiling}%`;
  return `${ceiling}, stories ${limits.stories === null ? "no cap" : `${limits.stories} left`}${limits.skipRetro ? ", retro skipped" : ""}${limits.reload ? ", reload asked" : ""}${limits.stopAt !== null ? `, stop at ${logStamp(new Date(limits.stopAt))}` : ""}${limits.stopAfter !== null ? `, stop after ${limits.stopAfter}` : ""}${limits.forceNext !== null ? `, force next ${limits.forceNext}` : ""}${limits.transport !== DEFAULT_TRANSPORT ? `, transport ${limits.transport}` : ""}${limits.parallelNow ? ", parallel now asked" : ""}`;
}

/**
 * One line for the log and `--status`: `parallel 1 (default), phaseCap 6 (default), contextThreshold 300 (default)`,
 * and `, modelOverrides FROM=TO …` (the stored map's pairs), `, haltOnPark on`, `, autoReload on`, `, prioritize largest`,
 * `, focus <epic>` and `, cloudCap N` (above 0) end the line when those keys are set.
 */
export function standingLine(keys: StandingKeys): string {
  const s = standingOf(keys);
  const dflt = (key: keyof StandingKeys) => (keys[key] === null ? " (default)" : "");
  const counts = `phaseCap ${s.phaseCap}${dflt("phaseCap")}, contextThreshold ${s.contextThreshold}${dflt("contextThreshold")}`;
  const overrides = keys.modelOverrides && Object.keys(keys.modelOverrides).length ? `, modelOverrides ${modelOverridesText(keys.modelOverrides)}` : "";
  return `parallel ${s.parallel}${dflt("parallel")}, ${counts}${overrides}${s.haltOnPark ? ", haltOnPark on" : ""}${s.autoReload ? ", autoReload on" : ""}${s.prioritize !== null ? `, prioritize ${s.prioritize}` : ""}${s.focusEpic !== null ? `, focus ${s.focusEpic}` : ""}${s.cloudCap > 0 ? `, cloudCap ${s.cloudCap}` : ""}`;
}
