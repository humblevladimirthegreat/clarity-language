#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: refuse a bare `cd` into `<project>/tmp/worktrees/`
 * in the phase owner's session, where the `cd` persists and moves the whole
 * session into the worktree. Wired in .claude/settings.json. A statement that
 * starts with `cd` (not inside parentheses or a substitution) whose target resolves under the
 * worktrees folder is refused unless the hook input's `agent_type` is one of
 * WORKER_TYPES, or is `phase-owner` with an `agent_id` (an owner that runs
 * as a subagent of the driver session, the run key `transport` `session`):
 * a subagent's `cd` does not persist, and workers need `cd <wt> && …`. A
 * `-p` owner (`phase-owner` with no `agent_id`) is a main session, so it is
 * refused. Use `git -C <wt> …` or `( cd <wt> && … )` instead. A run
 * worktree (`<project>/.claude/worktrees/<id>`) is never refused: an owner
 * that runs as a subagent works in its own with `cd <run worktree> && …`.
 * A command the shell reader cannot read runs.
 *
 * Exit 2 with a message on stderr blocks the call; exit 0 lets it run.
 * A crash blocks the call (`failClosed`).
 */
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { readCommand, textsOf } from "./shell-read.mjs";

const WORKER_TYPES = new Set(["worker", "checkpoint-writer", "style-editor", "Explore"]);

function target(word, dir) {
  const w = word.replace(/^~(?=\/|$)/, homedir());
  return resolve(dir, w);
}

/** The first worktree path a bare `cd` in `command` enters, or null. */
export function bareWorktreeCd(command, cwd, root) {
  const base = join(root, "tmp", "worktrees");
  const { commands, error } = readCommand(command);
  if (error !== null) return null;
  let dir = cwd;
  for (const c of commands) {
    const [name, ...args] = textsOf(c);
    if (name !== "cd" || c.op === "|" || c.blocks.some((b) => b.keyword === "(")) continue; // a subshell's cd does not persist
    const word = args.find((a) => !/^-(?:-|[LPe]+)$/.test(a));
    if (word === undefined) continue;
    dir = target(word, dir);
    const rel = relative(base, dir);
    if (rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))) return dir;
  }
  return null;
}

export function check(command, cwd, root, agentType, agentId) {
  if (WORKER_TYPES.has(agentType ?? "")) return null;
  if (agentType === "phase-owner" && typeof agentId === "string" && agentId) return null;
  return bareWorktreeCd(command, cwd, root);
}

/** The worktree a Bash call's hook input would move the session into, or null. */
function enteredWorktree(input) {
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  return check(input.tool_input.command, input.cwd || root, root, input.agent_type, input.agent_id);
}

const reason = (wt) =>
  `Blocked: a bare cd into ${wt} would move this session into the worktree and the change persists. ` +
  `Use git -C ${wt} … for git, or a subshell: ( cd ${wt} && … ).`;

/** The block reason for a Bash call's hook input, or null to let it run. */
export function denial(input) {
  const wt = enteredWorktree(input);
  return wt === null ? null : reason(wt);
}

function main() {
  const input = hookInput();
  const command = input?.tool_input?.command;
  if (typeof command !== "string") process.exit(0);
  const blocked = denial(input);
  if (blocked === null) process.exit(0);
  logFire("guard-worktree-cd", "deny", input);
  process.stderr.write(`${blocked}\n`);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  failClosed(main);
}
