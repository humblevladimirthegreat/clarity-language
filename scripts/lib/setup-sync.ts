// Keeps a checkout set up as the project's settings say (`checks.setup`, docs/meta/project-settings.md#checks).
// `setupDue` says whether its setup has to run; `syncCheckout` runs it then, after unlinking a linked folder that it
// fills, so it never writes through the link into the main checkout's. `launchSync` is that step for the main checkout
// at launch and resume, and `reloadSync` at a reload.
//
// A lockfile of npm's is judged by npm's own record of what it installed (`lockDrift`), which also finds a package that
// went missing. Any other input is judged by a record this module leaves of the inputs' hashes: in the folder the setup
// fills, so that it goes when the folder goes and is read through a link to it, else in the checkout's own git folder.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { gitDirOf } from "./checkouts.ts";
import { firstNames, lockDrift } from "./lock-drift.ts";
import { commandText, fillCommand, runCheck } from "./project-checks.ts";
import type { ProjectChecks, ProjectSettings } from "./project-settings.ts";
import { childEnv, track } from "./run-queue-procs.ts";

/** The settings' `checks.setup`. */
export type Setup = NonNullable<ProjectChecks["setup"]>;

/** What a sync drives, so tests can stand in for the setup and the clock. */
export type SyncIo = {
  log(line: string): void;
  project(): Pick<ProjectSettings, "checks">;
  /** Runs `setup` in `checkout` with its output to `log`; false when it fails. */
  setup(setup: Setup, checkout: string, log: string): Promise<boolean>;
  /** Milliseconds, for the time line; `Date.now` when not given. */
  millis?(): number;
};

/** The record of the inputs' hashes, in the folder the setup fills. */
const RECORD = ".runner-setup.json";

/** Whether `input` is a lockfile of npm's whose packages are what the setup installs. */
const isNpmLock = (input: string, installs: string | undefined): boolean =>
  basename(input) === "package-lock.json" && installs !== undefined && join(installs) === join(dirname(input), "node_modules");

/** The inputs that npm keeps no record of. */
const ownInputs = ({ inputs, installs }: Setup): string[] => inputs.filter((input) => !isNpmLock(input, installs));

/** Whether this module keeps a record for `setup`: npm's own serves one whose every input is a lockfile of npm's. */
const keepsRecord = (setup: Setup): boolean => setup.inputs.length === 0 || ownInputs(setup).length > 0;

/** Where the record for `checkout` is. */
function recordFile(checkout: string, { installs }: Setup): string {
  if (installs !== undefined) return join(checkout, installs, RECORD);
  const gitDir = gitDirOf(checkout);
  if (gitDir === null) throw new Error(`${checkout} is no git checkout, so its setup cannot be recorded`);
  return join(gitDir, "runner-setup.json");
}

/** Each input that npm keeps no record of with the hash of its content, null for a file that is not there. */
function inputHashes(checkout: string, setup: Setup): Record<string, string | null> {
  const hash = (file: string): string | null => (existsSync(file) ? createHash("sha256").update(readFileSync(file)).digest("hex") : null);
  return Object.fromEntries(ownInputs(setup).map((input) => [input, hash(join(checkout, input))]));
}

/** Why the setup of `checkout` has to run, or null while the checkout is in step or the settings name no setup. */
export function setupDue(checkout: string, setup: Setup | undefined): string | null {
  if (setup === undefined) return null;
  for (const input of setup.inputs.filter((name) => isNpmLock(name, setup.installs))) {
    const { stale, changed } = lockDrift(join(checkout, dirname(input)));
    if (stale) return `${setup.installs} out of step with ${input} (${firstNames(changed)})`;
  }
  if (!keepsRecord(setup)) return null;
  if (setup.installs !== undefined && !existsSync(join(checkout, setup.installs))) return `has no ${setup.installs}`;
  const file = recordFile(checkout, setup);
  if (!existsSync(file)) return "has no record of a setup";
  const then = JSON.parse(readFileSync(file, "utf8")) as Record<string, string | null>;
  const changed = Object.entries(inputHashes(checkout, setup)).flatMap(([input, hash]) => (then[input] === hash ? [] : [input]));
  return changed.length ? `changed since its setup (${firstNames(changed)})` : null;
}

export type Synced = { ok: true; ran: boolean } | { ok: false; reason: string };

/**
 * Brings `checkout` in step with the settings' `checks.setup`: nothing when it is (`setupDue`); else a log line with
 * the reason, the folder the setup fills unlinked when it is a link (never anything through it), the setup with its
 * output to `logFile`, and a line with the time it took. Each line starts with `who`. A setup that fails gives the
 * reason the caller stops with.
 */
export async function syncCheckout(io: SyncIo, who: string, checkout: string, logFile: string): Promise<Synced> {
  const { setup } = io.project().checks;
  const why = setupDue(checkout, setup);
  if (setup === undefined || why === null) return { ok: true, ran: false };
  io.log(`${who} ${why}; running ${setupText(setup, checkout)} in ${checkout}`);
  return runSetup(io, setup, who, checkout, logFile);
}

/** The setup's command line in `checkout`, for a log line or a reason. */
const setupText = (setup: Setup, checkout: string): string => commandText(fillCommand(setup.command, { worktree: checkout }));

/** `syncCheckout`'s setup, whatever `setupDue` says: the link removed, the command, its record, and the time line. */
async function runSetup(io: SyncIo, setup: Setup, who: string, checkout: string, logFile: string): Promise<Synced> {
  const filled = setup.installs === undefined ? null : join(checkout, setup.installs);
  if (filled !== null && lstatSync(filled, { throwIfNoEntry: false })?.isSymbolicLink() === true) unlinkSync(filled);
  const millis = io.millis ?? Date.now;
  const start = millis();
  const text = setupText(setup, checkout);
  if (!(await io.setup(setup, checkout, logFile))) return { ok: false, reason: `${text} failed in ${checkout}; see ${logFile}` };
  if (keepsRecord(setup)) {
    if (filled !== null && !existsSync(filled)) return { ok: false, reason: `${text} passed in ${checkout} and left no ${setup.installs}, which the settings say it fills; see ${logFile}` };
    writeFileSync(recordFile(checkout, setup), `${JSON.stringify(inputHashes(checkout, setup))}\n`);
  }
  io.log(`${who} ${text} done in ${checkout} (${Math.round((millis() - start) / 1000)} s)`);
  return { ok: true, ran: true };
}

/** The log of a setup the runner starts, in the main checkout `root`: tmp/logs/queue/<id>-setup.log, or setup.log for the main checkout's own. */
export function setupLog(root: string, id: string | null): string {
  return join(root, tmpRel("logs", "queue", id === null ? "setup.log" : `${id}-setup.log`));
}

/** Runs the settings' setup in `checkout`, its output to `log`, among the children a hard stop ends; true when it exits 0. */
export async function realSetup(setup: Setup, checkout: string, log: string): Promise<boolean> {
  return (await runCheck(setup.command, setup, { cwd: checkout, log, env: childEnv(), track })) === 0;
}

/** Who a sync of the main checkout by the runner says it is, in its log lines. */
const RUNNER = "run-queue:";

/** The launch's sync of the main checkout `root`: null when the launch may go on, else the reason it is refused. */
export async function launchSync(io: SyncIo, root: string): Promise<string | null> {
  const synced = await syncCheckout(io, RUNNER, root, setupLog(root, null));
  return synced.ok ? null : synced.reason;
}

/**
 * The sync of the main checkout `root` at a reload, by the child that ends for it, once every slot has ended: null when
 * the reload may go on, else the reason the run ends with. Nothing happens while the checkout is in step. `builds`
 * names the session builds under way, which the log says lose the packages while the setup runs, as every worktree
 * linked to them does. A failed setup may have removed the packages already, so it runs once more, in step or not by then.
 */
export async function reloadSync(io: SyncIo, root: string, builds: () => readonly string[]): Promise<string | null> {
  const { setup } = io.project().checks;
  if (setup === undefined || setupDue(root, setup) === null) return null;
  const linked = builds();
  if (linked.length > 0) io.log(`${RUNNER} session builds under way lose the main checkout's packages while ${setupText(setup, root)} runs: ${linked.join(", ")}`);
  const failed = await launchSync(io, root);
  if (failed === null) return null;
  io.log(`${RUNNER} ${failed}; running it once more`);
  const again = await runSetup(io, setup, RUNNER, root, setupLog(root, null));
  return again.ok ? null : again.reason;
}
