/**
 * The backlog store's commands that change the runner's settings (docs/meta/procedures/queues.md#the-settings), and the
 * pure function that applies one to the settings the store holds. Each command is one event about the settings as a
 * whole (`SETTINGS_SUBJECT`), and computes its change from the settings it finds inside the store's transaction, never
 * from a value its sender read, so two writers at once never lose each other's change. Who may send each command is
 * `SETTINGS_WRITERS`; a Claude Code session (`agent`) may send none. `backlog-commands.ts` takes these into its
 * command union.
 */
import { z } from "zod";

import { assertNever } from "../../src/assert.ts";
import type { Who } from "./backlog-record.ts";
import { validCeiling } from "./run-queue-state.ts";
import {
  clearedStops,
  countedMerge,
  launchSettings,
  NO_RUN_KEYS,
  NO_STANDING,
  parseSettingsValue,
  type RunnerSettings,
  SETTING_KEYS,
  type SettingKey,
  stopLimits,
  STOP_WHENS,
  type StoryStanding,
  TRANSPORTS,
} from "./run-queue-settings.ts";

/** The reason a manual reload is asked for with, from `--reload` or the runner UI. */
export const MANUAL_RELOAD = "manual";
/** The reason the merge of story `id`, flagged `"reload": true`, asks for a reload with. */
export const storyFlagReason = (id: string): string => `story flag: ${id}`;
const STORY_FLAG = /^story flag: [a-z0-9][a-z0-9._-]*$/i;

/** The settings keys that name a story or an epic: `stopAfter` and `forceNext` a story, `focusEpic` an epic, each set and cleared by `settings-mark`. */
export const MARK_KEYS = ["stopAfter", "forceNext", "focusEpic"] as const;
export type MarkKey = (typeof MARK_KEYS)[number];

const storyStandingSchema = z.enum(["done", "open", "missing"]);

/** What a launch's flags set (`LaunchFlags`), as a command carries them; each is checked again in the settings' schema. */
const launchFlagsSchema = z.strictObject({
  ceiling: z.number().optional(),
  stories: z.number().optional(),
  skipRetro: z.boolean().optional(),
  transport: z.enum(TRANSPORTS).optional(),
  parallel: z.number().optional(),
  fableOverride: z.boolean().optional(),
  modelOverrides: z.array(z.strictObject({ from: z.string(), to: z.string().nullable() })).optional(),
});

/** The settings commands, which `commandSchema` takes in; each is about `SETTINGS_SUBJECT`. */
export const SETTINGS_COMMANDS = [
  /** The keys `keys` gives set over the settings, the defaults when there are none; `reload` is never one (`settings-reload`). */
  z.strictObject({ kind: z.literal("settings-set"), keys: z.record(z.string(), z.unknown()) }),
  /** `--stop <when>`: `stories` as `stopLimits` gives it, with `underWay` the stories under way when it was asked. */
  z.strictObject({ kind: z.literal("settings-stop"), when: z.enum(STOP_WHENS), underWay: z.number().int().min(0) }),
  /** A mark (`stopAfter` or `forceNext` a story, `focusEpic` an epic) set to `id`, or with `on` false cleared only while it names `id`. */
  z.strictObject({ kind: z.literal("settings-mark"), key: z.enum(MARK_KEYS), id: z.string().min(1), on: z.boolean() }),
  /** `reload` set, for `reason` (`manual`, or `story flag: <id>`), or with `on` false taken back, with no reason. */
  z.strictObject({ kind: z.literal("settings-reload"), on: z.boolean(), reason: z.string().min(1).optional() }),
  /** A merge counted off `stories` (`countedMerge`). */
  z.strictObject({ kind: z.literal("settings-merge-counted") }),
  /**
   * `--parallel N --now` and **Pause all now** (`user`, `ui`): `parallel` set, and with `now` `parallelNow` on, so the
   * runner ends at once the steps the lowering owes; with `now` false `parallel` alone, as with no runner running.
   * The `runner` sends it with no `parallel` and `now` false, which clears `parallelNow` once it has ended them.
   */
  z.strictObject({ kind: z.literal("settings-parallel"), parallel: z.number().optional(), now: z.boolean() }),
  /**
   * A launch's settings (`launchApplied`): its flags; whether a reload started it and whether it is a `--resume`; when
   * it began (`now`); where each story a mark named stood when the launcher read it (`standings`; a story not listed
   * stands open); the `--stop-at` time it resolved; and the run's default ceiling.
   */
  z.strictObject({
    kind: z.literal("settings-launch"),
    flags: launchFlagsSchema,
    reloaded: z.boolean(),
    resumed: z.boolean(),
    now: z.iso.datetime(),
    standings: z.record(z.string(), storyStandingSchema),
    stopAt: z.string().nullable(),
    runCeiling: z.number().nullable(),
  }),
] as const;

export type SettingsCommand = z.infer<(typeof SETTINGS_COMMANDS)[number]>;
export type SettingsKind = SettingsCommand["kind"];

const SETTINGS_KINDS: readonly string[] = SETTINGS_COMMANDS.map((option) => option.shape.kind.value);

/** Whether `kind` is a settings command's. */
export function isSettingsKind(kind: string): kind is SettingsKind {
  return SETTINGS_KINDS.includes(kind);
}

/**
 * Who may send each settings command: `user` (the `run-queue` launch, `--stop`, `--reload`, `--parallel N --now` and
 * `--cloud-cap N`, the one key it sends `settings-set` with), `ui`
 * (the runner UI), `runner` (its count of merges, its clearing of a mark or of `parallelNow`, a reload's launch, and a
 * flagged merge's reload), and the
 * `watcher` and `session` (a flagged merge's reload alone). `agent` is never one: a Claude Code session changes no setting.
 */
export const SETTINGS_WRITERS: { readonly [K in SettingsKind]: readonly Who[] } = {
  "settings-set": ["user", "ui"],
  "settings-stop": ["user", "ui"],
  "settings-mark": ["user", "ui", "runner"],
  "settings-reload": ["user", "ui", "runner", "watcher", "session"],
  "settings-merge-counted": ["runner"],
  "settings-parallel": ["user", "ui", "runner"],
  "settings-launch": ["user", "runner"],
};

/** The refusal of a settings command from a Claude Code session. */
export const AGENT_SETTINGS = "a Claude Code session changes none of the runner's settings: the user sets them through the runner UI or the run-queue flags";

/** The settings `rows` hold, every key; null when the store holds no setting, as before the first launch. */
export function settingsOfRows(rows: Readonly<Record<string, unknown>>): RunnerSettings | null {
  if (!Object.keys(rows).length) return null;
  const read = parseSettingsValue(rows);
  if (typeof read === "string") throw new Error(`the stored runner settings: ${read}`);
  return read;
}

/** `settings` as the store's rows: one per key, every key. */
export function rowsOfSettings(settings: RunnerSettings): Record<string, unknown> {
  return Object.fromEntries(SETTING_KEYS.map((key) => [key, settings[key]]));
}

/** The settings a store with none takes on a first write: every key its default. */
const DEFAULTS: RunnerSettings = { ...NO_STANDING, ...NO_RUN_KEYS };

/**
 * The settings a launch writes over `existing`, with a log note for each change the launcher should hear of: the
 * flags through `launchSettings`, its stops cleared (`clearedStops`, each story's standing from `standings`), the
 * `--stop-at` time, and the run's default ceiling when neither limit is set. Null settings when there is no limit to
 * run with. Pure, so the launcher logs the notes of the settings it read before the store applies the same function.
 */
export function launchApplied(existing: RunnerSettings | null, c: Extract<SettingsCommand, { kind: "settings-launch" }>): { settings: RunnerSettings | null; notes: string[] } {
  const flags = { ...c.flags } as Parameters<typeof launchSettings>[1];
  const launched = launchSettings(existing, flags, c.reloaded, c.resumed);
  if (!launched) return { settings: null, notes: [] };
  const cleared = clearedStops(launched, { now: new Date(c.now), reloaded: c.reloaded, storyStatus: (id): StoryStanding => c.standings[id] ?? "open" });
  const notes = [...cleared.notes];
  const settings = { ...cleared.limits };
  if (c.stopAt !== null) settings.stopAt = c.stopAt;
  if (existing?.stories === 0 && settings.stories === null) notes.push("stories held 0; this launch set it to null (no cap)");
  // With neither limit left, the settings take the run's default ceiling, so the user sees the ceiling the run keeps to.
  if (settings.ceiling === null && settings.stories === null && c.runCeiling !== null && validCeiling(c.runCeiling)) settings.ceiling = c.runCeiling;
  return { settings, notes };
}

/** `keys`'s keys set over `base`; throws on a key that is none of the settings or that only `settings-reload` sets. */
function withKeys(base: RunnerSettings, keys: Readonly<Record<string, unknown>>): Record<string, unknown> {
  for (const key of Object.keys(keys)) {
    if (!(SETTING_KEYS as readonly string[]).includes(key)) throw new Error(`${JSON.stringify(key)} is not a key of the runner's settings`);
    if (key === ("reload" satisfies SettingKey)) throw new Error("reload is set by settings-reload, with its reason");
  }
  return { ...base, ...keys };
}

/**
 * The settings after `c`, sent by `by`, over the settings `current` (null for none). Throws an `Error` naming why it is
 * refused: a writer `SETTINGS_WRITERS` does not list for it (a runner, watcher or `session` reload that is not a story's
 * flag, a runner mark that sets one, a runner's `settings-parallel` that sets anything, a person's with no `parallel`), a
 * command on no settings but `settings-set`, a mark set, `settings-parallel` and `settings-launch`, a key that is
 * none, and a value the settings' schema refuses.
 */
export function applySettings(current: RunnerSettings | null, c: SettingsCommand, by: Who): RunnerSettings {
  if (by === "agent") throw new Error(AGENT_SETTINGS);
  if (!SETTINGS_WRITERS[c.kind].includes(by)) throw new Error(`${by} may not send ${c.kind}: its writers are ${SETTINGS_WRITERS[c.kind].join(", ")}`);
  const none = (): never => {
    throw new Error("the store holds no runner settings yet: a launch with --stories N or --ceiling PERCENT makes them");
  };
  let next: Record<string, unknown>;
  switch (c.kind) {
    case "settings-set":
      next = withKeys(current ?? DEFAULTS, c.keys);
      break;
    case "settings-stop":
      next = stopLimits(current ?? none(), c.when, c.underWay);
      break;
    case "settings-mark":
      if (by === "runner" && c.on) throw new Error(`the runner only clears ${c.key}`);
      next = c.on ? { ...(current ?? DEFAULTS), [c.key]: c.id } : (current ?? none())[c.key] === c.id ? { ...current, [c.key]: null } : current!;
      break;
    case "settings-reload":
      if (c.on === (c.reason === undefined)) throw new Error(c.on ? "a reload is asked for with its reason" : "a reload is taken back with no reason");
      if ((by === "runner" || by === "watcher" || by === "session") && !(c.on && STORY_FLAG.test(c.reason ?? ""))) throw new Error(`${by} asks for a reload only for a merged story's flag (story flag: <id>)`);
      if ((by === "user" || by === "ui") && c.on && c.reason !== MANUAL_RELOAD) throw new Error(`${by} asks for a reload with the reason ${MANUAL_RELOAD}`);
      next = { ...(current ?? none()), reload: c.on };
      break;
    case "settings-merge-counted":
      next = countedMerge(current ?? none());
      break;
    case "settings-parallel":
      if (by === "runner") {
        if (c.parallel !== undefined || c.now) throw new Error("the runner only clears parallelNow");
        next = { ...(current ?? none()), parallelNow: false };
      } else {
        if (c.parallel === undefined) throw new Error(`${by} sets parallel with settings-parallel`);
        const base = current ?? DEFAULTS;
        next = { ...base, parallel: c.parallel, parallelNow: c.now || base.parallelNow };
      }
      break;
    case "settings-launch": {
      const launched = launchApplied(current, c).settings;
      if (!launched) throw new Error("set a limit: --stories N or --ceiling PERCENT (the store holds no runner settings to take them from)");
      next = launched;
      break;
    }
    default:
      return assertNever(c, "settings command");
  }
  const checked = parseSettingsValue(next);
  if (typeof checked === "string") throw new Error(checked);
  return checked;
}
