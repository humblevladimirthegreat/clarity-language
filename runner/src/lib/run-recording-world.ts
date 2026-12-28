/**
 * What the recorder (`run-recorder.ts`) and the replay (`run-replay.ts`) of a run share: how a path, an argument or a
 * text reads in a recording, the files of a world, which git commands are acts, and a runner's process that dies.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import type { Command } from "./backlog-commands.ts";
import type { AgentLaunch } from "./run-queue-procs.ts";
import type { PhaseLaunch } from "./run-queue-phases.ts";
import type { Act, RunFiles } from "./run-recording-schema.ts";
import { STORE_VERSION_FILE } from "./run-queue-reload.ts";
import { mergeLockPath } from "./runner-lock.ts";
import { type CheckRun, fillCommand } from "./project-checks.ts";
import type { Checkout } from "./checkouts.ts";

/** The names a recording gives the runner's own files, in place of the paths of this code. */
const OWN_FILES: readonly (readonly [string, string])[] = [
  [STORE_VERSION_FILE, "{store version file}"],
  ["runner/src/run-queue.ts", "{runner file 1}"],
  ["runner/src/lib/runner-lock.ts", "{runner file 2}"],
];

/** `value` with each text in it passed through `change`, its keys too. */
function mapText<T>(value: T, change: (text: string) => string): T {
  if (typeof value === "string") return change(value) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => mapText(v, change)) as T;
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).flatMap(([k, v]) => (v === undefined ? [] : [[change(k), mapText(v, change)]]))) as T;
}

/** `value` as a recording writes it: the world's folders and the runner's own files by their marks, unset fields left out. */
export function marked<T>(root: string, value: T): T {
  return mapText(value, (t) => OWN_FILES.reduce((s, [path, mark]) => s.replaceAll(path, mark), t.replaceAll(join(root, "wt"), "{runs}").replaceAll(root, "{main}")));
}

/** `value` of a recording as the world at `root` reads it: `marked` undone. */
export function unmarked<T>(root: string, value: T): T {
  return mapText(value, (t) => OWN_FILES.reduce((s, [path, mark]) => s.replaceAll(mark, path), t.replaceAll("{runs}", join(root, "wt")).replaceAll("{main}", root)));
}

/** The name of the checkout at `cwd` in the world at `root`; a folder that is neither the main one nor a run's by its mark. */
export function checkoutName(root: string, cwd: string): string {
  if (cwd === root) return "main";
  return dirname(cwd) === join(root, "wt") ? `run/${basename(cwd)}` : marked(root, cwd);
}

/** The folder of the checkout a recording names `name`. */
export function checkoutPath(root: string, name: string): string {
  if (name === "main") return root;
  return name.startsWith("run/") ? join(root, "wt", name.slice("run/".length)) : unmarked(root, name);
}

/** The git commands that change something: each is an act. Any other is a question. */
const GIT_WRITES = new Set("add branch checkout clean commit fetch merge mv push rebase reset restore rm tag worktree".split(" "));
export const isGitWrite = (args: readonly string[]): boolean => GIT_WRITES.has(args[0] ?? "");

/** The fields of a launch a recording keeps: never its prompt, nor what only a log reads. */
export function launchFields(launch: PhaseLaunch | AgentLaunch): Record<string, unknown> {
  const { prompt: _prompt, cwd: _cwd, id: _id, role: _role, ended, lineFields: _lineFields, ...rest } = launch as PhaseLaunch & AgentLaunch;
  return { ...rest, ...(typeof ended === "boolean" ? { ended } : {}) };
}

/** The script and the arguments of `argv` when it is `npm run -s <script> -- <args>`; null for any other command line. */
export function npmScript(argv: readonly string[]): { script: string; args: string[] } | null {
  const [npm, run, quiet, script, dashes, ...args] = argv;
  if (npm !== "npm" || run !== "run" || quiet !== "-s" || script === undefined || (dashes !== undefined && dashes !== "--")) return null;
  return { script, args };
}

/** The act of the check `command` that the runner starts by `run`, call `call`. */
export function checkAct(root: string, command: readonly string[], run: CheckRun, call: number): Act {
  const argv = fillCommand(command, { worktree: run.cwd, ...run.values });
  const where = checkoutName(root, run.cwd);
  const script = npmScript(argv);
  return script ? { act: "check", call, in: where, ...script } : { act: "process", call, in: where, command: argv };
}

/** Paths under a world's root no recording holds: git's own, the packages an install makes, and the locks, which name this machine's processes. */
const skipped = (root: string, path: string): boolean => [".git", "node_modules"].includes(basename(path)) || path === mergeLockPath(root);

/** Every text file under the world at `root`, by its absolute path. */
export function filesUnder(root: string): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (skipped(root, path)) continue;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) out.set(path, readFileSync(path, "utf8"));
    }
  };
  walk(root);
  return out;
}

/** What changed in the world at `root` since `before`, as a recording's files. */
export function filesSince(root: string, before: ReadonlyMap<string, string>): RunFiles {
  const now = filesUnder(root);
  const at = (path: string): { in: string; path: string } => {
    const [top, id] = relative(root, path).split("/");
    const checkout = top === "wt" && id !== undefined ? join(root, "wt", id) : root;
    return { in: checkoutName(root, checkout), path: relative(checkout, path) };
  };
  const written = [...now].filter(([path, text]) => before.get(path) !== text).map(([path, text]) => ({ ...at(path), text: marked(root, text) as string | null }));
  return [...written, ...[...before.keys()].filter((path) => !now.has(path)).map((path) => ({ ...at(path), text: null }))];
}

/** Writes a recording's `files` into the world at `root`. */
export function writeFiles(root: string, files: RunFiles): void {
  for (const { in: name, path, text } of files) {
    const file = join(checkoutPath(root, name), path);
    if (text === null) rmSync(file, { force: true });
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, unmarked(root, text));
    }
  }
}

/** Thrown into a runner whose process a recording ends within a call that does not wait. */
export class Died extends Error {
  override name = "Died";
}

/** A pid no process has: above the largest Linux gives. */
const NO_PID = 2 ** 22 + 1;

/** Leaves the locks of the world at `root` as a dead runner's: the merge lock, when it is held, names no live process. */
export function orphanLocks(root: Checkout): void {
  const file = mergeLockPath(root);
  if (!existsSync(file)) return;
  const [, since] = readFileSync(file, "utf8").split("\n");
  writeFileSync(file, `${NO_PID}\n${since}\n`);
}

/** An act without its `call`, which only ties it to its answer: what two acts are compared by. */
export function actKey(act: Act): Omit<Act, "call"> {
  const { call: _call, ...rest } = act as Act & { call?: number };
  return rest;
}

/** The act of a command the runner sends the store, with whose name it goes under when that is not the runner's own. A wait it measured itself is a mark, since no two runs take the same time; that a merged story goes on to its optimize is no act, as a `moved` is none. */
export function recordAct(command: Command, by: string): Act {
  if (command.kind === "done" && command.optimize !== undefined) {
    const { optimize: _next, ...done } = command;
    return recordAct(done, by);
  }
  return { act: "record", ...(by === "runner" ? {} : { by }), command: command.kind === "merge-waited" && command.ms > 0 ? { ...command, ms: "{measured}" } : command };
}
