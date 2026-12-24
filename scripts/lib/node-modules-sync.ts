// Keeps a checkout's node_modules in step with its own package-lock.json (story runner-dependency-sync). `lockDrift`
// compares the lockfile with npm's record of what it installed, node_modules/.package-lock.json, read through the link
// when node_modules is one; it reads files only. `syncCheckout` runs `npm ci` in a checkout that is out of step, after
// unlinking a linked node_modules so the install never reaches through the link into the main checkout's packages.
// `launchSync` is that step for the main checkout at launch and resume, and `reloadSync` at a reload.
import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync } from "node:fs";
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { runLogged } from "./run-queue-procs.ts";

/** The fields of a lockfile entry that say which package is installed. */
const PINNED = ["version", "resolved", "integrity"] as const;

/** npm's record of what it installed, relative to the checkout (before the link is followed). */
const HIDDEN_LOCK = "node_modules/.package-lock.json";

type LockEntry = { version?: string; resolved?: string; integrity?: string; optional?: boolean };

/** The `packages` of the lockfile at `file`, or null when it is missing or does not parse (an install cut short): either way `npm ci` is due. */
function lockPackages(file: string): Record<string, LockEntry> | null {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as { packages?: Record<string, LockEntry> };
    return parsed.packages ?? {};
  } catch (error) {
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return null;
  }
}

/** The package name of a lockfile key: `node_modules/a/node_modules/@s/b` is `@s/b`; a key with no `node_modules/` is itself. */
function packageName(key: string): string {
  const at = key.lastIndexOf("node_modules/");
  return at < 0 ? key : key.slice(at + "node_modules/".length);
}

/** The hidden lockfile of `checkout`, through the link when node_modules is one; null when there is none. */
function hiddenLockFile(checkout: string): string | null {
  try {
    return join(realpathSync(join(checkout, "node_modules")), ".package-lock.json");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; // no node_modules, or a link to one that is gone
    return null;
  }
}

/**
 * Whether the node_modules of `checkout` is out of step with its package-lock.json. A checkout with no lockfile is in
 * step. It is stale when the hidden lockfile is missing (`changed` names it), or when an entry of the lockfile's
 * `packages` other than the root `""` is missing from it or differs in `version`, `resolved` or `integrity`; a missing
 * entry marked `"optional": true` is one npm skipped on this platform, so it is in step. `changed` lists the package
 * names in lockfile order, each once.
 */
export function lockDrift(checkout: string): { stale: boolean; changed: string[] } {
  const lockFile = join(checkout, "package-lock.json");
  if (!existsSync(lockFile)) return { stale: false, changed: [] };
  const wanted = lockPackages(lockFile);
  if (wanted === null) return { stale: true, changed: ["package-lock.json"] };
  const hidden = hiddenLockFile(checkout);
  const installed = hidden === null ? null : lockPackages(hidden);
  if (installed === null) return { stale: true, changed: [HIDDEN_LOCK] };
  const changed = new Set<string>();
  for (const [key, entry] of Object.entries(wanted)) {
    if (key === "") continue;
    const have = installed[key];
    if (have === undefined ? entry.optional !== true : PINNED.some((field) => have[field] !== entry[field])) changed.add(packageName(key));
  }
  return { stale: changed.size > 0, changed: [...changed] };
}

/** What `syncCheckout` drives, so tests can stand in for the install and the clock. */
export type SyncIo = {
  log(line: string): void;
  /** Runs `npm ci` in `checkout` with its output to `log`; false when it fails. */
  npmCi(checkout: string, log: string): Promise<boolean>;
  /** Milliseconds, for the time line; `Date.now` when not given. */
  now?(): number;
};

/**
 * Brings the node_modules of `checkout` in step with its lockfile: nothing when `lockDrift` finds it in step; else one
 * log line naming the first three changed packages, the link removed when node_modules is a symlink (never anything
 * through it), `npm ci` with its output to `logFile`, and a line with the time it took. `id` is the story the checkout
 * is for, null for the main checkout at launch. On a failed `npm ci` it returns the reason the story stops with.
 */
export async function syncCheckout(io: SyncIo, id: string | null, checkout: string, logFile: string): Promise<{ ok: true; ran: boolean } | { ok: false; reason: string }> {
  const { stale, changed } = lockDrift(checkout);
  if (!stale) return { ok: true, ran: false };
  const who = id === null ? "run-queue:" : `run-queue: ${id}`;
  const more = changed.length > 3 ? `, +${changed.length - 3} more` : "";
  io.log(`${who} node_modules out of step with package-lock.json (${changed.slice(0, 3).join(", ")}${more}); running npm ci in ${checkout}`);
  return install(io, who, checkout, logFile);
}

/** `syncCheckout`'s install, whatever `lockDrift` says: the link removed, `npm ci`, and the time line, which starts with `who`. */
async function install(io: SyncIo, who: string, checkout: string, logFile: string): Promise<{ ok: true; ran: true } | { ok: false; reason: string }> {
  const modules = join(checkout, "node_modules");
  if (lstatSync(modules, { throwIfNoEntry: false })?.isSymbolicLink() === true) unlinkSync(modules);
  const now = io.now ?? Date.now;
  const start = now();
  const ok = await io.npmCi(checkout, logFile);
  if (!ok) return { ok: false, reason: `npm ci failed in ${checkout} (package.json and package-lock.json may disagree); see ${logFile}` };
  io.log(`${who} npm ci done in ${checkout} (${Math.round((now() - start) / 1000)} s)`);
  return { ok: true, ran: true };
}

/** The log of an `npm ci` the runner starts, in the main checkout `root`: tmp/logs/queue/<id>-npm-ci.log, or npm-ci.log for the main checkout's own. */
export function npmCiLog(root: string, id: string | null): string {
  return join(root, tmpRel("logs", "queue", id === null ? "npm-ci.log" : `${id}-npm-ci.log`));
}

/** Runs `npm ci` in `checkout` through scripts/npm-ci.mjs, its output to `log`; true when it exits 0. */
export async function realNpmCi(checkout: string, log: string): Promise<boolean> {
  return (await runLogged(checkout, log, process.execPath, [join(checkout, "scripts/npm-ci.mjs")])) === 0;
}

/** The launch's sync of the main checkout `root`: null when the launch may go on, else the reason it is refused. */
export async function launchSync(io: SyncIo, root: string): Promise<string | null> {
  const synced = await syncCheckout(io, null, root, npmCiLog(root, null));
  return synced.ok ? null : synced.reason;
}

/**
 * The sync of the main checkout `root` at a reload, by the child that ends for it, once every slot has ended: null when
 * the reload may go on, else the reason the run ends with. Nothing happens while the packages are in step. `builds`
 * names the session builds under way, which the log says lose the packages while `npm ci` runs, as every worktree
 * linked to them does. A failed `npm ci` has already removed the packages, so it runs once more, in step or not by then.
 */
export async function reloadSync(io: SyncIo, root: string, builds: () => readonly string[]): Promise<string | null> {
  if (!lockDrift(root).stale) return null;
  const linked = builds();
  if (linked.length > 0) io.log(`run-queue: session builds under way lose the main checkout's packages while npm ci runs: ${linked.join(", ")}`);
  const failed = await launchSync(io, root);
  if (failed === null) return null;
  io.log(`run-queue: ${failed}; running it once more`);
  const again = await install(io, "run-queue:", root, npmCiLog(root, null));
  return again.ok ? null : again.reason;
}
