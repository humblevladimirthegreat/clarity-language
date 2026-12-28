/**
 * Runs the commands that the project's settings name (`project-settings.ts`, docs/meta/project-settings.md). A command
 * line is a list of arguments: its placeholders are filled here, each value as one argument, and no shell reads it, so a
 * path with a space, a quote or a `$` arrives as it is. A command passed when it exits 0. It may write what it found at
 * `{result}`, as `checkResultSchema` says.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";

import { placeholdersIn, type Placeholder, type RunSpec } from "./project-settings.ts";

/** What fills a command line's placeholders. */
export type CommandValues = Partial<Record<Exclude<Placeholder, "files">, string>> & { files?: readonly string[] };

/** Command line `command` with its placeholders filled from `values`; throws on one that has no value. */
export function fillCommand(command: readonly string[], values: CommandValues): string[] {
  return command.flatMap((arg) => {
    if (arg === "{files}") {
      if (values.files === undefined) throw new Error("the command names {files}, and no files are given");
      return [...values.files];
    }
    // One pass over the argument, so a value that itself holds `{main}` or `$&` stays as it is.
    return [arg.replace(/\{([A-Za-z]+)\}/g, (_, name: string) => {
      const value = values[name as keyof CommandValues];
      if (typeof value !== "string") throw new Error(`the command names {${name}}, which has no value here: ${command.join(" ")}`);
      return value;
    })];
  });
}

/** Whether `command` names placeholder `name`. */
export const names = (command: readonly string[], name: Placeholder): boolean => command.some((arg) => placeholdersIn(arg).includes(name));

/** What a check may write at `{result}`. */
export const checkResultSchema = z.strictObject({
  errors: z
    .array(
      z.strictObject({
        message: z.string(),
        files: z.array(z.string()).default([]).describe("The files the error is in, from the root. An error in a file that a later cluster still owns does not fail the gate; one with no file does."),
        always: z.boolean().default(false).describe("Fails the gate whoever owns the files."),
      }),
    )
    .default([])
    .describe("Each new error, but for the failed tests that `failures` prints."),
  reused: z.string().nullable().default(null).describe("The commit whose earlier pass this one took over."),
  complete: z.boolean().default(false).describe("This pass stands for the whole of `full`, so the gate runs no more of it."),
});
export type CheckResult = z.infer<typeof checkResultSchema>;

/** The result a check wrote at `file`: null when it wrote none; throws on one of another shape. */
export function readCheckResult(file: string): CheckResult | null {
  if (!existsSync(file)) return null;
  const parsed = checkResultSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!parsed.success) throw new Error(`the check's result at ${file} is not one: ${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** The exit code of a check that was stopped at its time limit. */
export const CHECK_TIMED_OUT = 124;

/** How long a check that is told to end at its time limit has before it is killed. */
const GRACE_MS = 10_000;

/** Takes a heavy slot of the machine, then runs the command after it (`scripts/run-heavy.mjs`). */
const RUN_HEAVY = join(import.meta.dirname, "..", "run-heavy.mjs");

/** Where a check runs and what it leaves. */
export type CheckRun = {
  cwd: string;
  values?: CommandValues;
  /** The file its output goes to; without it, the output goes to this process's. */
  log?: string;
  /** The environment it starts from; default: this process's. */
  env?: NodeJS.ProcessEnv;
  /** Counts the child among those a hard stop ends (`track`, run-queue-procs.ts). */
  track?: (child: ChildProcess) => ChildProcess;
};

/**
 * Runs `command` as `spec` says, in a process group of its own, and waits for it: its exit code, 127 when it did not
 * start, `CHECK_TIMED_OUT` when its time ran out. A result an earlier run left at `values.result` is removed first. A
 * `heavy` one's time starts once it has its slot.
 */
export async function runCheck(command: readonly string[], spec: RunSpec, run: CheckRun): Promise<number> {
  const argv = fillCommand(command, { worktree: run.cwd, ...run.values });
  if (run.values?.result !== undefined) {
    mkdirSync(dirname(run.values.result), { recursive: true });
    rmSync(run.values.result, { force: true });
  }
  const limit = spec.minutes * 60_000;
  const heavy = spec.weight === "heavy";
  const [program, ...args] = heavy ? [process.execPath, RUN_HEAVY, ...argv] : argv;
  const env = { ...(run.env ?? process.env), ...spec.env, ...(heavy ? { HEAVY_RUN_TIMEOUT_MS: String(limit) } : {}) };
  if (run.log !== undefined) mkdirSync(dirname(run.log), { recursive: true });
  const fd = run.log === undefined ? null : openSync(run.log, "w");
  try {
    const out = fd ?? "inherit";
    const child = spawn(program!, args, { cwd: run.cwd, env, stdio: ["ignore", out, out], detached: true });
    run.track?.(child);
    return await new Promise<number>((resolve) => {
      let timedOut = false;
      const end = (signal: NodeJS.Signals): void => {
        try {
          process.kill(-child.pid!, signal);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error; // the group has gone already
        }
      };
      let kill: NodeJS.Timeout | undefined;
      const timer = heavy
        ? undefined
        : setTimeout(() => {
            timedOut = true;
            end("SIGTERM");
            kill = setTimeout(() => end("SIGKILL"), GRACE_MS);
          }, limit);
      const settle = (code: number): void => {
        clearTimeout(timer);
        clearTimeout(kill);
        resolve(timedOut ? CHECK_TIMED_OUT : code);
      };
      child.on("error", () => settle(127));
      child.on("close", (code) => settle(code ?? 1));
    });
  } finally {
    if (fd !== null) closeSync(fd);
  }
}
