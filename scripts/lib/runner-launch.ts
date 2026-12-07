// Start and Resume for the runner UI (docs/meta/procedures/queues.md#the-runner-ui): the runner's own launch checks, then
// the launcher started as `npm run run-queue` starts it, detached in its own process group with its output discarded,
// so a run outlives the UI and its terminal. The launcher writes its log itself (tmp/logs/queue/runner.log).
import { spawn } from "node:child_process";
import { join, relative } from "node:path";
import { loadBacklog, readStoryState } from "./backlog.ts";
import { readSettings, settingsPath } from "./run-queue-settings.ts";
import { launchRefusal, QUEUE_RELOAD_ENV, runnerLogPath } from "./runner-lock.ts";

/** Set in the environment of the runner's child; a launch from the UI is a fresh launcher, so it is not passed on. */
const QUEUE_CHILD_ENV = "RUN_QUEUE_CHILD";

/** Whether an open story (status not `done`) has a stop on record, which `--resume` clears. */
function hasStoppedStory(root: string): boolean {
  return loadBacklog(root).stories.some((s) => s.status !== "done" && readStoryState(root, s.id).stop !== undefined);
}

/**
 * Starts the runner under `root` (with `--resume` when `o.resume`), detached, after the checks `npm run run-queue`
 * makes with no flags: the run keys come from the settings file. A Start passes `--skip-retro` when the file sets
 * `skipRetro`, which a launch without `--resume` would otherwise clear. A refusal returns the runner's message and
 * starts nothing; so does a Resume when no open story has a stop. `o.spawn` stands in for `node:child_process`'s in tests.
 */
export function launchRunner(root: string, o: { resume: boolean; spawn?: typeof spawn }): { ok: boolean; message: string; pid?: number } {
  const refusal = launchRefusal(root, {}, false);
  if (refusal !== null) return { ok: false, message: refusal };
  if (o.resume && !hasStoppedStory(root)) return { ok: false, message: "no story has a stop to resume" };
  const env = { ...process.env };
  delete env[QUEUE_CHILD_ENV];
  delete env[QUEUE_RELOAD_ENV];
  const settings = readSettings(settingsPath(root));
  const skipRetro = !o.resume && typeof settings === "object" && settings !== null && settings.skipRetro;
  const args = ["scripts/run-queue.ts", ...(o.resume ? ["--resume"] : []), ...(skipRetro ? ["--skip-retro"] : [])];
  const child = (o.spawn ?? spawn)(join(root, "node_modules", ".bin", "tsx"), args, { cwd: root, detached: true, stdio: "ignore", env });
  child.unref();
  const verb = o.resume ? "resumed" : "started";
  return { ok: true, message: `${verb} the runner, pid ${child.pid}; its log is ${relative(root, runnerLogPath(root))}`, pid: child.pid };
}
