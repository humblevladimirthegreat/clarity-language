#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny starting, resuming, stopping or reloading the runner (`scripts/run-queue.ts`). The runner runs for
 * days and starts its own `claude -p` planners and conductors, so the user starts it from a terminal: a session's
 * Bash call is killed after two hours and would take the runner with it. Wired in .claude/settings.json; the rule is
 * in docs/meta/procedures/queues.md (starting, stopping, resuming).
 *
 * Denied: `run-queue` as the script of a package manager's `run` (`npm run run-queue`, `npm run -s run-queue`,
 * `pnpm run run-queue`, `yarn run-queue`, `bun run run-queue`), or `scripts/run-queue.ts` run by `tsx`, `node` or a
 * runner. Passes: `--status` (it only reads the backlog, the state files and the lock), and any mention as an argument
 * (`grep run-queue`, `npm test -- scripts/run-queue.test.ts`, `sed -n 1,20p scripts/run-queue.ts`).
 *
 * Also denied, since the running runner reads every setting from it (planner, checker, phase price, limits, stop and
 * reload): a write to the runner's settings file (`tmp/state/queues/runner.settings.json`), by Edit, Write or
 * MultiEdit, or by a Bash command that names the file and is not a plain read (`cat`, `head`, `tail`, `less`, `grep`, `jq`, `wc`, `ls`, `stat`, `diff`, with no `>`
 * redirect). Wired on Bash and on Edit|Write|MultiEdit.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise. Any internal
 * error lets the call run.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";

const PACKAGE_MANAGERS = new Set(["npm", "pnpm", "yarn", "bun"]);
const RUN_SUBCOMMANDS = new Set(["run", "run-script"]);
const SCRIPT_RUNNERS = new Set(["node", "tsx", "npx", "bunx", "pnpx", "bun"]);
const WRAPPERS = new Set(["env", "time", "exec", "command", "nohup", "nice", "timeout", "setsid"]);

const unquote = (word) => word.replace(/^['"]|['"]$/g, "");

/** True when the word is the queue script's path. */
const isQueueScript = (word) => /^(?:.*\/)?run-queue\.(?:ts|mjs|js)$/.test(unquote(word));

/** The index of the word that runs the queue in one command segment, or -1. */
function queueWordIndex(words) {
  let i = 0;
  // Skip leading VAR=value assignments and wrappers such as `nohup`, `env`, `timeout 60` (with their flags and args).
  while (i < words.length && (/^\w+=/.test(words[i]) || WRAPPERS.has(words[i]) || (i > 0 && /^-|^\d+[smh]?$/.test(words[i]))))
    i++;
  if (i >= words.length) return -1;
  const head = words[i];
  if (PACKAGE_MANAGERS.has(head)) {
    let j = i + 1;
    while (j < words.length && words[j].startsWith("-")) j++;
    // `yarn run-queue` and `bun run-queue`-style shorthand run the script without `run`.
    if (RUN_SUBCOMMANDS.has(words[j])) j++;
    while (j < words.length && words[j].startsWith("-")) j++;
    if (unquote(words[j] ?? "") === "run-queue") return j;
  }
  if (SCRIPT_RUNNERS.has(head) || isQueueScript(head)) {
    if (isQueueScript(head)) return i;
    // The first word that is not a flag or a loader (`tsx`, `--import tsx`) is the script.
    for (let j = i + 1; j < words.length; j++) {
      const word = unquote(words[j]);
      if (word.startsWith("-") || word === "tsx" || word === "exec" || word === "x") continue;
      if (/^--?(?:import|require|loader)$/.test(words[j - 1] ?? "")) continue;
      return isQueueScript(word) ? j : -1;
    }
  }
  return -1;
}

/** True when a shell command starts, resumes or stops a run queue anywhere in it (a `--status` call passes). */
export function runsQueue(command) {
  return command
    .split(/&&|\|\||[;|&\n]|\$\(|`|\(/)
    .map((s) => s.trim().split(/\s+/).filter(Boolean))
    .some((words) => {
      const at = queueWordIndex(words);
      return at >= 0 && !words.slice(at + 1).some((w) => unquote(w) === "--status");
    });
}

/** True when a path is the runner's settings file. */
export const isSettingsFile = (path) => /(?:^|\/)tmp\/state\/queues\/runner\.settings\.json$/.test(path);

const SETTINGS_MENTION = /\brunner\.settings\.json\b/;
const READERS = new Set(["cat", "head", "tail", "less", "more", "grep", "rg", "jq", "wc", "ls", "stat", "diff", "file"]);

/** True when a shell command may write the runner's settings file: it names it outside a plain read. */
export function writesSettings(command) {
  return command
    .split(/&&|\|\||[;|\n]|\$\(|`/)
    .filter((segment) => SETTINGS_MENTION.test(segment))
    .some((segment) => {
      // Redirects of stderr or to /dev/null write nothing that matters.
      const bare = segment.replace(/\d*>&\d+/g, "").replace(/[&\d]*>>?\s*\/dev\/null/g, "");
      const words = bare.trim().split(/\s+/).filter(Boolean);
      let i = 0;
      while (i < words.length && (/^\w+=/.test(words[i]) || WRAPPERS.has(words[i]))) i++;
      return bare.includes(">") || !READERS.has(unquote(words[i] ?? ""));
    });
}

export const REASON =
  "Starting, resuming, stopping or reloading the runner is the user's to do, in their own terminal: the runner runs for days " +
  "and starts its own claude -p sessions, and a session's Bash call is killed after two hours. Give the user the command " +
  "from docs/meta/procedures/queues.md#starting-stopping-resuming to run instead. `npm run run-queue -- --status` " +
  "is allowed.";

export const SETTINGS_REASON =
  "The runner's settings file (tmp/state/queues/runner.settings.json) steers the runner: its " +
  "planner, checker, phasePrice, ceiling, plans left, stop, reload and skipRetro are the user's to set. Give the user the " +
  "edit, or the `npm run run-queue` command (`--stop`, `--reload`, or a launch flag), from " +
  "docs/meta/procedures/queues.md#the-settings-file instead. Reading it (Read, cat, jq) is allowed.";

/** The deny reason for a tool call, or null to let it run. */
export function denial(input) {
  const tool = input?.tool_input ?? {};
  if (typeof tool.command === "string") {
    if (runsQueue(tool.command)) return REASON;
    if (writesSettings(tool.command)) return SETTINGS_REASON;
  }
  if (typeof tool.file_path === "string" && isSettingsFile(tool.file_path)) return SETTINGS_REASON;
  return null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const reason = denial(input);
    if (reason) {
      logFire("deny-run-queue", "deny", input);
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: reason,
          },
        }),
      );
    }
  } catch {
    // Never block on a hook failure.
  }
  process.exit(0);
}
