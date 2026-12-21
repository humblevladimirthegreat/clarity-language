/**
 * The runner's settings in the backlog's store (docs/meta/procedures/queues.md#the-settings): read them
 * (`storedSettings`), change them with one settings command as its writer (`sendSettings`), and read who asked for a
 * pending reload and why (`pendingReload`), set or clear the focus epic (`askFocus`), set `parallel` with or without
 * an end at once of the steps it owes (`askParallel`), and set `cloudCap` (`askCloudCap`), with the last event that
 * set it (`cloudCapSetSeq`). Every reader (the runner's polls, `--status`, the runner UI, `backlog next`,
 * the landings' `skipRetro`) and every writer goes through here. No CLI.
 */
import { existsSync } from "node:fs";

import type { Who } from "./backlog-record.ts";
import { checkoutAt } from "./checkouts.ts";
import { epicFile, epicPath } from "./plan-paths.ts";
import { storeFor } from "./backlog-store-for.ts";
import { cloudCapRefusal, isCloudCap, isParallel, limitsLine, logStamp, parallelRefusal, type RunnerSettings, standingLine, NO_STANDING } from "./run-queue-settings.ts";
import { type SettingsCommand, settingsOfRows } from "./runner-settings-commands.ts";

/** Who a person's settings command is sent as: `user`, or `agent` in a Claude Code session (`CLAUDECODE` set), which the store refuses. */
export function settingsWriter(env: NodeJS.ProcessEnv = process.env): Who {
  return env["CLAUDECODE"] ? "agent" : "user";
}

/**
 * The runner's settings in the store of `root`, every key; null while the store holds none, as before the first launch.
 * `readOnly`, for a reader that may run before the runner upgrades the store, reads an older store from an upgraded copy.
 */
export function storedSettings(root: string, opts: { readOnly?: boolean } = {}): RunnerSettings | null {
  return settingsOfRows(storeFor(root, opts).settings());
}

/** What a settings command did: the settings after it, or why the store refused it (nothing changed then). */
export type SettingsSent = { ok: true; settings: RunnerSettings } | { ok: false; refusal: string };

/** Sends `command` to the store of `root` as `by`: one transaction and one event, the change computed from the settings the store holds then. */
export function sendSettings(root: string, command: SettingsCommand, by: Who): SettingsSent {
  const result = storeFor(root).apply(command, by);
  if (!result.ok) return { ok: false, refusal: result.refusal };
  return { ok: true, settings: storedSettings(root)! };
}

/**
 * Sets the standing key `focusEpic` to epic `epic` (a file name, `.md` included), moving it from any other, or with
 * null clears whatever it holds, with one settings command as `by` (`settings-mark`), whether or not a runner runs;
 * `ok` false for an epic with no file under `root`, or with the store's refusal (a Claude Code session's).
 */
export function askFocus(root: string, epic: string | null, by: Who): { ok: boolean; message: string } {
  if (epic !== null && !existsSync(epicPath(checkoutAt(root), epicFile(epic)))) return { ok: false, message: `run-queue: no epic file ${epic}` };
  const held = epic === null ? (storedSettings(root)?.focusEpic ?? null) : epic;
  if (held === null) return { ok: true, message: "run-queue: no focus epic is set" };
  const sent = sendSettings(root, { kind: "settings-mark", key: "focusEpic", id: held, on: epic !== null }, by);
  if (!sent.ok) return { ok: false, message: `run-queue: ${sent.refusal}` };
  return { ok: true, message: epic === null ? `run-queue: cleared the focus on ${held}` : `run-queue: focus ${epic}: ${standingLine(sent.settings)}` };
}

/**
 * Sets the standing key `parallel` to `parallel` with one settings command as `by` (`settings-parallel`), whether or not
 * a runner runs. With `now`, `parallelNow` goes on too, so a live runner ends at once the steps of the stories the
 * lowering owes (queues.md#slots); its caller passes `now` only while a runner runs, as with none no step is under
 * way to end. `ok` false for a value that is no `parallel`, or with the store's refusal (a Claude Code session's).
 */
export function askParallel(root: string, parallel: number, now: boolean, by: Who): { ok: boolean; message: string } {
  if (!isParallel(parallel)) return { ok: false, message: `run-queue: ${parallelRefusal(parallel)}` };
  const sent = sendSettings(root, { kind: "settings-parallel", parallel, now }, by);
  if (!sent.ok) return { ok: false, message: `run-queue: ${sent.refusal}` };
  const said = now ? "; the runner ends at once the steps of the stories it owes" : "; no runner runs, so no step was under way to end";
  return { ok: true, message: `run-queue: parallel ${parallel}${said}: ${standingLine(sent.settings)}` };
}

/**
 * Sets the standing key `cloudCap` to `cap` with one settings command as `by` (`settings-set` with that key alone),
 * whether or not a runner runs; a running runner reads it at its next poll, and a write of it starts its cloud
 * launches again when they stopped (queues.md#standing-keys). `ok` false for a value that is no `cloudCap`
 * (`cloudCapRefusal`), or with the store's refusal (a Claude Code session's).
 */
export function askCloudCap(root: string, cap: unknown, by: Who): { ok: boolean; message: string } {
  if (!isCloudCap(cap)) return { ok: false, message: `run-queue: ${cloudCapRefusal(cap)}` };
  const sent = sendSettings(root, { kind: "settings-set", keys: { cloudCap: cap } }, by);
  if (!sent.ok) return { ok: false, message: `run-queue: ${sent.refusal}` };
  return { ok: true, message: `run-queue: cloudCap ${cap}: ${standingLine(sent.settings)}` };
}

/** Whether settings event `command` sets `cloudCap`: a `settings-set` with that key among its keys (`askCloudCap`, the runner UI). */
export function setsCloudCap(command: unknown): boolean {
  if (typeof command !== "object" || command === null) return false;
  const c = command as { kind?: unknown; keys?: unknown };
  return c.kind === "settings-set" && typeof c.keys === "object" && c.keys !== null && Object.hasOwn(c.keys, "cloudCap");
}

/**
 * The `seq` of the last event in the store of `root` that set `cloudCap` (`setsCloudCap`), 0 with none: the runner
 * compares it at its polls with the one it read when its cloud launches stopped.
 */
export function cloudCapSetSeq(root: string): number {
  const events = storeFor(root).events({ kind: "settings", id: "runner" });
  for (let i = events.length - 1; i >= 0; i--) if (setsCloudCap(events[i]!.command)) return events[i]!.seq;
  return 0;
}

/** A reload the settings ask for: who asked (the event's writer), why (`manual`, or `story flag: <id>`), and when. */
export type PendingReload = { by: string; reason: string; at: string };

/**
 * The reload the store of `root` asks the runner for, from the latest `settings-reload` event that set it; null when
 * `reload` is off. It reads an older store from an upgraded copy, as `--status` may run before the runner upgrades it.
 * A reload set before that event's reason was kept reads as its writer's with no reason.
 */
export function pendingReload(root: string): PendingReload | null {
  if (storedSettings(root, { readOnly: true })?.reload !== true) return null;
  const events = storeFor(root, { readOnly: true }).events({ kind: "settings", id: "runner" });
  for (let i = events.length - 1; i >= 0; i--) {
    const { command, by, at } = events[i]!;
    if (command.kind === "settings-reload" && command.on) return { by, reason: command.reason ?? "no reason recorded", at };
  }
  return { by: "unknown", reason: "no reason recorded", at: "" };
}

/** A pending reload as `--status` and the runner UI show it: `reload asked by ui (manual) at 2026-12-12 10:34 ET`. */
export function reloadLine(reload: PendingReload): string {
  return `reload asked by ${reload.by} (${reload.reason})${reload.at ? ` at ${logStamp(new Date(reload.at))}` : ""}`;
}

/** The `--status` lines for the settings: the standing settings, the limits, and a pending reload's writer and reason. */
export function settingsStatusLines(root: string): string[] {
  const s = storedSettings(root, { readOnly: true });
  if (s === null) return [`settings: ${standingLine(NO_STANDING)}`, "limits: none in the store yet; a launch with --stories N or --ceiling PERCENT sets them"];
  const reload = pendingReload(root);
  return [`settings: ${standingLine(s)}`, `limits: ${limitsLine(s)}`, ...(reload ? [`reload: ${reloadLine(reload)}`] : [])];
}
