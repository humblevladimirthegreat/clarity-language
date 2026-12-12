// The command at reload (docs/meta/procedures/queues.md#the-runner-ui): one shell command the user types into the runner
// UI, kept in tmp/state/queues/reload-command.json, that the launcher runs once at the runner's next reload, after the old
// child has exited and before the new one starts, so nothing of the runner is running while it does.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { logStamp } from "./run-queue-args.ts";
import { writeAtomic } from "./run-queue-settings.ts";

/** The command waiting for the next reload, and when it was set (ISO). */
export type ReloadCommand = { command: string; setAt: string };

/** A command longer than this is refused: one line typed into the page, not a script. */
export const MAX_COMMAND = 4000;

/** The file that holds the command waiting for the next reload. */
export function reloadCommandPath(root: string): string {
  return join(root, tmpRel("state", "queues", "reload-command.json"));
}

/** The command waiting for the next reload, or null with none (no file, or one that does not parse to a command). */
export function readReloadCommand(root: string): ReloadCommand | null {
  const file = reloadCommandPath(root);
  if (!existsSync(file)) return null;
  try {
    const read = JSON.parse(readFileSync(file, "utf8")) as Partial<ReloadCommand>;
    if (typeof read.command !== "string" || read.command.trim() === "") return null;
    return { command: read.command, setAt: typeof read.setAt === "string" ? read.setAt : "" };
  } catch (e) {
    // A file that is not JSON holds no command; one taken between the look and the read is none either.
    if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/**
 * Sets the command for the next reload, replacing any waiting one, or clears it when `command` is null or blank.
 * Answers the refusal for a command with a line break or one over `MAX_COMMAND` characters.
 */
export function setReloadCommand(root: string, command: string | null, now: Date = new Date()): { ok: boolean; message: string } {
  const text = command?.trim() ?? "";
  if (text === "") {
    const had = readReloadCommand(root) !== null;
    rmSync(reloadCommandPath(root), { force: true });
    return { ok: true, message: had ? "cleared the command at reload" : "no command was waiting for a reload" };
  }
  if (/[\r\n]/.test(text)) return { ok: false, message: "the command must be one line: join steps with && or ;" };
  if (text.length > MAX_COMMAND) return { ok: false, message: `the command is over ${MAX_COMMAND} characters` };
  writeAtomic(reloadCommandPath(root), `${JSON.stringify({ command: text, setAt: now.toISOString() }, null, 2)}\n`);
  return { ok: true, message: `the command runs at the runner's next reload: ${text}` };
}

/**
 * At a reload, in the launcher: takes the waiting command (deleting its file first, so it runs once even if the
 * launcher dies) and runs it with the user's `$SHELL` (`sh` without one) `-c` in `root`, its output and the log lines
 * before and after it sent to `emit`. Resolves with its exit code once it ends, or null with no command waiting. A
 * command that fails is logged and the reload goes on.
 */
export async function runReloadCommand(root: string, emit: (text: string | Buffer) => void, shell: string = process.env["SHELL"] || "sh"): Promise<number | null> {
  const waiting = readReloadCommand(root);
  rmSync(reloadCommandPath(root), { force: true });
  if (!waiting) return null;
  emit(`${logStamp()} run-queue: command at reload: ${waiting.command}\n`);
  const code = await new Promise<number>((done) => {
    const c = spawn(shell, ["-c", waiting.command], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    c.stdout!.on("data", (chunk: Buffer) => emit(chunk));
    c.stderr!.on("data", (chunk: Buffer) => emit(chunk));
    c.on("error", (e) => {
      emit(`run-queue: could not start the command at reload: ${e.message}\n`);
      done(127);
    });
    c.on("close", (exit, signal) => done(exit ?? (signal ? 128 : 1)));
  });
  emit(`${logStamp()} run-queue: command at reload exited ${code}${code === 0 ? "" : "; reloading anyway"}\n`);
  return code;
}
