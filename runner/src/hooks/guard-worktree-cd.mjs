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
 * A rule of `bash.mjs`, which every Bash call runs; run on its own, it blocks
 * with exit 2 and the reason on stderr. A crash blocks the call (`rules.mjs`).
 */
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { hookSettings } from "./project-rules.mjs";
import { runRules } from "./rules.mjs";
import { readCommand, textsOf } from "./shell-read.mjs";

const WORKER_TYPES = new Set(["worker", "Explore", ...(hookSettings().agents ?? [])]);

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

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  const blocked = typeof input?.tool_input?.command === "string" ? denial(input) : null;
  return blocked === null ? null : { deny: blocked };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["guard-worktree-cd", rule]], { exit2: true });
