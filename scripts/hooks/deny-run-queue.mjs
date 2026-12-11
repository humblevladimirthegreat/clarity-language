#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny starting, resuming, stopping or reloading the runner (`scripts/run-queue.ts`). The runner runs for
 * days and starts its own `claude -p` phase owners, so the user starts it from a terminal: a session's
 * Bash call is killed after two hours and would take the runner with it. Wired in .claude/settings.json; the rule is
 * in docs/meta/procedures/queues.md (starting, stopping, resuming).
 *
 * Denied: `run-queue` as the script of a package manager's `run` (`npm run run-queue`, `npm run -s run-queue`,
 * `pnpm run run-queue`, `yarn run-queue`, `bun run run-queue`), or `scripts/run-queue.ts` run by `tsx`, `node` or a
 * runner. Passes: `--status` (it only reads the backlog, its store and the lock), `--help` or `-h` anywhere after
 * the script (it prints the help and exits before any lock; the same for `run-story` and `runner-ui`), and any mention as an argument
 * (`grep run-queue`, `npm test -- scripts/run-queue.test.ts`, `sed -n 1,20p scripts/run-queue.ts`).
 *
 * `run-story` (`scripts/run-story.ts`) is guarded the same way: a launch (`<id> --cloud`, with or without `--again`),
 * `--watch`, `--land` and `--cancel` are denied, since each spends the window unattended, writes `main`, or ends a
 * held launch and its watcher; the user starts or cancels a cloud run from a terminal or with the runner UI's
 * buttons. Passes: `--status`, and `--in-cloud` only
 * when `CLAUDE_CODE_REMOTE` is set (the cloud session's own run).
 *
 * The runner's UI is guarded the same way: starting it (`npm run runner-ui`, or `scripts/runner-ui.ts` run by `tsx`,
 * `node` or a runner) is denied, and so is any command whose text holds a URL to its write routes
 * (`127.0.0.1` or `localhost`, any port, a path under `/api/control/`, such as `/api/control/cloud`, which runs a
 * story in the cloud), whatever sends it. Reading its other routes
 * (`/api/status`, `/api/backlog`, `/api/logs`) passes.
 *
 * Before a command is split into segments, a heredoc's body is dropped and the spaces and shell separators inside
 * quotes are blanked, so that a heredoc, a quoted string or a backticked path inside quotes (a commit message, a
 * `grep "a\|b"` pattern) is never read as a command; `$(…)` and backticks outside quotes still split.
 *
 * Also denied, since the running runner reads every setting from it (owner, checker, phase cap, context threshold,
 * limits, stop and reload): a write to the runner's settings file (`tmp/state/queues/runner.settings.json`), by Edit, Write or
 * MultiEdit, or by a Bash command that names the file and is not a plain read (`cat`, `head`, `tail`, `less`, `grep`, `jq`, `wc`, `ls`, `stat`, `diff`, with no `>`
 * redirect). Wired on Bash and on Edit|Write|MultiEdit.
 *
 * Denied the same way, by Edit, Write or MultiEdit or by a Bash command that names it and is not a plain read: a write to
 * the command at reload (`tmp/state/queues/reload-command.json`), the shell command the launcher runs at the runner's
 * next reload, outside any session's permissions; the user sets it from the runner UI.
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
export const WRAPPERS = new Set(["env", "time", "exec", "command", "nohup", "nice", "timeout", "setsid"]);

export const unquote = (word) => word.replace(/^['"]|['"]$/g, "");

/** True when the word is the path of the named script (`run-queue`, `run-story` or `runner-ui`). */
const isScriptPath = (word, name) => new RegExp(`^(?:.*/)?${name}\\.(?:ts|mjs|js)$`).test(unquote(word));

/** The index of the word that runs the named script (`run-queue`, `run-story` or `runner-ui`) in one command segment, or -1. */
export function scriptWordIndex(words, name) {
  const isScript = (word) => isScriptPath(word, name);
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
    if (unquote(words[j] ?? "") === name) return j;
  }
  if (SCRIPT_RUNNERS.has(head) || isScript(head)) {
    if (isScript(head)) return i;
    // The first word that is not a flag or a loader (`tsx`, `--import tsx`) is the script.
    for (let j = i + 1; j < words.length; j++) {
      const word = unquote(words[j]);
      if (word.startsWith("-") || word === "tsx" || word === "exec" || word === "x") continue;
      if (/^--?(?:import|require|loader)$/.test(words[j - 1] ?? "")) continue;
      return isScript(word) ? j : -1;
    }
  }
  return -1;
}

/** Spaces, shell separators and backslashes: blanked inside quotes and after a backslash. */
const SHELL_SPECIAL = /[\s;|&()$`<>\\]/g;

/**
 * The command as the shell splits it: each heredoc's body (the lines after `<<X`, `<<'X'`, `<<"X"` or `<<-X`, up to
 * the line `X`) is dropped, and the spaces, separators and backslashes inside single or double quotes, and a
 * backslash-escaped one outside them, become `_`. A quoted word stays one word with its quotes, so `npm run
 * "run-queue"` still reads as the runner; a commit message or a `grep "a\|b"` pattern is never a command.
 */
export function maskCommand(command) {
  const n = command.length;
  /** Heredocs opened on the current line, whose bodies start on the next. */
  const pending = [];
  let out = "";
  let i = 0;
  while (i < n) {
    const c = command[i];
    if (c === "'") {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? n : end;
      out += `'${command.slice(i + 1, stop).replace(SHELL_SPECIAL, "_")}'`;
      i = stop + 1;
    } else if (c === '"') {
      let j = i + 1;
      while (j < n && command[j] !== '"') j += command[j] === "\\" ? 2 : 1;
      out += `"${command.slice(i + 1, Math.min(j, n)).replace(SHELL_SPECIAL, "_")}"`;
      i = j + 1;
    } else if (c === "\\") {
      const next = command[i + 1] ?? "";
      out += next === "\n" ? " " : `\\${next.replace(SHELL_SPECIAL, "_")}`;
      i += 2;
    } else if (command.startsWith("<<", i) && command[i + 2] !== "<") {
      const m = /^<<(-?)[ \t]*(?:'([^'\n]*)'|"([^"\n]*)"|\\?([^\s;|&<>()'"`]+))/.exec(command.slice(i));
      if (m) {
        const word = m[2] ?? m[3] ?? m[4];
        pending.push({ word, tabs: m[1] === "-" });
        out += `<<${word.replace(SHELL_SPECIAL, "_")}`;
        i += m[0].length;
      } else {
        out += "<<";
        i += 2;
      }
    } else if (c === "\n" && pending.length > 0) {
      out += "\n";
      i++;
      for (const { word, tabs } of pending) {
        while (i < n) {
          const eol = command.indexOf("\n", i);
          const line = command.slice(i, eol < 0 ? n : eol).replace(/\r$/, "");
          i = eol < 0 ? n : eol + 1;
          if ((tabs ? line.replace(/^\t+/, "") : line) === word) break;
        }
      }
      pending.length = 0;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** The words of each command segment of a shell command, split at the separators outside quotes. */
export const segments = (command) =>
  maskCommand(command)
    .split(/&&|\|\||[;|&\n()]|\$\(|`/)
    .map((s) => s.trim().split(/\s+/).filter(Boolean));

/** True when one of `words` is `--help` or `-h`, which each guarded script answers before any other work. */
const asksHelp = (words) => words.some((w) => ["--help", "-h"].includes(unquote(w)));

/** True when a shell command starts, resumes or stops a run queue anywhere in it (a `--status` or `--help` call passes). */
export function runsQueue(command) {
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-queue");
    return at >= 0 && !words.slice(at + 1).some((w) => unquote(w) === "--status") && !asksHelp(words.slice(at + 1));
  });
}

/**
 * True when a shell command runs `run-story` anywhere in it other than `--status`, or `--in-cloud` inside a cloud
 * session (`CLAUDE_CODE_REMOTE` set): a launch, `--watch`, `--land`, `--cancel`, and `--in-cloud` outside the cloud.
 */
export function runsStory(command) {
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-story");
    if (at < 0) return false;
    const rest = words.slice(at + 1).map(unquote);
    if (rest.includes("--status") || asksHelp(rest)) return false;
    return !(rest.includes("--in-cloud") && process.env.CLAUDE_CODE_REMOTE);
  });
}

/** True when a shell command starts the runner's UI anywhere in it (a `--help` call passes). */
export function startsUi(command) {
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "runner-ui");
    return at >= 0 && !asksHelp(words.slice(at + 1));
  });
}

/** True when a command's text holds a URL to one of the UI's write routes, whatever would send it. */
export const callsUiControl = (command) =>
  /(?:^|[^\w.-])(?:127\.0\.0\.1|localhost)(?::\d+)?\/api\/control\//i.test(command);

/** True when a path is the runner's settings file. */
export const isSettingsFile = (path) => /(?:^|\/)tmp\/state\/queues\/runner\.settings\.json$/.test(path);

const SETTINGS_MENTION = /\brunner\.settings\.json\b/;

/** True when a path is the command at reload, which the launcher runs at the runner's next reload. */
export const isReloadCommandFile = (path) => /(?:^|\/)tmp\/state\/queues\/reload-command\.json$/.test(path);

const COMMAND_MENTION = /\breload-command\.json\b/;
const READERS = new Set(["cat", "head", "tail", "less", "more", "grep", "rg", "jq", "wc", "ls", "stat", "diff", "file"]);

/** True when a shell command may write the runner's settings file: it names it outside a plain read. */
export function writesSettings(command) {
  return writesMentioned(command, SETTINGS_MENTION);
}

/** True when a shell command may write the command at reload: it names it outside a plain read. */
export function writesReloadCommand(command) {
  return writesMentioned(command, COMMAND_MENTION);
}

/** True when a segment of a shell command names a file (`mention`) outside a plain read. */
function writesMentioned(command, mention) {
  return maskCommand(command)
    .split(/&&|\|\||[;|\n]|\$\(|`/)
    .filter((segment) => mention.test(segment))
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
  "owner, checker, phaseCap, contextThreshold, minSize, ceiling, stories left, reload and skipRetro are the user's to set. Give the user the " +
  "edit, or the `npm run run-queue` command (`--stop`, `--reload`, or a launch flag), from " +
  "docs/meta/procedures/queues.md#the-settings-file instead. Reading it (Read, cat, jq) is allowed.";

export const STORY_REASON =
  "Running a story in the cloud (npm run run-story -- <id> --cloud, --again, --watch, --land, --cancel) is the user's " +
  "to do: each spends the window unattended, writes main or ends a held launch, so the user starts it from a " +
  "terminal or with the runner UI's Run in cloud button. Give the user the command to run instead. `npm run run-story -- --status` is allowed.";

export const UI_REASON =
  "Starting the runner's UI (npm run runner-ui) is the user's to do, in their own terminal: it serves until it is " +
  "stopped and starts the runner, and a session's Bash call is killed after two hours. Ask the user to start it.";

export const CONTROL_REASON =
  "A session must not drive the runner: the UI's write routes (/api/control/…) set the run keys, stop, reload, " +
  "start and resume the runner and run a story in the cloud, and the user does that from the page. Give the user the change to make there " +
  "instead. Reading /api/status, /api/backlog and /api/logs is allowed.";

export const COMMAND_REASON =
  "The command at reload (tmp/state/queues/reload-command.json) is a shell command the runner's launcher runs at its next " +
  "reload, outside this session's permissions: the user sets it in the runner UI's At next reload part. Give the user the " +
  "command to set there instead. Reading it (Read, cat, jq) is allowed.";

/** The deny reason for a tool call, or null to let it run. */
export function denial(input) {
  const tool = input?.tool_input ?? {};
  if (typeof tool.command === "string") {
    if (runsQueue(tool.command)) return REASON;
    if (runsStory(tool.command)) return STORY_REASON;
    if (startsUi(tool.command)) return UI_REASON;
    if (callsUiControl(tool.command)) return CONTROL_REASON;
    if (writesSettings(tool.command)) return SETTINGS_REASON;
    if (writesReloadCommand(tool.command)) return COMMAND_REASON;
  }
  if (typeof tool.file_path === "string" && isSettingsFile(tool.file_path)) return SETTINGS_REASON;
  if (typeof tool.file_path === "string" && isReloadCommandFile(tool.file_path)) return COMMAND_REASON;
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
