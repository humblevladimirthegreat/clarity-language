/**
 * Runs the commands that the project's settings name (`project-settings.ts`, runner/docs/project-settings.md). A command
 * line is a list of arguments: its placeholders are filled here, each value as one argument, and no shell reads it, so a
 * path with a space, a quote or a `$` arrives as it is. A command passed when it exits 0. It may write what it found at
 * `{result}`, as `checkResultSchema` says.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";

import { LOW_MEMORY } from "./heavy-lock.mjs";
import type { Placeholder, RunSpec } from "./project-settings.ts";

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

/** The command line `argv` as a person would type it: an argument that a shell would take apart or fill in is quoted. */
export function commandText(argv: readonly string[]): string {
  return argv.map((arg) => (/^[\w@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", "'\\''")}'`)).join(" ");
}

/** What a check may write at `{result}`. */
export const checkResultSchema = z.strictObject({
  errors: z
    .array(
      z.strictObject({
        message: z.string(),
        files: z.array(z.string()).default([]).describe("The files the error is in, from the root. An error in a file that a later cluster still owns does not fail the gate; one with no file does."),
        always: z.boolean().default(false).describe("Fails the gate whoever owns the files."),
        later: z.boolean().default(false).describe("A later command of `gate` finds it too, such as a failed test that the whole suite runs again, so it is left to that one. After the last command it counts as any other."),
      }),
    )
    .default([])
    .describe("Each new error. A check that fails and names none here fails the gate."),
  reused: z.string().nullable().default(null).describe("The commit whose earlier pass this one took over."),
  complete: z.boolean().default(false).describe("This pass stands for the whole of `full`, so the gate runs no more of it."),
});
export type CheckResult = z.infer<typeof checkResultSchema>;

/** A file at `{result}` that is no result: cut short, or of another shape. */
export class CheckResultError extends Error {}

/** The result a check wrote at `file`: null when it wrote none; throws a `CheckResultError` on a file that is not one. */
export function readCheckResult(file: string): CheckResult | null {
  if (!existsSync(file)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new CheckResultError(`the check's result at ${file} is not JSON: ${error.message}`);
  }
  const parsed = checkResultSchema.safeParse(raw);
  if (!parsed.success) throw new CheckResultError(`the check's result at ${file} is not one: ${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** The exit code of a check that was stopped at its time limit. */
export const CHECK_TIMED_OUT = 124;

/** The exit codes of a check that found nothing out: stopped at its limit, not to be run, not found, or given up waiting for memory. */
const NO_VERDICT: ReadonlySet<number> = new Set([CHECK_TIMED_OUT, 126, 127, LOW_MEMORY]);

/** Whether a check that exited `code` ran to its end, so that its failure says something of the code it checked. */
export const ranToEnd = (code: number): boolean => !NO_VERDICT.has(code);

/** How long a check that is told to end at its time limit has before it is killed. */
const GRACE_MS = 10_000;

/** Takes a heavy slot of the machine, then runs the command after it (`runner/src/run-heavy.mjs`). */
const RUN_HEAVY = join(import.meta.dirname, "..", "run-heavy.mjs");

/** Where a check runs and what it leaves. */
export type CheckRun = {
  cwd: string;
  values?: CommandValues;
  /** The file its output goes to; without it, the output goes to this process's. */
  log?: string;
  /** The file its stdout goes to, apart from the rest of its output. */
  stdout?: string;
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
  const values = { worktree: run.cwd, ...run.values };
  const argv = fillCommand(command, values);
  const added = Object.fromEntries(Object.entries(spec.env).map(([name, value]) => [name, fillCommand([value], values)[0]]));
  if (run.values?.result !== undefined) {
    mkdirSync(dirname(run.values.result), { recursive: true });
    rmSync(run.values.result, { force: true });
  }
  const limit = spec.minutes * 60_000;
  const heavy = spec.weight === "heavy";
  const [program, ...args] = heavy ? [process.execPath, RUN_HEAVY, ...argv] : argv;
  const env = { ...(run.env ?? process.env), ...added, ...(heavy ? { HEAVY_RUN_TIMEOUT_MS: String(limit) } : {}) };
  const opened: number[] = [];
  const open = (file: string | undefined): number | null => {
    if (file === undefined) return null;
    mkdirSync(dirname(file), { recursive: true });
    const fd = openSync(file, "w");
    opened.push(fd);
    return fd;
  };
  try {
    const log = open(run.log) ?? "inherit";
    const child = spawn(program!, args, { cwd: run.cwd, env, stdio: ["ignore", open(run.stdout) ?? log, log], detached: true });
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
    for (const fd of opened) closeSync(fd);
  }
}
