// One temp folder per test run (scripts/test.mjs): the run points TMPDIR at it, so every folder a test makes under
// `os.tmpdir()` lands inside it, and the run removes it on exit. A run that was killed before it could leaves its
// folder behind, and the next run on the machine removes it once its process is gone.
// tsx keeps its compile cache under the temp folder (`tsx-<uid>`), pruned by tsx itself after 7 days; the run's folder
// links to the shared one, so a run does not start with an empty cache, and removing the folder removes only the link.

import { lstatSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join } from "node:path";

/** The start of a run folder's name; the run's process id follows it. */
export const RUN_TMP_PREFIX = "ageben-test-";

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

/** Makes this run's folder under `base`, with a link to the shared tsx cache, and returns its path. */
export function makeRunTmp(base = tmpdir(), pid = process.pid): string {
  const shared = join(base, tsxCacheName());
  mkdirSync(shared, { recursive: true });
  const dir = mkdtempSync(join(base, `${RUN_TMP_PREFIX}${pid}-`));
  // realpath: under a run's own folder (a test that runs npm test) the shared cache is itself a link.
  symlinkSync(realpathSync(shared), join(dir, tsxCacheName()));
  return dir;
}

/** Removes a run folder, never failing: a file a leftover process still holds waits for the next sweep. */
export function removeRunTmp(dir: string): void {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch { // fallback: best-effort cleanup, the next run's sweep removes what is left
  }
}

/** Removes each run folder under `base` whose process is gone or that is older than a day; returns their names. */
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
  return removed;
}
