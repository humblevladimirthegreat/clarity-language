// Start and Resume for the runner UI (docs/meta/procedures/runner-ui.md#the-runner-ui): the runner's own launch checks, then
// the launcher started as `npm run run-queue` starts it, as one `node` with the tsx loader (runner/src/lib/tsx-child.ts),
// detached in its own process group with its output discarded, so a run outlives the UI and its terminal. The launcher writes its log itself (tmp/logs/queue/runner.log).
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, relative } from "node:path";
import { loadBacklog } from "./backlog.ts";
import { blockers } from "./backlog-blockers.ts";
import { storeFor } from "./backlog-store-for.ts";
import { logStamp } from "./run-queue-args.ts";
import { commandText } from "./project-checks.ts";
import { readProjectSettings, settingsRefusal } from "./project-settings.ts";
import { storedSettings } from "./runner-settings-store.ts";
import { launchRefusal, QUEUE_CHILD_ENV, QUEUE_RELOAD_ENV, runnerLogPath } from "./runner-lock.ts";
import { setupDue } from "./setup-sync.ts";
import { runnerFile, tsxChild } from "./tsx-child.ts";
import type { Checkout } from "./checkouts.ts";

/**
 * Whether an open story (one the backlog lists, status not `done`) has a stop among its blockers, which `--resume`
 * clears; a park or a hold alone is not one. The stops come from one read of every record in the store, so a record
 * that does not parse throws the store's error. The epic's record is not read: its park is never a stop.
 */
function hasStoppedStory(root: Checkout): boolean {
  const records = storeFor(root).all().stories;
  return loadBacklog(root, new Date()).stories.some((s) => {
    const record = records[s.id];
    return record !== undefined && blockers(record, null).some((b) => b.kind === "stopped");
  });
}

/**
 * Why a Resume under `root` starts nothing, or null when it may start: a record the store holds does not parse (the
 * message names the record), or no open story has a stop. Any other failure to read the store is thrown.
 */
function resumeRefusal(root: Checkout): string | null {
  try {
    return hasStoppedStory(root) ? null : "no story has a stop to resume";
  } catch (e) {
    // The store's own error class stays inside the store's modules, so it is known here by its name.
    if (!(e instanceof Error) || e.name !== "StoreRecordError") throw e;
    return `cannot resume: ${e.message}`;
  }
}

/**
 * Starts the runner under `root` (with `--resume` when `o.resume`), detached, after the checks `npm run run-queue`
 * makes with no flags: the run keys come from the runner's settings. A Start passes `--skip-retro` when they set
 * `skipRetro`, and `--transport` with their `transport`, which a launch without `--resume` would otherwise set to
 * the default. A refusal returns the runner's message and
 * starts nothing; so does a Resume when no open story has a stop, or when a record in the store does not parse, which
 * the message names. `o.spawn` stands in for `node:child_process`'s in tests.
 * A spawn that throws, or returns no pid, is a failure. Its `error` event, which comes after `spawn` returns, is
 * written to the runner log, so a failed spawn never crashes the runner UI. After a spawn that succeeds, when
 * the checkout is out of step with the settings' setup (`setupDue`), the message says the launch runs the setup first
 * and stops if that fails, so a refusal there is looked for in the runner log.
 */
export function launchRunner(root: Checkout, o: { resume: boolean; spawn?: typeof spawn }): { ok: boolean; message: string; pid?: number } {
  const refusal = launchRefusal(root, {}, false);
  if (refusal !== null) return { ok: false, message: refusal };
  const unusable = settingsRefusal(root);
  if (unusable !== null) return { ok: false, message: `run-queue: ${unusable}` };
  const noResume = o.resume ? resumeRefusal(root) : null;
  if (noResume !== null) return { ok: false, message: noResume };
  const env = { ...process.env };
  delete env[QUEUE_CHILD_ENV];
  delete env[QUEUE_RELOAD_ENV];
  const stored = o.resume ? null : storedSettings(root, { readOnly: true });
  const transport = stored ? ["--transport", stored.transport] : [];
  const run = tsxChild(runnerFile("run-queue.ts"), [...(o.resume ? ["--resume"] : []), ...(stored?.skipRetro ? ["--skip-retro"] : []), ...transport]);
  const logRel = relative(root, runnerLogPath(root));
  let child: ReturnType<typeof spawn>;
  try {
    child = (o.spawn ?? spawn)(run.command, run.args, { cwd: root, detached: true, stdio: "ignore", env });
  } catch (e) { // fallback: a page showing a user what it lacks: a launch that fails is the UI's result and a log line
    const message = `the runner did not start: ${(e as Error).message}`;
    logFailure(root, message);
    return { ok: false, message };
  }
  child.on("error", (e) => logFailure(root, e.message));
  child.unref();
  if (child.pid === undefined) return { ok: false, message: `the runner did not start; its log is ${logRel}` };
  const verb = o.resume ? "resumed" : "started";
  const { setup } = readProjectSettings(root).checks;
  const due = setupDue(root, setup);
  const note = due !== null && setup !== undefined ? `; the main checkout's setup is due (${due}), so the launch runs ${commandText(setup.command)} first and stops if it fails: see ${logRel}` : "";
  return { ok: true, message: `${verb} the runner, pid ${child.pid}; its log is ${logRel}${note}`, pid: child.pid };
}

/** Appends a failed launch from the runner UI to the runner log; a log that cannot be written is passed over. */
function logFailure(root: Checkout, why: string): void {
  const log = runnerLogPath(root);
  try {
    mkdirSync(dirname(log), { recursive: true });
    appendFileSync(log, `${logStamp()} run-queue: the launch from the runner UI failed: ${why}\n`);
  } catch { // fallback: best-effort cleanup: the log line is extra.
    // The failure is already in the caller's result or the UI's own output; a log that cannot be written adds nothing.
  }
}
