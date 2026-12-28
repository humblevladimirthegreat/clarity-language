/**
 * A sample project of `runner/samples/` as a repository of its own in a temporary folder, for the tests that run its
 * stories from start to merge: the runner installed in it, set up, its first commit made, and the stand-in for the
 * agent (`runner/samples/claude.mjs`) as the `claude` that everything started in it finds.
 */
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";

import { installRunner } from "./installed-project.ts";
import { listProcs } from "./run-queue-procs.ts";
import { PROGRAM } from "./runner-commands.ts";

const SAMPLES = join(import.meta.dirname, "..", "..", "samples");
/** How long one command may take before it counts as hung. */
const COMMAND_MS = 50_000;

/** How a command ended, and all it printed. */
export type Ran = { status: number | null; out: string };

export class SampleProject {
  readonly root: string;
  readonly #base: string;
  readonly #env: NodeJS.ProcessEnv;

  /** `agent` is the folder of what the stand-in does (`claude.mjs` says how). */
  constructor(agent: string) {
    this.#base = realpathSync(mkdtempSync(join(tmpdir(), "sample-project-")));
    this.root = join(this.#base, "project");
    const [home, bin] = [join(this.#base, "home"), join(this.#base, "bin")];
    for (const dir of [this.root, home, bin]) mkdirSync(dir);
    symlinkSync(join(SAMPLES, "claude.mjs"), join(bin, "claude"));
    // Nothing else of this process's environment: a variable of npm's, or of the Claude Code session the tests may run in, would reach the runner.
    this.#env = { HOME: home, PATH: [bin, process.env["PATH"]].join(delimiter), TMPDIR: tmpdir(), LANG: "C.UTF-8", SAMPLE_AGENT: agent };
  }

  /** Sample `name` of `runner/samples/`, as its user has it before the first run: its stories ranked in the order of `stories`. */
  static open(name: string, stories: readonly string[]): SampleProject {
    const sample = new SampleProject(join(SAMPLES, name, "agent"));
    cpSync(join(SAMPLES, name, "project"), sample.root, { recursive: true });
    installRunner(sample.root);
    sample.startRepository();
    sample.runner("setup");
    sample.git("add", ".");
    sample.git("commit", "--quiet", "--message=the project");
    sample.runner("backlog", "migrate", "--write");
    for (const [i, story] of stories.entries()) sample.runner("backlog", "priority", story, String(i + 1));
    return sample;
  }

  /** Makes the project a Git repository, with a user who can commit. */
  startRepository(): void {
    this.git("init", "--quiet", "--initial-branch=main");
    for (const [key, value] of [["user.name", "sample"], ["user.email", "sample@example.invalid"]] as const) this.git("config", key, value);
  }

  /** Runs a command in the project, whatever its exit. */
  tried(command: string, ...args: string[]): Ran {
    const { status, stdout, stderr, error } = spawnSync(command, args, { cwd: this.root, env: this.#env, encoding: "utf8", timeout: COMMAND_MS });
    if (error) throw new Error(`${command} ${args.join(" ")}: ${error.message}:\n${stdout}${stderr}`, { cause: error });
    return { status, out: `${stdout}${stderr}` };
  }

  /** What a command that must pass prints. */
  passes(command: string, ...args: string[]): string {
    const { status, out } = this.tried(command, ...args);
    if (status !== 0) throw new Error(`${command} ${args.join(" ")} exited ${status}:\n${out}`);
    return out;
  }

  git(...args: string[]): string {
    return this.passes("git", ...args);
  }

  /** One of the runner's commands, which must pass. */
  runner(...args: string[]): string {
    return this.passes(join(this.root, PROGRAM), ...args);
  }

  /** The arguments of a run of the queue, which starts the agent as a process and skips each story's retro. */
  static queueArgs(...args: string[]): string[] {
    return ["run-queue", "--ceiling", "90", "--skip-retro", "--transport", "process", ...args];
  }

  /**
   * Starts the queue, and ends it with every process it started, as a machine that dies does, once `file` is there: a
   * script of the stand-in makes it and then waits.
   */
  async cutOff(file: string, ...args: string[]): Promise<string> {
    const child: ChildProcess = spawn(join(this.root, PROGRAM), SampleProject.queueArgs(...args), { cwd: this.root, env: this.#env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    for (const stream of [child.stdout!, child.stderr!]) stream.on("data", (chunk: Buffer) => void (out += String(chunk)));
    const closed = new Promise((done) => child.on("close", done));
    const until = performance.now() + COMMAND_MS;
    while (!existsSync(join(this.root, file)) && child.exitCode === null && performance.now() < until) await pause(20);
    const reached = existsSync(join(this.root, file));
    this.#killAll();
    await closed;
    if (!reached) throw new Error(`the run never made ${file}:\n${out}`);
    return out;
  }

  /** Kills each process that works in the project. */
  #killAll(): void {
    for (const { pid, cwd } of listProcs()) if (cwd === this.root || cwd.startsWith(`${this.root}/`)) process.kill(pid, "SIGKILL");
  }

  remove(): void {
    this.#killAll();
    rmSync(this.#base, { recursive: true, force: true });
  }
}
