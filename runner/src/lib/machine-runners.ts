/**
 * The runners on this machine, of every project that names the same machine's folder (runner/docs/slots.md#one-machine).
 * Each runner keeps one file there, with who it is and what it is at, and writes it again at a steady interval; the
 * status and the runner page list the others, and each load sample counts their stories. Another project's runner may
 * be of another version, so a field may be added to the file, and none taken out or given another meaning.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { z } from "zod";

import { holderOf, holderState, type Machine, realMachine, sinceStamp, steadyStamp } from "./live-process.mjs";
import { cloneName, machineFolder, projectName } from "./machine-folder.ts";
import type { MachineRunner, RunnerFacts } from "./machine-runner-text.ts";

/** How often a runner writes its file again. */
export const RUNNER_BEAT_MS = 30_000;

/** How old the file of a runner in another container may be before the runner counts as gone: four missed writes. */
export const RUNNER_FRESH_MS = 2 * 60_000;

/** A runner's file: the process, as a lock names its holder, the steady clock's stamp of the write, and the facts. */
const recordSchema = z.object({
  pid: z.number().int(),
  start: z.number().int().optional(),
  boot: z.string().optional(),
  host: z.string().optional(),
  stamp: z.object({ at: z.number(), boot: z.string().optional() }),
  project: z.string(),
  root: z.string(),
  started: z.string().nullable(),
  stories: z.array(z.object({ id: z.string(), stage: z.string() })),
  idle: z.string().nullable(),
});

/** Where the environment and the machine are read from, for a test. */
type Where = { env?: NodeJS.ProcessEnv; machine?: Machine };

/** The file of the runner of the clone whose main checkout is `mainRoot`. */
export function runnerFile(mainRoot: string, env: NodeJS.ProcessEnv = process.env): string {
  return join(machineFolder(mainRoot, env), "runners", `${cloneName(mainRoot)}.json`);
}

/**
 * Tells the machine's other runners of this process, the runner of the clone at `mainRoot`: writes its file at once and
 * then every `intervalMs` (on an `unref`'d timer), with what `facts` says it is at. A failed write is skipped, never
 * thrown. Returns the function that takes the file away as the run ends; a runner that dies leaves it, and its readers
 * see that its process is gone.
 */
export function announceRunner(opts: { mainRoot: string; started: string | null; facts: () => RunnerFacts; intervalMs?: number } & Where): () => void {
  const { mainRoot, started, facts, intervalMs = RUNNER_BEAT_MS, env = process.env, machine = realMachine } = opts;
  const file = runnerFile(mainRoot, env);
  const project = projectName(mainRoot) ?? basename(mainRoot);
  const write = () => {
    try {
      const record: z.infer<typeof recordSchema> = { ...holderOf(process.pid, machine), stamp: steadyStamp(machine), project, root: mainRoot, started, ...facts() };
      mkdirSync(dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      writeFileSync(tmp, `${JSON.stringify(record)}\n`);
      renameSync(tmp, file);
    } catch { // fallback: optional data, the file never stops its runner; the others see what the last write said
    }
  };
  write();
  const timer = setInterval(write, intervalMs);
  timer.unref();
  return () => {
    clearInterval(timer);
    try {
      rmSync(file, { force: true });
    } catch { // fallback: best-effort cleanup, a file left behind names a process that is gone
    }
  };
}

/** The text of `file`, or null when it is gone, as after its runner ended. */
function textIfThere(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return null;
  }
}

/** `text` as a runner's record; null when it is not one. */
function recordIn(text: string): z.infer<typeof recordSchema> | null {
  try {
    return recordSchema.parse(JSON.parse(text));
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) return null; // `otherRunners` names the file
    throw error;
  }
}

/**
 * The runners on the machine beside the one of the clone at `mainRoot`, by file name. A runner whose process is gone is
 * left out, and so is one in another container, where nobody here can look its pid up, once its file is older than
 * `RUNNER_FRESH_MS`.
 */
export function otherRunners(mainRoot: string, { env = process.env, machine = realMachine }: Where = {}): MachineRunner[] {
  const own = runnerFile(mainRoot, env);
  const dir = dirname(own);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json") && name !== basename(own))
    .sort()
    .flatMap((name): MachineRunner[] => {
      const file = join(dir, name);
      const text = textIfThere(file);
      if (text === null) return [];
      const record = recordIn(text);
      if (record === null) return [{ project: basename(name, ".json"), root: file, host: null, started: null, stories: [], idle: "its file does not read" }];
      const state = holderState(record, machine);
      const age = sinceStamp(record.stamp, machine);
      if (state === "dead" || (state === "elsewhere" && (age === null || age > RUNNER_FRESH_MS))) return [];
      const { project, root, started, stories, idle } = record;
      return [{ project, root, host: state === "elsewhere" ? (record.host ?? null) : null, started, stories, idle }];
    });
}

/** How many stories the machine's other runners have under way, for a load sample. */
export function otherStories(mainRoot: string, where: Where = {}): number {
  return otherRunners(mainRoot, where).reduce((sum, runner) => sum + runner.stories.length, 0);
}
