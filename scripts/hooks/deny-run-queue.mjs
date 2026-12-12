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
 * `--watch` and `--cancel` are denied, since each spends the window unattended or ends a held launch and its watcher;
 * the user starts or cancels a cloud run from a terminal or with the runner UI's buttons. Passes: `--status`, and
 * `--in-cloud` only when `CLAUDE_CODE_REMOTE` is set (the cloud session's own run). A session's own interactive claim
 * passes too, judged by the story's `interactive` part in the clone's backlog store (`<git common dir>/backlog/store.db`,
 * opened read-only from the call's `cwd`), where the claim "names the session" when the hook input's `session_id` is in
 * the part's `sessions`: `<id> --here` and `<id> --here --force <reason>` when the story has no part or its part names
 * the session; `<id> --here --again` when it has no part, a stopped one (`stopped` set, re-claimed from a new session),
 * or one naming the session; and `<id> --here` with `--footprint`, `--stop` or `--release`, and `<id> --land`, only
 * when the part names the session. Any other flag beside `--here` or `--land` keeps the call denied. An absent store
 * or record counts as no claim; a store that cannot be read or parsed blocks the call with the error (`failClosed`).
 * When such a call is the command's lone segment, the hook allows it with an `updatedInput` that runs it as `RUN_STORY_SESSION='<session_id>' <command>`, so `run-story` knows the
 * session. A first claim or `--again`, which record the session, is denied unless it is the whole command (no `cd`,
 * pipe, redirect or other command beside it) and sets no `RUN_STORY_SESSION` of its own, so the hook's value is the
 * only one a claim from a session can get; `run-story` refuses a claim with the variable unset.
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
 * Prints a PreToolUse decision of "deny" on stdout, or "allow" with the `RUN_STORY_SESSION` rewrite above; prints
 * nothing (and the call goes on) otherwise. A crash blocks the call (`failClosed`).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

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

/** The flags an interactive claim (`run-story <id> --here`) may carry beside `--here`. */
const HERE_FLAGS = new Set(["--here", "--force", "--footprint", "--stop", "--release", "--again"]);

/** The `--here` flags that act on a claim the story already has, so only its own session may pass them. */
const OWN_CLAIM_FLAGS = ["--footprint", "--stop", "--release"];

/**
 * What a `run-story` call (`rest`, its words after the script, unquoted) needs to pass from a Claude Code session, or
 * null when it is guarded with no way through: `"none"` for `--status`, `--help`, and `--in-cloud` inside a cloud
 * session (`CLAUDE_CODE_REMOTE` set); `{ id, claim }` for an interactive call on story `id`, where `claim` is `"own"`
 * (`--here` with `--footprint`, `--stop` or `--release`, and `--land`: the story's claim must name the session),
 * `"first"` (`--here`, with or without `--force`: no claim, or one naming the session) or `"again"` (`--here --again`:
 * no claim, a stopped one, or one naming the session). The story id is the first word after a leading `--`; any flag
 * outside these (`--cloud`, `--watch`, `--cancel`) keeps the call guarded.
 */
export function storyCall(rest) {
  if (rest.includes("--status") || asksHelp(rest)) return "none";
  if (rest.includes("--in-cloud") && process.env.CLAUDE_CODE_REMOTE) return "none";
  const args = rest[0] === "--" ? rest.slice(1) : rest;
  const id = args[0];
  if (!id || id.startsWith("-")) return null;
  const flags = args.filter((w) => w.startsWith("-"));
  if (flags.includes("--here")) {
    if (!flags.every((f) => HERE_FLAGS.has(f))) return null;
    if (flags.some((f) => OWN_CLAIM_FLAGS.includes(f))) return { id, claim: "own" };
    return { id, claim: flags.includes("--again") ? "again" : "first" };
  }
  if (flags.length === 1 && flags[0] === "--land") return { id, claim: "own" };
  return null;
}

/**
 * True when story `id`'s claim lets a call of kind `claim` (`storyCall`) through from `session`: `part` is the story's
 * `interactive` part, or null when it has none.
 */
export function claimAllows(claim, part, session) {
  const own = part !== null && typeof session === "string" && session !== "" && Array.isArray(part.sessions) && part.sessions.includes(session);
  if (own) return true;
  if (claim === "first") return part === null;
  if (claim === "again") return part === null || Boolean(part.stopped);
  return false;
}

/**
 * The `interactive` part of story `id` in the backlog store of the clone `cwd` is in (`<git common dir>/backlog/store.db`),
 * read through a read-only connection, or null when the story has none, or there is no store, record or `cwd`.
 * Throws, naming the store, when the store cannot be opened or read or a record cannot be parsed, so that the hook
 * denies the claim with the error instead of reading it as no claim.
 */
export function storedClaim(cwd, id) {
  if (typeof cwd !== "string" || cwd === "") return null;
  const dir = execFileSync("git", ["rev-parse", "--git-common-dir"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const file = join(resolve(cwd, dir), "backlog", "store.db");
  if (!existsSync(file)) return null;
  let db = null;
  try {
    const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
    db = new DatabaseSync(file, { readOnly: true });
    const row = db.prepare("SELECT json FROM records WHERE kind = 'story' AND id = ?").get(id);
    const part = row ? JSON.parse(String(row.json)).interactive : null;
    return part && typeof part === "object" ? part : null;
  } catch (error) {
    throw new Error(`cannot read the backlog store ${file}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  } finally {
    try {
      db?.close();
    } catch { // fallback: best-effort cleanup; a failed close of a read-only store changes nothing that was read
    }
  }
}

/**
 * True when a first claim or `--again` (the calls that record the session) shares its command with another segment,
 * or sets `RUN_STORY_SESSION` itself: either way the hook's value would not be the one it records.
 */
export function claimNotAlone(command) {
  const all = segments(command).filter((words) => words.length > 0);
  return all.some((words) => {
    const at = scriptWordIndex(words, "run-story");
    if (at < 0) return false;
    const call = storyCall(words.slice(at + 1).map(unquote));
    if (call === null || call === "none" || call.claim === "own") return false;
    return all.length > 1 || words.slice(0, at).some((word) => word.startsWith(`${SESSION_ENV}=`));
  });
}

/**
 * True when a shell command runs `run-story` anywhere in it in a way the session may not: a launch, `--watch`,
 * `--cancel`, `--in-cloud` outside the cloud, and an interactive call (`storyCall`) the story's claim does not let
 * through. `session` is the calling session's id and `claimOf(id)` the story's `interactive` part or null; with the
 * defaults (no session, no claim) a first claim and `--again` pass and every other interactive call is guarded.
 */
export function runsStory(command, session = null, claimOf = () => null) {
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-story");
    if (at < 0) return false;
    const call = storyCall(words.slice(at + 1).map(unquote));
    if (call === "none") return false;
    if (call === null) return true;
    return !claimAllows(call.claim, claimOf(call.id), session);
  });
}

/** True when a shell command runs `run-story` with an interactive call (`storyCall`) in any segment. */
const claimsStory = (command) =>
  segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-story");
    if (at < 0) return false;
    const call = storyCall(words.slice(at + 1).map(unquote));
    return call !== null && call !== "none";
  });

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
  "owner, checker, phaseCap, contextThreshold, prioritize, ceiling, stories left, reload and skipRetro are the user's to set. Give the user the " +
  "edit, or the `npm run run-queue` command (`--stop`, `--reload`, or a launch flag), from " +
  "docs/meta/procedures/queues.md#the-settings-file instead. Reading it (Read, cat, jq) is allowed.";

export const LONE_CLAIM_REASON =
  "A claim (npm run run-story -- <id> --here, with or without --force or --again) must be the whole command: no cd, pipe, " +
  "2>&1 or other command beside it, and no RUN_STORY_SESSION of its own. Run it again on its own; the hook then sets " +
  "RUN_STORY_SESSION to this session's id, which run-story records on the claim.";

export const STORY_REASON =
  "Running a story in the cloud (npm run run-story -- <id> --cloud, --again, --watch, --land, --cancel) is the user's " +
  "to do: each spends the window unattended, writes main or ends a held launch, so the user starts it from a " +
  "terminal or with the runner UI's Run in cloud button. Give the user the command to run instead. `npm run run-story -- --status` is allowed, " +
  "and so is this session's own claim: `<id> --here` (or with --force) when the story has no claim, `--here --again` also on a stopped one, and `--here` with " +
  "--footprint, --stop or --release, or `<id> --land`, when the story's claim names this session.";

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

/**
 * The deny reason for a tool call, or null to let it run. `claimOf(id)` reads story `id`'s `interactive` part (null
 * for none); by default from the store of the clone `input.cwd` is in (`storedClaim`).
 */
export function denial(input, claimOf = (id) => storedClaim(input?.cwd, id)) {
  const tool = input?.tool_input ?? {};
  if (typeof tool.command === "string") {
    if (runsQueue(tool.command)) return REASON;
    if (runsStory(tool.command, input?.session_id ?? null, claimOf)) return STORY_REASON;
    if (claimNotAlone(tool.command)) return LONE_CLAIM_REASON;
    if (startsUi(tool.command)) return UI_REASON;
    if (callsUiControl(tool.command)) return CONTROL_REASON;
    if (writesSettings(tool.command)) return SETTINGS_REASON;
    if (writesReloadCommand(tool.command)) return COMMAND_REASON;
  }
  if (typeof tool.file_path === "string" && isSettingsFile(tool.file_path)) return SETTINGS_REASON;
  if (typeof tool.file_path === "string" && isReloadCommandFile(tool.file_path)) return COMMAND_REASON;
  return null;
}

/** The environment variable the allowed `run-story` call reads the calling session's id from. */
export const SESSION_ENV = "RUN_STORY_SESSION";

/** `value` as one single-quoted shell word. */
const shellQuote = (value) => `'${value.replace(/'/g, `'\\''`)}'`;

/**
 * The hook's PreToolUse decision for a tool call, or null to print nothing: a deny with `denial`'s reason, or, for an
 * interactive `run-story` call (`storyCall`) that passes and is the command's lone segment, an allow whose
 * `updatedInput` runs the same command with `RUN_STORY_SESSION` set to the calling session's id. A claim in a command
 * of several segments never gets here (`claimNotAlone`); an `--land` or `--here --stop` there gets no decision.
 */
export function decision(input, claimOf = (id) => storedClaim(input?.cwd, id)) {
  const reason = denial(input, claimOf);
  if (reason) return { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason };
  const tool = input?.tool_input ?? {};
  const session = input?.session_id;
  if (typeof tool.command !== "string" || typeof session !== "string" || session === "") return null;
  if (segments(tool.command).filter((words) => words.length > 0).length !== 1 || !claimsStory(tool.command)) return null;
  const command = `${SESSION_ENV}=${shellQuote(session)} ${tool.command.trimStart()}`;
  return { hookEventName: "PreToolUse", permissionDecision: "allow", permissionDecisionReason: `run-story: ${SESSION_ENV} set to this session`, updatedInput: { ...tool, command } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const out = decision(input);
    if (out) {
      if (out.permissionDecision === "deny") logFire("deny-run-queue", "deny", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
    }
  });
  process.exit(0);
}
