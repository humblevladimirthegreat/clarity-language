/**
 * The waiting commands at reload (docs/meta/procedures/queues.md#commands-at-reload): shell commands set with
 * `npm run run-queue -- --at-reload`, by the user or a Claude Code session, that the runner's child runs in the main
 * checkout as it ends for a reload. Each is one file, `tmp/state/queues/reload-commands/<n>.json`, made by an exclusive
 * link, so two sessions may set one at once; one that ran or was taken back is in `done/` there, so no number comes
 * back. The one command of the runner UI's **At next reload** box is apart: `reload-command.ts`, which the launcher
 * runs. `beforeReload` is everything the child does at a reload: the packages first, then these commands.
 */
import { spawn } from "node:child_process";
import { linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { invariant } from "../../src/assert.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import type { GitRun } from "./git-run.ts";
import { mainCheckoutRoot } from "./heavy-lock.mjs";
import { reloadSync, type SyncIo } from "./node-modules-sync.ts";
import { MAX_COMMAND } from "./reload-command.ts";
import type { QueueArgs } from "./run-queue-args.ts";
import { grantEnv } from "./run-queue-grant.ts";
import { RELOAD_EXIT } from "./run-queue-modes.ts";
import { childEnv, signalGroup, track } from "./run-queue-procs.ts";
import type { StoryStanding } from "./run-queue-settings.ts";

/**
 * A command waiting for a reload: its number; the session that set it, null for the user; why; the story whose merge
 * it waits for, null for the next reload of any cause; and when it was set (ISO).
 */
export const waitingCommandSchema = z.object({
  n: z.number().int().positive(),
  command: z.string(),
  session: z.string().nullable(),
  reason: z.string(),
  after: z.string().nullable(),
  setAt: z.string(),
});
export type WaitingCommand = z.infer<typeof waitingCommandSchema>;

/** What a settings call answers: whether it did it, and its message. */
type Asked = { ok: boolean; message: string };

/** How long one command may run at a reload before it is ended. */
export const COMMAND_LIMIT_MS = 30 * 60_000;

/** How long a command's processes have between SIGTERM and SIGKILL, and its output pipes to close once it has exited. */
const END_GRACE_MS = 5_000;

/** The folder of the waiting commands, under the main checkout `root`. */
export function waitingFolder(root: string): string {
  return join(root, tmpRel("state", "queues", "reload-commands"));
}

const doneFolder = (root: string): string => join(waitingFolder(root), "done");

const isMissing = (e: unknown): boolean => (e as NodeJS.ErrnoException).code === "ENOENT";

/** The numbers of the command files in `folder`, lowest first; none when it is not there yet. */
function numbersIn(folder: string): number[] {
  try {
    return readdirSync(folder)
      .flatMap((name) => /^(\d+)\.json$/.exec(name)?.[1] ?? [])
      .map(Number)
      .sort((a, b) => a - b);
  } catch (e) {
    if (!isMissing(e)) throw e;
    return []; // no command was set yet
  }
}

/** The commands waiting under the main checkout `root`, in the order set. One taken between the look and the read is left out. */
export function waitingCommands(root: string): WaitingCommand[] {
  const folder = waitingFolder(root);
  return numbersIn(folder).flatMap((n) => {
    let text: string;
    try {
      text = readFileSync(join(folder, `${n}.json`), "utf8");
    } catch (e) {
      if (!isMissing(e)) throw e;
      return [];
    }
    return [waitingCommandSchema.parse(JSON.parse(text))];
  });
}

/** Moves command `n` to `done/`: true for the one caller that took it, false when another had. */
function take(root: string, n: number): boolean {
  mkdirSync(doneFolder(root), { recursive: true });
  try {
    renameSync(join(waitingFolder(root), `${n}.json`), join(doneFolder(root), `${n}.json`));
    return true;
  } catch (e) {
    if (!isMissing(e)) throw e;
    return false;
  }
}

/** Who set a command, in words: `the user`, or `session <id>`. */
export const writerWord = (session: string | null): string => (session === null ? "the user" : `session ${session}`);

/** When a command runs, in words: `at the next reload`, or `at the first reload after <story> merges`. */
export const whenWord = (after: string | null): string => (after === null ? "at the next reload" : `at the first reload after ${after} merges`);

/** A waiting command's line in `--status`. */
export function waitingLine(c: WaitingCommand): string {
  return `command ${c.n} ${whenWord(c.after)}: ${c.command} (set by ${writerWord(c.session)}: ${c.reason})`;
}

/**
 * Who a command line call comes from: null for the user, or the Claude Code session's id (`CLAUDE_CODE_SESSION_ID`, set
 * in every Bash call of a session beside `CLAUDECODE`); `refusal` for a session with no id, which could not be told
 * from another.
 */
export function callingSession(env: NodeJS.ProcessEnv): { session: string | null } | { refusal: string } {
  if (!env["CLAUDECODE"]) return { session: null };
  const id = env["CLAUDE_CODE_SESSION_ID"]?.trim();
  return id ? { session: id } : { refusal: "run-queue: a Claude Code session's command at reload needs its session id, and CLAUDE_CODE_SESSION_ID is not set" };
}

/** The refusal a session's Bash call for `command` in `root` would get from a hook, or null (`bashDenial`). */
export type SessionDenial = (command: string, root: string, session: string) => Promise<string | null>;

/** The real `SessionDenial`: each hook that denies a Bash call, by its own function. */
const hookDenial: SessionDenial = async (command, root, session) => {
  // Loaded by URL, here alone: the hooks are no part of the runner's own code (`runnerCode`), so an edit to one reloads no runner.
  const { bashDenial } = (await import(new URL("../hooks/bash-denials.mjs", import.meta.url).href)) as { bashDenial(input: object): string | null };
  return bashDenial({ tool_name: "Bash", tool_input: { command }, cwd: root, session_id: session });
};

/**
 * `--at-reload`: sets `ask.command` to run at a reload of the runner of the main checkout `root`, as the caller `env`
 * names. Refused: a blank or many-line command, one over `MAX_COMMAND` characters, a blank reason, an `after` that names
 * no story (`standing`), and from a session, a command a hook would deny it (`denial`).
 */
export async function setWaitingCommand(
  root: string,
  ask: { command: string; reason: string; after: string | null },
  opts: { env: NodeJS.ProcessEnv; standing: (id: string) => StoryStanding; denial?: SessionDenial; now?: Date },
): Promise<Asked> {
  const refused = (message: string): Asked => ({ ok: false, message });
  const caller = callingSession(opts.env);
  if ("refusal" in caller) return refused(caller.refusal);
  const { session } = caller;
  const command = ask.command.trim();
  const reason = ask.reason.trim().replace(/\s+/g, " ");
  if (command === "") return refused("run-queue: --at-reload wants a shell command");
  if (/[\r\n]/.test(command)) return refused("run-queue: the command at reload must be one line: join steps with && or ;");
  if (command.length > MAX_COMMAND) return refused(`run-queue: the command at reload is over ${MAX_COMMAND} characters`);
  if (reason === "") return refused("run-queue: --reason wants why the command is to run");
  if (ask.after !== null && opts.standing(ask.after) === "missing") return refused(`run-queue: no story ${ask.after} to wait for`);
  if (session !== null) {
    const denied = await (opts.denial ?? hookDenial)(command, root, session);
    if (denied !== null) return refused(`run-queue: a session may not run this command, so it may not set it at a reload: ${denied}`);
  }
  const n = write(root, { command, session, reason, after: ask.after, setAt: (opts.now ?? new Date()).toISOString() });
  return { ok: true, message: `run-queue: command ${n} runs ${whenWord(ask.after)}: ${command}\nTake it back with npm run run-queue -- --at-reload-remove ${n}` };
}

/** Writes `entry` under the next free number, which it returns: a link to a whole file, which fails when another caller took the number. */
function write(root: string, entry: Omit<WaitingCommand, "n">): number {
  const folder = waitingFolder(root);
  mkdirSync(folder, { recursive: true });
  const temp = join(folder, `${process.pid}.tmp`);
  try {
    for (let n = Math.max(0, ...numbersIn(folder), ...numbersIn(doneFolder(root))) + 1; ; n++) {
      writeFileSync(temp, `${JSON.stringify({ n, ...entry }, null, 2)}\n`);
      try {
        linkSync(temp, join(folder, `${n}.json`));
        return n;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      }
    }
  } finally {
    rmSync(temp, { force: true });
  }
}

/** `--at-reload-remove`: takes back command `n` for `session` (null for the user, who may take back any; a session only what it set). */
export function removeWaitingCommand(root: string, n: number, session: string | null): Asked {
  const found = waitingCommands(root).find((c) => c.n === n);
  if (!found) return { ok: false, message: `run-queue: no command ${n} waits for a reload` };
  if (session !== null && found.session !== session) return { ok: false, message: `run-queue: command ${n} was set by ${writerWord(found.session)}; a session takes back only a command it set itself` };
  if (!take(root, n)) return { ok: false, message: `run-queue: command ${n} no longer waits: it was just run or taken back` };
  return { ok: true, message: `run-queue: took back command ${n}: ${found.command}` };
}

/**
 * `--at-reload` and `--at-reload-remove` from any checkout `from` of the clone: set or taken back in the main checkout,
 * where the runner runs, as the caller `env` names. `standing(main, id)` reads a story there; `git` finds it.
 */
export async function askAtReload(
  from: string,
  args: Pick<QueueArgs, "atReload" | "atReloadRemove">,
  opts: { env: NodeJS.ProcessEnv; standing: (main: string, id: string) => StoryStanding; git?: GitRun; denial?: SessionDenial },
): Promise<Asked> {
  const main = mainCheckoutRoot(from, opts.git) ?? from;
  if (args.atReload) return setWaitingCommand(main, args.atReload, { env: opts.env, standing: (id) => opts.standing(main, id), ...(opts.denial ? { denial: opts.denial } : {}) });
  invariant(args.atReloadRemove !== undefined, "askAtReload: neither a command to set nor a number to take back");
  const caller = callingSession(opts.env);
  return "refusal" in caller ? { ok: false, message: caller.refusal } : removeWaitingCommand(main, args.atReloadRemove, caller.session);
}

/** What the commands' run at a reload reaches. */
export type AtReload = {
  /** The main checkout, where each command runs. */
  root: string;
  log(line: string): void;
  /** Takes a command's output. */
  emit(chunk: Buffer): void;
  /** Where the story a command waits for stands: `done` once it has merged. */
  standing(id: string): StoryStanding;
  /** Whether the runner was asked to stop (Ctrl-C) since: no further command starts then. */
  stopAsked(): boolean;
  /** Records what the runner is doing, for `--status`. */
  doing(line: string): void;
  /** The shell; the user's `$SHELL` (`sh` without one) when not given. */
  shell?: string;
  /** `COMMAND_LIMIT_MS` when not given. */
  limitMs?: number;
};

/**
 * The environment of a command: the runner's, without what marks its child or a session (`grantEnv`), and for a
 * session's command `CLAUDECODE` set, so that the backlog's store takes what it writes as an agent's.
 */
export function commandEnv(session: string | null, env: NodeJS.ProcessEnv = childEnv()): NodeJS.ProcessEnv {
  return { ...grantEnv(env), ...(session === null ? {} : { CLAUDECODE: "1" }) };
}

/** Runs one command to its end or its limit, in a process group of its own that a hard stop ends too: how it ended, in words, and whether that was well. */
async function runOne(d: AtReload, c: WaitingCommand): Promise<{ ok: boolean; how: string }> {
  const limitMs = d.limitMs ?? COMMAND_LIMIT_MS;
  const child = track(spawn(d.shell ?? (process.env["SHELL"] || "sh"), ["-c", c.command], { cwd: d.root, env: commandEnv(c.session), stdio: ["ignore", "pipe", "pipe"], detached: true }));
  child.stdout!.on("data", (chunk: Buffer) => d.emit(chunk));
  child.stderr!.on("data", (chunk: Buffer) => d.emit(chunk));
  let late = false;
  const timers: NodeJS.Timeout[] = [];
  const later = (ms: number, act: () => void): void => void timers.push(setTimeout(act, ms));
  const end = await new Promise<{ ok: boolean; how: string }>((done) => {
    const exited = (code: number | null, signal: string | null): void =>
      done(late ? { ok: false, how: `ran out of its ${Math.round(limitMs / 60_000)} minutes and was ended` } : { ok: code === 0, how: code === null ? `was ended by ${signal}` : `exited ${code}` });
    later(limitMs, () => {
      late = true;
      signalGroup(child, "SIGTERM");
      later(END_GRACE_MS, () => signalGroup(child, "SIGKILL"));
    });
    child.on("error", (e) => done({ ok: false, how: `did not start (${e.message})` }));
    child.on("close", exited);
    // A process the command left running holds its pipes open, so `close` may never come: its exit is enough.
    child.on("exit", (code, signal) => later(END_GRACE_MS, () => exited(code, signal)));
  });
  for (const timer of timers) clearTimeout(timer);
  child.stdout!.destroy();
  child.stderr!.destroy();
  return end;
}

/**
 * Runs each waiting command that is due, in the order set: one with no `after`, or whose story has merged. A command
 * is taken before it runs, so it runs once even if the runner dies; one that fails or runs out of time is logged with
 * its writer, and the next one runs.
 */
export async function runWaitingCommands(d: AtReload): Promise<void> {
  for (const c of waitingCommands(d.root)) {
    if (d.stopAsked()) return;
    if (c.after !== null && d.standing(c.after) !== "done") continue;
    if (!take(d.root, c.n)) continue;
    d.log(`run-queue: command ${c.n} at reload, set by ${writerWord(c.session)} (${c.reason}): ${c.command}`);
    d.doing(`reloading: running command ${c.n} at reload`);
    const { ok, how } = await runOne(d, c);
    d.log(`run-queue: command ${c.n} at reload, set by ${writerWord(c.session)}, ${how}${ok ? "" : "; the reload goes on"}`);
  }
}

/**
 * What the runner's child does once its run has ended for a reload (every slot ended, the lock still its own): brings
 * the main checkout's packages in step (`reloadSync`, `builds` its session builds), then runs the waiting commands. It
 * runs here and not in the launcher, which keeps its launch code, nor in the new child, which cannot start without a
 * package its code imports. `code` is the child's exit code: `RELOAD_EXIT`; 2, with `why`, when the packages could not
 * be brought in step; or 0 when the runner was asked to stop meanwhile, a graceful stop.
 */
export async function beforeReload(d: AtReload & { sync: SyncIo; builds: () => readonly string[] }): Promise<{ code: number; why: string | null }> {
  const why = await reloadSync(d.sync, d.root, d.builds);
  if (why !== null) return { code: 2, why };
  try {
    await runWaitingCommands(d);
    // fallback: a command's file or the backlog that does not read is reported, and holds back no reload
  } catch (e) {
    d.log(`run-queue: the commands at reload stopped, those left still waiting: ${e instanceof Error ? e.message : String(e)}`);
  }
  return { code: d.stopAsked() ? 0 : RELOAD_EXIT, why: null };
}
