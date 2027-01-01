/**
 * How `npm run full-check` runs its checks (docs/meta/full-check.md): one after another over one checkout, each to a
 * verdict, with the results kept in tmp/logs/full-check.json. A check reads its command's output into failures, and
 * throws {@link NotRun} when the command did not finish, so a crash is never read as a pass.
 */
import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { clipTo } from "./clip.ts";
import type { TreeCode } from "./full-check-passes.ts";
import { LOW_MEMORY } from "../../.runner/node_modules/story-runner/src/exports/locks.ts";
import { stripAnsi } from "./verify.ts";

/** What names a failing case on its check's command line: the kind of name, and any one of the values that asks it again. */
export type Named = { by: string; values: readonly string[] };

/** One failure: `case` is the same on every commit where the case fails, `text` is its line, `named` how to ask it alone. */
export type Failure = { case: string; text: string; named?: Named };

/** A command's end: its exit code or the signal that stopped it, its stdout, and both streams as they came. */
export type Ran = { code: number | null; signal: NodeJS.Signals | null; stdout: string; out: string };

/** A checkout the checks run on. `npm` runs `npm run -s ARGS` there, and `at` is another checkout, its output in the same log. */
export interface Tree {
  root: string;
  npm: (args: readonly string[], env?: Readonly<Record<string, string>>) => Promise<Ran>;
  at: (root: string) => Tree;
}

/** What a finished check found. `note` is what the reader should know beside the failures. */
export type Found = { failures: Failure[]; note?: string | undefined };

export interface FullCheck {
  name: string;
  /** What a failure of the check is, for `--help`. */
  finds: string;
  /** The command it runs, as the reader would type it. */
  runs: string;
  /** Runs the check, or with `cases` only those, where each can be named ({@link Failure.named}). */
  run: (tree: Tree, cases?: readonly Failure[]) => Promise<Found>;
}

/** The check did not finish: it crashed, was stopped, or gave up for lack of memory. Neither a pass nor a failure. */
export class NotRun extends Error {}

/** The verdicts of a check. */
export type Verdict = "passed" | "failed" | "not run";

/** One check's last run: what it found, on which commit, and whether the code was that of a commit of `main`. */
export type CheckResult = {
  name: string;
  verdict: Verdict;
  seconds: number;
  /** When it ended, in ISO form. */
  at: string;
  failures: Failure[];
  note?: string | undefined;
  code: TreeCode;
};

/** Why a command that ended so did not finish, with the last line it printed that is no stack frame. */
export function endedText({ code, signal, out }: Ran): string {
  if (code === LOW_MEMORY) return "it gave up waiting for memory";
  const last = stripAnsi(out).split("\n").filter((line) => line.trim() && !/^\s+at /.test(line)).at(-1);
  return `it ${signal ? `was killed by ${signal}` : `exited ${code}`}${last === undefined ? " and printed nothing" : `; its last line: ${clipTo(last.trim(), 300)}`}`;
}

/**
 * The failures `read` finds in the output of a command that exits 0 on a pass and 1 on a failure, once it has printed
 * its last line, `finished`. Throws {@link NotRun} on any other end, and when the exit code and the failures disagree.
 */
export function failuresOf(ran: Ran, finished: RegExp, read: () => Failure[]): Failure[] {
  if ((ran.code !== 0 && ran.code !== 1) || !finished.test(stripAnsi(ran.out))) throw new NotRun(endedText(ran));
  const failures = read();
  if ((ran.code === 1) !== failures.length > 0) throw new NotRun(`it exited ${ran.code}, but its output names ${failures.length} failure(s)`);
  return failures;
}

/** What `runChecks` reaches outside the checks; a test swaps it. */
export interface RunDeps {
  /** Waits until the machine has the memory a heavy run needs; false when it gave up. */
  memory: (step: string) => Promise<boolean>;
  now: () => number;
  /** The code of the checkout, read before and after each check, since a check can take an hour. */
  code: () => TreeCode;
}

/** Runs `check` over `tree`, all of it or the named `cases`, once the machine has the memory. Throws {@link NotRun} when it did not finish. */
export async function runCheck(check: FullCheck, tree: Tree, memory: RunDeps["memory"], cases?: readonly Failure[]): Promise<Found> {
  if (!(await memory(check.name))) throw new NotRun("the machine did not have the memory it needs");
  return check.run(tree, cases);
}

/**
 * Runs `checks` one after another, each over the checkout `treeOf` gives it, and gives each result to `each` as it ends.
 * A check that did not finish is `not run`, with the reason as its note, and the next check still runs.
 */
export async function runChecks(checks: readonly FullCheck[], treeOf: (check: FullCheck) => Tree, deps: RunDeps, each: (result: CheckResult) => void): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  for (const check of checks) {
    const [start, before] = [deps.now(), deps.code()];
    let found: Pick<CheckResult, "verdict" | "failures" | "note">;
    try {
      const { failures, note } = await runCheck(check, treeOf(check), deps.memory);
      found = { verdict: failures.length ? "failed" : "passed", failures, note };
    } catch (error) {
      if (error instanceof Stopped) throw error;
      // A check's own bug is reported as its crash is, so the checks after it still run.
      found = { verdict: "not run", failures: [], note: error instanceof NotRun ? error.message : `the check itself crashed: ${error instanceof Error ? error.stack ?? error.message : String(error)}` };
    }
    const [end, after] = [deps.now(), deps.code()];
    const code = { ...after, differs: [...new Set([...before.differs, ...(before.head === after.head ? [] : [`HEAD, which moved from ${before.head.slice(0, 12)}`]), ...after.differs])] };
    const result: CheckResult = { name: check.name, seconds: Math.round((end - start) / 1000), at: new Date(end).toISOString(), ...found, code };
    results.push(result);
    each(result);
  }
  return results;
}

// ── What a run prints and keeps ──

/** The failures of a check as one line each. */
export const failureLines = (result: CheckResult): string[] => result.failures.map(({ text }) => `${result.name}: ${text.replace(/\s*\n\s*/g, "; ").trim()}`);

/** `48s`, `12 min` or `1 h 05 min`. */
export function spent(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

/** The line of a check: its verdict and its time. */
export function resultLine({ name, verdict, seconds, failures, note }: CheckResult): string {
  const count = failures.length ? `, ${failures.length} failure(s)` : "";
  return `${name}: ${verdict}${count} (${spent(seconds)})${note === undefined ? "" : `; ${note.split("\n")[0]}`}`;
}

/** Where a run's results are, from the checkout's root, and every failure as a line. */
export const RESULTS_REL = tmpRel("logs", "full-check.json");
export const LINES_REL = tmpRel("logs", "full-check.txt");
/** What the command of a check printed on its last run. */
export const outputRel = (check: string): string => tmpRel("logs", `full-check-${check}.log`);

/** The results `kept` with `result` in place of its check's last one, in the order of `names`. */
export function withResult(kept: readonly CheckResult[], result: CheckResult, names: readonly string[]): CheckResult[] {
  return [...kept.filter(({ name }) => name !== result.name), result].sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));
}

/** Writes the results and their failures' lines under `root`. */
export function writeResults(root: string, results: readonly CheckResult[]): void {
  mkdirSync(dirname(join(root, RESULTS_REL)), { recursive: true });
  writeFileSync(join(root, RESULTS_REL), `${JSON.stringify({ checks: results }, null, 2)}\n`);
  writeFileSync(join(root, LINES_REL), results.flatMap(failureLines).map((line) => `${line}\n`).join(""));
}

// ── A checkout's commands ──

/** A signal asked the run to stop. */
export class Stopped extends Error {
  constructor(readonly signal: NodeJS.Signals) {
    super(`stopped by ${signal}`);
  }
}

/**
 * Runs npm scripts in checkouts, one at a time. `stop` ends the command under way with everything it started, and makes
 * it and every later one throw {@link Stopped}, so each caller's `finally` runs.
 */
export class Commands {
  private stopped: NodeJS.Signals | undefined;
  private child: { pid?: number | undefined } | undefined;

  stop(signal: NodeJS.Signals): void {
    this.stopped = signal;
    if (this.child?.pid === undefined) return;
    try {
      process.kill(-this.child.pid, signal);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
      // fallback: a process already gone
    }
  }

  /** The checkout at `root`; `log` is the file each command's output is added to. */
  tree(root: string, log: string): Tree {
    return { root, npm: (args, env = {}) => this.run(root, log, args, env), at: (other) => this.tree(other, log) };
  }

  private async run(root: string, log: string, args: readonly string[], env: Readonly<Record<string, string>>): Promise<Ran> {
    if (this.stopped) throw new Stopped(this.stopped);
    mkdirSync(dirname(log), { recursive: true });
    appendFileSync(log, `$ npm run -s ${args.join(" ")}\n`);
    const ran = await new Promise<Ran>((resolve, reject) => {
      // A process group of its own, so that `stop` reaches what npm started. Output that goes to a pipe has no colors
      // unless FORCE_COLOR is set, and Vite, for one, takes FORCE_COLOR=0 as asking for them.
      const child = spawn("npm", ["run", "-s", ...args], { cwd: root, detached: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, FORCE_COLOR: undefined, ...env } });
      this.child = child;
      let [stdout, out] = ["", ""];
      child.stdout.setEncoding("utf8").on("data", (text: string) => ((stdout += text), (out += text), appendFileSync(log, text)));
      child.stderr.setEncoding("utf8").on("data", (text: string) => ((out += text), appendFileSync(log, text)));
      child.once("error", reject);
      child.once("close", (code, signal) => resolve({ code, signal, stdout, out }));
    });
    this.child = undefined;
    if (this.stopped) throw new Stopped(this.stopped);
    return ran;
  }
}
