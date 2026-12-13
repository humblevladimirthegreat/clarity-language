/**
 * Memory by checkout for the load samples: finds the processes whose working directory is in the
 * clone (the main checkout, a run worktree or a unit worktree) and sums each checkout's memory.
 */

import { readdirSync, readFileSync, readlinkSync, realpathSync } from "node:fs";
import { join, sep } from "node:path";
import { runBranch } from "./plan-paths.ts";

/** What a sample takes from the process scan. */
export type CheckoutMemory = {
  /** Unit worktrees with at least one process running in them. */
  units: number;
  /** Memory in kB by checkout label (`main`, `run/<name>`, `unit/<key>`), for checkouts with a process; keys sorted. */
  checkoutKb: Record<string, number>;
};

/**
 * The label of the checkout a working directory `cwd` is in, or null when it is outside the clone:
 * `unit/<key>` under `<main>/tmp/worktrees/`, `run/<name>` under `<main>/.claude/worktrees/`, and
 * `main` anywhere else in the main checkout.
 */
export function checkoutLabel(cwd: string, mainRoot: string): string | null {
  const root = mainRoot.endsWith(sep) ? mainRoot.slice(0, -1) : mainRoot;
  if (cwd !== root && !cwd.startsWith(root + sep)) return null;
  const rel = cwd.slice(root.length + 1).split(sep);
  if (rel[0] === "tmp" && rel[1] === "worktrees" && rel[2]) return `unit/${rel[2]}`;
  if (rel[0] === ".claude" && rel[1] === "worktrees" && rel[2]) return runBranch(rel[2]);
  return "main";
}

/** True when `error` is a system error with one of `codes`. */
function hasCode(error: unknown, ...codes: string[]): boolean {
  return codes.includes((error as NodeJS.ErrnoException | undefined)?.code ?? "");
}

/** The codes of a /proc read whose process exited since the listing (ENOENT, ESRCH) or is another user's (EACCES). */
const GONE_OR_NOT_OURS = ["ENOENT", "ESRCH", "EACCES"];

/** A process's memory in kB: `Pss` from `smaps_rollup` (shared pages split among their users), else `VmRSS` from `status`; null when neither reads. */
function processKb(pidDir: string): number | null {
  for (const [name, key] of [
    ["smaps_rollup", "Pss"],
    ["status", "VmRSS"],
  ] as const) {
    try {
      const m = new RegExp(`^${key}:\\s+(\\d+)\\s+kB`, "m").exec(readFileSync(join(pidDir, name), "utf8"));
      if (m) return Number(m[1]);
    } catch (error) {
      if (!hasCode(error, ...GONE_OR_NOT_OURS)) throw error; // gone, or not ours to read: try the next file
    }
  }
  return null;
}

/**
 * The working directory of every process in `procDir` that this user can read, as real paths; empty when there is no
 * `procDir`. A process that ends mid-scan, or another user's, is skipped.
 */
export function processCwds(procDir: string): string[] {
  let pids: string[];
  try {
    pids = readdirSync(procDir).filter((name) => /^\d+$/.test(name));
  } catch (error) {
    if (!hasCode(error, "ENOENT")) throw error; // no /proc
    return [];
  }
  const cwds: string[] = [];
  for (const pid of pids) {
    try {
      cwds.push(readlinkSync(join(procDir, pid, "cwd")).replace(/ \(deleted\)$/, ""));
    } catch (error) {
      if (!hasCode(error, ...GONE_OR_NOT_OURS)) throw error;
    }
  }
  return cwds;
}

/**
 * Scans `procDir` for processes whose working directory is in the clone at `mainRoot` and sums
 * their memory by checkout. A process that ends mid-scan, or whose working directory cannot be read
 * (another user's), is skipped.
 */
export function checkoutMemory(procDir: string, mainRoot: string): CheckoutMemory {
  const totals = new Map<string, number>();
  // A process's cwd link names the real path, so compare against the real path of the root.
  let root = mainRoot;
  try {
    root = realpathSync(mainRoot);
  } catch (error) {
    if (!hasCode(error, "ENOENT")) throw error; // a root that does not exist matches no process
  }
  let pids: string[] = [];
  try {
    pids = readdirSync(procDir).filter((name) => /^\d+$/.test(name));
  } catch (error) {
    if (!hasCode(error, "ENOENT")) throw error; // no /proc
    return { units: 0, checkoutKb: {} };
  }
  for (const pid of pids) {
    const pidDir = join(procDir, pid);
    let cwd: string;
    try {
      cwd = readlinkSync(join(pidDir, "cwd")).replace(/ \(deleted\)$/, "");
    } catch (error) {
      if (!hasCode(error, ...GONE_OR_NOT_OURS)) throw error;
      continue;
    }
    const label = checkoutLabel(cwd, root);
    if (label === null) continue;
    const kb = processKb(pidDir);
    if (kb === null) continue;
    totals.set(label, (totals.get(label) ?? 0) + kb);
  }
  const labels = [...totals.keys()].sort();
  return {
    units: labels.filter((label) => label.startsWith("unit/")).length,
    checkoutKb: Object.fromEntries(labels.map((label) => [label, totals.get(label)!])),
  };
}
