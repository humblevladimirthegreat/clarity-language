// One temp folder per run of the tests, the build or verify (scripts/test.mjs, scripts/build.mjs, scripts/verify.ts): the
// run points TMPDIR at it, so every folder a job makes under `os.tmpdir()` lands inside it, and the run removes it on
// exit. A run that was killed before it could leaves its folder behind, and the next run on the machine removes it once
// its process is gone. A run started by another run uses the outer run's folder.
// tsx keeps its compile cache under the temp folder (`tsx-<uid>`), and the first process to write an entry there lists
// the whole folder for entries past 7 days. An entry's key holds the source file's path, so checkouts share none: each
// has a cache folder of its own, `ageben-tsx/<hash of its path>` under the machine's temp folder, which the run's
// folder links to. So a run starts with its checkout's cache, lists no other's, and removes only the link. The sweep
// removes the cache of a checkout that is gone.

import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";

/** The start of a run folder's name; the run's process id follows it. */
export const RUN_TMP_PREFIX = "ageben-test-";

/** The folder under the temp folder that holds each checkout's tsx cache, and beside it a `<hash>.path` file with the checkout's path. */
export const TSX_CACHES = "ageben-tsx";

/** A run folder older than this is removed even if a process with its id is running: that id has been reused. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** The name of tsx's cache folder under the temp folder. */
function tsxCacheName(): string {
  return `tsx-${process.geteuid?.() ?? userInfo().username}`;
}

/** Whether a process with this id is running. */
function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) { // fallback: a process already gone (ESRCH), or one of another user's (EPERM)
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ESRCH") return false;
    if (code === "EPERM") return true;
    throw error;
  }
}

/** The name of a checkout's cache folder: short, since tsx opens a Unix socket under TMPDIR, whose path may hold about 107 characters. */
function cacheHash(realCheckout: string): string {
  return createHash("sha256").update(realCheckout).digest("hex").slice(0, 12);
}

/** Whether `base` is an outer run's folder: its tsx cache is a link (makeRunTmp). */
function insideRun(base: string): boolean {
  return lstatSync(join(base, tsxCacheName()), { throwIfNoEntry: false })?.isSymbolicLink() ?? false;
}

/**
 * Makes this run's folder under `base`, with a link to the tsx cache of `checkout` (its root), and returns its path;
 * null, with nothing made, when `base` is an outer run's folder, which this run then uses as it is.
 */
export function makeRunTmp(checkout: string, base = tmpdir(), pid = process.pid): string | null {
  if (insideRun(base)) return null;
  const real = realpathSync(checkout);
  const cache = join(base, TSX_CACHES, cacheHash(real));
  mkdirSync(cache, { recursive: true });
  writeFileSync(`${cache}.path`, real);
  const dir = mkdtempSync(join(base, `${RUN_TMP_PREFIX}${pid}-`));
  symlinkSync(realpathSync(cache), join(dir, tsxCacheName()));
  return dir;
}

/**
 * Gives the calling run its temp folder: sweeps, makes the folder, points TMPDIR at it for everything the run starts,
 * and removes it on exit. Inside another run it changes nothing. Call it once the run holds its lock or slot, so a run
 * that waits holds no folder.
 */
export function holdRunTmp(checkout: string, base = tmpdir(), proc: Pick<NodeJS.Process, "env" | "pid" | "once"> = process): void {
  if (insideRun(base)) return;
  sweepRunTmps(base);
  const dir = makeRunTmp(checkout, base, proc.pid);
  if (dir === null) return;
  proc.env["TMPDIR"] = dir;
  proc.once("exit", () => removeRunTmp(dir));
}

/** Removes a run folder, never failing: a file a leftover process still holds waits for the next sweep. */
export function removeRunTmp(dir: string): void {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch { // fallback: best-effort cleanup, the next run's sweep removes what is left
  }
}

/** Whether nothing is at `path`; any other error than a missing entry throws. */
function gone(path: string): boolean {
  try {
    statSync(path); // not throwIfNoEntry: false, which also passes over ENOTDIR
    return false;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return true;
  }
}

/** Removes the tsx cache under `base` of each checkout that no longer exists. A cache with no `.path` file stays. */
function sweepTsxCaches(base: string): void {
  const caches = join(base, TSX_CACHES);
  if (gone(caches)) return;
  for (const name of readdirSync(caches)) {
    const hash = /^([0-9a-f]{12})\.path$/.exec(name)?.[1];
    if (!hash) continue;
    let checkout: string;
    try {
      checkout = readFileSync(join(caches, name), "utf8");
    } catch (error) { // fallback: another run's sweep removed it first
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      continue;
    }
    // A file another run is just writing may read short: its text then does not hash to its name.
    if (cacheHash(checkout) !== hash || !gone(checkout)) continue;
    removeRunTmp(join(caches, hash));
    // The .path file goes last, so a cache that could not be removed whole is tried again.
    if (!existsSync(join(caches, hash))) rmSync(join(caches, name), { force: true });
  }
}

/**
 * Removes each run folder under `base` whose process is gone or that is older than a day, and returns their names;
 * removes too the tsx cache of each checkout that is gone.
 */
export function sweepRunTmps(base = tmpdir(), now = Date.now()): string[] {
  const removed: string[] = [];
  for (const name of readdirSync(base)) {
    const match = new RegExp(`^${RUN_TMP_PREFIX}(\\d+)-`).exec(name);
    if (!match) continue;
    const dir = join(base, name);
    try {
      if (alive(Number(match[1])) && now - lstatSync(dir).mtimeMs <= MAX_AGE_MS) continue;
    } catch (error) { // fallback: a stale lock or a process already gone: another run removed the folder first
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      continue;
    }
    removeRunTmp(dir);
    removed.push(name);
  }
  sweepTsxCaches(base);
  return removed;
}
