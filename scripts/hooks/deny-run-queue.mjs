#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny starting, resuming, stopping or reloading the runner (`scripts/run-queue.ts`). The runner runs for
 * days and starts its own `claude -p` phase owners, so the user starts it from a terminal: a session's
 * Bash call is killed after two hours and would take the runner with it. Wired in .claude/settings.json; the rule is
 * in docs/meta/procedures/queues.md (starting, stopping, resuming).
 *
 * Denied: `run-queue` as the script of a package manager's `run` (`npm run run-queue`, `npm run -s run-queue`,
 * `pnpm run run-queue`, `yarn run-queue`, `bun run run-queue`), whatever flags and flag values stand before it
 * (`npm --prefix . run run-queue`, `npm run -w x run-queue`), or `scripts/run-queue.ts` run by `tsx`, `node` or a
 * runner. Passes: `--status` (it only reads the backlog, its store and the lock), `--help` or `-h` anywhere after
 * the script (it prints the help and exits before any lock; the same for `run-story` and `runner-ui`), and any mention as an argument
 * (`grep run-queue`, `npm test -- scripts/run-queue.test.ts`, `sed -n 1,20p scripts/run-queue.ts`). So does a call that
 * sets a command at reload or takes one back (`--at-reload`, `--reason`, `--after`, `--at-reload-remove`), when it is
 * the whole command (`atReloadCall`); `run-queue` itself puts the command through every denying hook (`bash-denials.mjs`).
 *
 * `run-story` (`scripts/run-story.ts`) is guarded the same way: a launch (`<id> --cloud`, with or without `--again`),
 * `--watch` and `--cancel` are denied, since each spends the window unattended or ends a held launch and its watcher;
 * the user starts or cancels a cloud run from a terminal or with the runner UI's buttons. Passes: `--status`, and
 * `--in-cloud` only when `CLAUDE_CODE_REMOTE` is set (the cloud session's own run). A session's own claim
 * passes too, judged by the story's `sessionBuild` part in the clone's backlog store (`<git common dir>/backlog/store.db`,
 * opened read-only from the call's `cwd`), where the claim "names the session" when the hook input's `session_id` is in
 * the part's `sessions`: `<id> --session` and `<id> --session --force <reason>` when the story has no part or its part names
 * the session; `<id> --session --again` when it has no part, a stopped one (`stopped` set, re-claimed from a new session),
 * or one naming the session; and `<id> --session` with `--footprint`, `--stop` or `--release`, and `<id> --land`, only
 * when the part names the session. Any other flag beside `--session` or `--land` keeps the call denied. An absent store
 * or record counts as no claim; a store that cannot be read or parsed blocks the call with the error (`failClosed`).
 * A first claim or `--again`, which record the session, is denied unless it is the whole command (no `cd`, pipe,
 * redirect or other command beside it) and sets no `RUN_STORY_SESSION` of its own, so the value
 * `inject-run-story-session.mjs` sets is the only one a claim from a session can get; `run-story` refuses a claim
 * with the variable unset.
 *
 * The runner's UI is guarded the same way: starting it (`npm run runner-ui`, or `scripts/runner-ui.ts` run by `tsx`,
 * `node` or a runner) is denied, and so is any command whose text holds a URL to its write routes
 * (`127.0.0.1` or `localhost`, any port, a path under `/api/control/`, such as `/api/control/cloud`, which runs a
 * story in the cloud), whatever sends it, a read-only start included. Reading its other routes
 * (`/api/status`, `/api/backlog`, `/api/logs`) passes. A start of its read-only mode passes, which serves only GETs
 * and ends itself, when it is the whole command (`readOnlyStart`): `node --import tsx scripts/runner-ui.ts` or
 * `npm run runner-ui --`, then the server's own flags with `--read-only` among them, unquoted, and no separator,
 * redirect, substitution, `VAR=` or other word beside it.
 *
 * Add no new spelling of a runner or UI start here: both programs refuse a Claude Code session's start themselves,
 * whatever command line made it (docs/meta/procedures/runner-ui.md#the-runner-ui).
 *
 * Before a command is split into segments, a heredoc's body is dropped and the spaces and shell separators inside
 * quotes are blanked, so that a heredoc, a quoted string or a backticked path inside quotes (a commit message, a
 * `grep "a\|b"` pattern) is never read as a command; `$(…)` and backticks outside quotes still split.
 *
 * Also denied, by Edit, Write or MultiEdit, or by a Bash command that names it and is not a plain read (`cat`, `head`,
 * `tail`, `less`, `grep`, `jq`, `wc`, `ls`, `stat`, `diff`, with no `>` redirect): a write to the runner UI's command at
 * reload (`tmp/state/queues/reload-command.json`) or to the waiting commands (`tmp/state/queues/reload-commands/`),
 * which the runner runs at a reload, outside any session's permissions: the command line is a session's one way to set
 * one. Wired on Bash and on Edit|Write|MultiEdit. The
 * runner's settings need no rule here: they live in the backlog's store, which refuses every settings command from a
 * Claude Code session (docs/meta/procedures/queues.md#the-settings).
 *
 * Also denied, the same way: a write to the grants folder (`tmp/state/queues/run-queue-grants/`), whose grants the grant
 * launcher runs as the user's commands; only grant-run-queue.mjs writes a grant, from the user's own message
 * (docs/meta/procedures/queues.md#granted-commands).
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise. A crash blocks the call (`failClosed`).
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { git } from "../lib/git-run.ts";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

const PACKAGE_MANAGERS = new Set(["npm", "pnpm", "yarn", "bun"]);
const RUN_SUBCOMMANDS = new Set(["run", "run-script", "rum", "urn"]);
const SCRIPT_RUNNERS = new Set(["node", "tsx", "npx", "bunx", "pnpx", "bun"]);
/** The runners that run a package's command: their first plain word, when a manager or runner, is read again from there. */
const PACKAGE_RUNNERS = new Set(["npx", "bunx", "pnpx"]);
/** A package manager's subcommands that run a package's command, read again from its first plain word. */
const EXEC_SUBCOMMANDS = new Set(["exec", "x"]);
export const WRAPPERS = new Set(["env", "time", "exec", "command", "nohup", "nice", "timeout", "setsid"]);

/** The flags of a wrapper that take the next word as their value, which the wrapper loop passes over with it. */
const WRAPPER_VALUE_FLAGS = new Map([
  ["timeout", new Set(["-s", "--signal", "-k", "--kill-after"])],
  ["env", new Set(["-u", "--unset", "-C", "--chdir"])],
  ["nice", new Set(["-n", "--adjustment"])],
]);

/** A runner's flags that take the next word as their value (`node -r tsx/cjs`, `--env-file .env`). */
const RUNNER_VALUE_FLAG = /^(?:-r|--require|--import|--loader|--env-file)$/;

/**
 * A runner's flags that evaluate their value as the program (`-p`, `--print` also print its result), so no word after
 * them is the script. Not on a package runner's line, where `-p` names a package (`npx -p tsx …`).
 */
const RUNNER_EVAL_FLAGS = new Set(["-e", "--eval", "-p", "--print"]);

/** The shells whose `-c` argument is a command, read as one more command line. */
const SHELLS = new Set(["bash", "sh", "zsh", "dash"]);

export const unquote = (word) => word.replace(/^['"]|['"]$/g, "");

/** True when the word is the path of the named script (`run-queue`, `run-story` or `runner-ui`). */
const isScriptPath = (word, name) => new RegExp(`^(?:.*/)?${name}\\.(?:ts|mjs|js)$`).test(unquote(word));

/**
 * The index of the word that runs script `name` on a package manager's line (`words[at]` is the manager), or -1: the
 * bare name in the script's place, after the run word (`npm run x`, `npm run-script x`) or, with none, in the
 * shorthand's (`yarn x`, `bun x`). Which of a manager's flags take a value is not known, so the search leans to
 * denying: a word after a flag (`--prefix .`, `-w x`, but not `--loglevel=silent`) may be that flag's value and is
 * passed over, unless it is the name or the run word, which count where they stand. After `--` no word is a flag or
 * a value (`npm run -- x` runs `x`). Any other word ends the search: another command (`npm test`) or another script
 * (`npm run build`), whose arguments the words after it are. On yarn's line, `workspace <name>` and `workspaces
 * foreach` before the run word are passed over (`yarn workspace x run-queue`).
 */
function managerScriptIndex(words, at, name) {
  const yarn = unquote(words[at]) === "yarn";
  let ran = false;
  let options = true;
  for (let j = at + 1; j < words.length; j++) {
    const word = unquote(words[j]);
    if (options && word === "--") {
      options = false;
      continue;
    }
    if (options && word.startsWith("-")) continue;
    if (word === name) return j;
    if (yarn && !ran && (word === "workspace" || (word === "workspaces" && unquote(words[j + 1] ?? "") === "foreach"))) {
      j++;
      continue;
    }
    const runWord = !ran && RUN_SUBCOMMANDS.has(word);
    if (runWord) ran = true;
    const value = options && /^-[^=]*$/.test(unquote(words[j - 1]));
    if (!runWord && !value) return -1;
  }
  return -1;
}

/**
 * The index of a segment's command word: past leading VAR=value assignments and wrappers such as `nohup`, `env`,
 * `timeout 60`, with their flags, numbers and the values of their value flags (`WRAPPER_VALUE_FLAGS`:
 * `timeout -s KILL 60`, `env -u X`). Only those flags' values: any other plain word is the wrapped command.
 */
function commandStart(words) {
  let i = 0;
  let wrapper = null;
  while (i < words.length) {
    const word = words[i];
    if (WRAPPERS.has(word)) {
      wrapper = word;
      i++;
    } else if (/^\w+=/.test(word)) i++;
    else if (i > 0 && /^-|^\d+[smh]?$/.test(word)) i += wrapper !== null && WRAPPER_VALUE_FLAGS.get(wrapper)?.has(word) ? 2 : 1;
    else break;
  }
  return i;
}

/** The index of the first word after `words[at]` that is not a flag or `--`, or -1. */
function plainWordAfter(words, at) {
  for (let j = at + 1; j < words.length; j++) if (!unquote(words[j]).startsWith("-")) return j;
  return -1;
}

/** True when a word is a flag with no `=value` in it, so the word after it may be its value (`--prefix .`, `-w x`). */
const mayTakeValue = (word) => /^-[^=]*$/.test(unquote(word));

/**
 * The index of a package manager's `exec` or `x` on its line (`words[at]` the manager), or -1. Its flags are passed
 * over, and so is a plain word after one of them, which may be its value (`npm --prefix . exec …`), as
 * `managerScriptIndex` reads them; `exec` and `x` count where they stand. Any other word ends the search.
 */
function execSubcommandIndex(words, at) {
  for (let j = at + 1; j < words.length; j++) {
    const word = unquote(words[j]);
    if (word.startsWith("-")) continue;
    if (EXEC_SUBCOMMANDS.has(word)) return j;
    if (!mayTakeValue(words[j - 1])) return -1;
  }
  return -1;
}

/** True when a word starts a command that may run a script: a package manager, a runner, or the script's path. */
const startsRun = (word, name) => PACKAGE_MANAGERS.has(word) || SCRIPT_RUNNERS.has(word) || isScriptPath(word, name);

/**
 * The index of the word that runs script `name` in the command that starts at `words[i]`, or -1. A package manager's
 * `exec` or `x`, and `npx`, `bunx` or `pnpx`, whose first plain word starts a run (`startsRun`), are read again from
 * that word (`npx npm run run-queue`, `npm exec tsx scripts/run-queue.ts`). On a runner's line the first word that is
 * not a flag, a loader (`tsx`, `bun run`, `exec`, `x`) or a value flag's value (`RUNNER_VALUE_FLAG`) is the script;
 * an eval flag (`-e`) ends the search with none. Only known value flags are passed over, so in `npx --no-install
 * eslint scripts/runner-ui.ts` the script is `eslint`.
 */
function commandScriptIndex(words, i, name) {
  const isScript = (word) => isScriptPath(word, name);
  const head = unquote(words[i]);
  if (PACKAGE_MANAGERS.has(head)) {
    const at = managerScriptIndex(words, i, name);
    if (at >= 0) return at;
    const sub = execSubcommandIndex(words, i);
    if (sub >= 0) {
      const next = plainWordAfter(words, sub);
      if (next >= 0 && startsRun(unquote(words[next]), name)) return commandScriptIndex(words, next, name);
    }
  }
  if (PACKAGE_RUNNERS.has(head)) {
    const next = plainWordAfter(words, i);
    if (next >= 0 && startsRun(unquote(words[next]), name)) return commandScriptIndex(words, next, name);
  }
  if (isScript(head)) return i;
  if (!SCRIPT_RUNNERS.has(head)) return -1;
  for (let j = i + 1; j < words.length; j++) {
    const word = unquote(words[j]);
    if (RUNNER_EVAL_FLAGS.has(word) && !PACKAGE_RUNNERS.has(head)) return -1;
    if (word.startsWith("-") || word === "tsx" || EXEC_SUBCOMMANDS.has(word) || (word === "run" && head === "bun")) continue;
    if (RUNNER_VALUE_FLAG.test(unquote(words[j - 1]))) continue;
    return isScript(word) ? j : -1;
  }
  return -1;
}

/** The index of the word that runs the named script (`run-queue`, `run-story` or `runner-ui`) in one command segment, or -1. */
export function scriptWordIndex(words, name) {
  const i = commandStart(words);
  return i < words.length ? commandScriptIndex(words, i, name) : -1;
}

/** Spaces, shell separators and backslashes: blanked inside quotes and after a backslash. */
const SHELL_SPECIAL = /[\s;|&()$`<>\\]/g;

/**
 * The command as the shell splits it: each heredoc's body (the lines after `<<X`, `<<'X'`, `<<"X"` or `<<-X`, up to
 * the line `X`) is dropped, and the spaces, separators and backslashes inside single or double quotes, and a
 * backslash-escaped one outside them, become `_`. A quoted word stays one word with its quotes, so `npm run
 * "run-queue"` still reads as the runner; a commit message or a `grep "a\|b"` pattern is never a command.
 */
function maskedWithSources(command) {
  const n = command.length;
  /** Heredocs opened on the current line, whose bodies start on the next. */
  const pending = [];
  let out = "";
  /** The index in `command` each character of `out` comes from. */
  const from = [];
  const emit = (chunk, at) => {
    for (let k = 0; k < chunk.length; k++) from.push(Math.min(at + k, n - 1));
    out += chunk;
  };
  let i = 0;
  while (i < n) {
    const c = command[i];
    if (c === "'") {
      const end = command.indexOf("'", i + 1);
      const stop = end < 0 ? n : end;
      emit(`'${command.slice(i + 1, stop).replace(SHELL_SPECIAL, "_")}'`, i);
      i = stop + 1;
    } else if (c === '"') {
      let j = i + 1;
      while (j < n && command[j] !== '"') j += command[j] === "\\" ? 2 : 1;
      emit(`"${command.slice(i + 1, Math.min(j, n)).replace(SHELL_SPECIAL, "_")}"`, i);
      i = j + 1;
    } else if (c === "\\") {
      const next = command[i + 1] ?? "";
      emit(next === "\n" ? " " : `\\${next.replace(SHELL_SPECIAL, "_")}`, i);
      i += 2;
    } else if (command.startsWith("<<", i) && command[i + 2] !== "<") {
      const m = /^<<(-?)[ \t]*(?:'([^'\n]*)'|"([^"\n]*)"|\\?([^\s;|&<>()'"`]+))/.exec(command.slice(i));
      if (m) {
        const word = m[2] ?? m[3] ?? m[4];
        pending.push({ word, tabs: m[1] === "-" });
        emit(`<<${word.replace(SHELL_SPECIAL, "_")}`, i);
        i += m[0].length;
      } else {
        emit("<<", i);
        i += 2;
      }
    } else if (c === "\n" && pending.length > 0) {
      emit("\n", i);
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
      emit(c, i);
      i++;
    }
  }
  return { text: out, from };
}

/**
 * The command as the shell splits it (`maskedWithSources`): heredoc bodies dropped, and the spaces, separators and
 * backslashes inside quotes blanked to `_`.
 */
export const maskCommand = (command) => maskedWithSources(command).text;

/** The shell command separators outside quotes, which end a segment. */
const SEPARATOR = /&&|\|\||[;|&\n()]|\$\(|`/g;

/**
 * Where a segment hands a command text to a shell or to npx, or null: `{ at, skip }`, the word `words[at]` that holds
 * it and the characters before the text in that word. A shell (`bash -c "…"`, also `sh`, `zsh` or `dash`, and `-lc`,
 * `-ic` or `-l -c`) hands the first word after its flags once one of them holds `c`; a flag ending in `o` or `O`
 * (`-o pipefail`, `+O extglob`, `-eo pipefail`) takes the next word as its value. npx hands its `-c` or `--call` value
 * (`npx -c "…"`, `--call=…`); before it, a plain word after a flag may be that flag's value and is passed over, as
 * `managerScriptIndex` reads them, and any other plain word is the package's command, which ends the search.
 */
function handedCommandAt(words) {
  const i = commandStart(words);
  if (i >= words.length) return null;
  const head = unquote(words[i]).replace(/^.*\//, "");
  if (head === "npx") {
    for (let j = i + 1; j < words.length; j++) {
      const word = unquote(words[j]);
      if (word === "-c" || word === "--call") return j + 1 < words.length ? { at: j + 1, skip: 0 } : null;
      if (words[j].startsWith("--call=")) return { at: j, skip: "--call=".length };
      if (!word.startsWith("-") && !mayTakeValue(words[j - 1])) return null;
    }
    return null;
  }
  if (!SHELLS.has(head)) return null;
  let command = false;
  let j = i + 1;
  for (; j < words.length && /^[-+][A-Za-z]+$/.test(words[j]); j++) {
    if (words[j].startsWith("-") && words[j].includes("c")) command = true;
    if (/[oO]$/.test(words[j])) j++;
  }
  return command && j < words.length ? { at: j, skip: 0 } : null;
}

/** A shell word's text as the shell reads it: its outer quotes removed, and in double quotes, its escapes. */
function shellWordText(word) {
  if (/^'[^]*'$/.test(word)) return word.slice(1, -1);
  if (/^"[^]*"$/.test(word)) return word.slice(1, -1).replace(/\\([\\"$`\n])/g, "$1");
  return word;
}

/**
 * The top-level command segments of a shell command, split at the separators outside quotes: each one's words, and
 * the command text it hands a shell or npx (`bash -c "npm run x"`, `handedCommandAt`) as the shell reads it, or null.
 * That text is the same slice of the unmasked command, since `maskCommand` keeps a quoted word's characters where
 * they stand.
 */
function topSegments(command) {
  const { text, from } = maskedWithSources(command);
  const bounds = [];
  let start = 0;
  for (const m of text.matchAll(SEPARATOR)) {
    bounds.push([start, m.index]);
    start = m.index + m[0].length;
  }
  bounds.push([start, text.length]);
  return bounds.map(([a, b]) => {
    const found = [...text.slice(a, b).matchAll(/\S+/g)];
    const words = found.map((m) => m[0]);
    const handed = handedCommandAt(words);
    if (handed === null || handed.skip >= words[handed.at].length) return { words, handed: null };
    const first = a + found[handed.at].index;
    const word = command.slice(from[first + handed.skip], from[first + words[handed.at].length - 1] + 1);
    return { words, handed: shellWordText(word) };
  });
}

/**
 * The command texts a shell command hands a shell or npx (`bash -c "sed -i … f"`, `npx -c "…"`), each as the shell
 * reads it; only the top level's, so a caller reads a text's own handed commands by calling this on it.
 */
export const handedCommands = (command) => topSegments(command).flatMap(({ handed }) => (handed === null ? [] : [handed]));

/**
 * The words of each command segment of a shell command, split at the separators outside quotes. A segment that hands
 * a shell or npx a command (`bash -c "npm run x"`, `npx -c "…"`) is followed by that command's own segments.
 */
export function segments(command) {
  return topSegments(command).flatMap(({ words, handed }) => [words, ...(handed === null ? [] : segments(handed))]);
}

/** True when one of `words` is `--help` or `-h`, which each guarded script answers before any other work. */
const asksHelp = (words) => words.some((w) => ["--help", "-h"].includes(unquote(w)));

/** A flag's value in `atReloadCall`: a plain word or one quoted string that the shell expands nothing in, not starting with `-`. */
const LITERAL_VALUE = String.raw`(?:[\w./:@%+,=][\w./:@%+,=-]*|'(?!-)[^']+'|"(?!-)(?:[^"\\$\x60]|\\[\\"$\x60])+")`;

const AT_RELOAD_CALL = new RegExp(
  String.raw`^[ \t]*npm(?:[ \t]+(?:-s|--silent))?[ \t]+run(?:[ \t]+(?:-s|--silent))?[ \t]+run-queue[ \t]+--` +
    String.raw`(?:[ \t]+--(?:at-reload|at-reload-remove|reason|after)[ \t]+${LITERAL_VALUE})+[ \t]*$`,
);

/**
 * True when the whole command is one `npm run run-queue --` call whose only flags are those of the commands at reload,
 * each followed by its value (`LITERAL_VALUE`): no `VAR=` in front, which could hide the session, no `$(…)` in double
 * quotes, which this session's shell would run unseen by a hook, and no other command, pipe or redirect beside it.
 */
export const atReloadCall = (command) => AT_RELOAD_CALL.test(command);

/** True when a shell command starts, resumes or stops a run queue anywhere in it (a `--status` or `--help` call, or a lone `atReloadCall`, passes). */
export function runsQueue(command) {
  if (atReloadCall(command)) return false;
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "run-queue");
    return at >= 0 && !words.slice(at + 1).some((w) => unquote(w) === "--status") && !asksHelp(words.slice(at + 1));
  });
}

/** The flags a session's claim (`run-story <id> --session`) may carry beside `--session`. */
const SESSION_FLAGS = new Set(["--session", "--force", "--footprint", "--stop", "--release", "--again"]);

/** The `--session` flags that act on a claim the story already has, so only its own session may pass them. */
const OWN_CLAIM_FLAGS = ["--footprint", "--stop", "--release"];

/**
 * What a `run-story` call (`rest`, its words after the script, unquoted) needs to pass from a Claude Code session, or
 * null when it is guarded with no way through: `"none"` for `--status`, `--help`, and `--in-cloud` inside a cloud
 * session (`CLAUDE_CODE_REMOTE` set); `{ id, claim }` for a session-build call on story `id`, where `claim` is `"own"`
 * (`--session` with `--footprint`, `--stop` or `--release`, and `--land`: the story's claim must name the session),
 * `"first"` (`--session`, with or without `--force`: no claim, or one naming the session) or `"again"` (`--session --again`:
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
  if (flags.includes("--session")) {
    if (!flags.every((f) => SESSION_FLAGS.has(f))) return null;
    if (flags.some((f) => OWN_CLAIM_FLAGS.includes(f))) return { id, claim: "own" };
    return { id, claim: flags.includes("--again") ? "again" : "first" };
  }
  if (flags.length === 1 && flags[0] === "--land") return { id, claim: "own" };
  return null;
}

/**
 * True when story `id`'s claim lets a call of kind `claim` (`storyCall`) through from `session`: `part` is the story's
 * `sessionBuild` part, or null when it has none.
 */
export function claimAllows(claim, part, session) {
  const own = part !== null && typeof session === "string" && session !== "" && Array.isArray(part.sessions) && part.sessions.includes(session);
  if (own) return true;
  if (claim === "first") return part === null;
  if (claim === "again") return part === null || Boolean(part.stopped);
  return false;
}

/**
 * The `sessionBuild` part of story `id` in the backlog store of the clone `cwd` is in (`<git common dir>/backlog/store.db`),
 * read through a read-only connection, or null when the story has none, or there is no store, record or `cwd`.
 * Throws, naming the store, when the store cannot be opened or read or a record cannot be parsed, so that the hook
 * denies the claim with the error instead of reading it as no claim; throws too when git cannot name the common dir.
 * `run` runs git: the real one, or a fake in a test.
 */
export function storedClaim(cwd, id, run = git) {
  if (typeof cwd !== "string" || cwd === "") return null;
  const common = run(cwd, "rev-parse", "--git-common-dir");
  if (!common.ok) throw new Error(`git rev-parse --git-common-dir failed in ${cwd}: ${common.out}`);
  const file = join(resolve(cwd, common.out), "backlog", "store.db");
  if (!existsSync(file)) return null;
  let db = null;
  try {
    const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
    db = new DatabaseSync(file, { readOnly: true });
    const row = db.prepare("SELECT json FROM records WHERE kind = 'story' AND id = ?").get(id);
    const part = row ? JSON.parse(String(row.json)).sessionBuild : null;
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
 * `--cancel`, `--in-cloud` outside the cloud, and a session-build call (`storyCall`) the story's claim does not let
 * through. `session` is the calling session's id and `claimOf(id)` the story's `sessionBuild` part or null; with the
 * defaults (no session, no claim) a first claim and `--again` pass and every other session-build call is guarded.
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

/** The words a read-only start may hold: no quote, escape, expansion, glob, brace, tilde, comment, assignment or operator. */
const PLAIN_COMMAND = /^[ \t]*[\w./-]+(?:[ \t]+[\w./-]+)*[ \t]*$/;

/** The npm flags a read-only start may give npm itself, before the script's name. */
const NPM_QUIET = new Set(["-s", "--silent"]);

/**
 * The server's flags (`cli` in `scripts/runner-ui.ts`) a read-only start may carry, each with whether it takes the
 * next word as its value.
 */
const UI_FLAGS = new Map([
  ["--read-only", false],
  ["--verbose", false],
  ["--port", true],
  ["--idle-exit", true],
  ["--root", true],
]);

/**
 * True when the whole command is one start of the UI's read-only mode and nothing else: `node --import tsx` and the
 * script by path (`scripts/runner-ui.ts`), or `npm run runner-ui --` (`run-script`, and `-s` or `--silent` before the
 * script's name, also pass), then only the server's flags (`UI_FLAGS`), each value its own word not starting with `-`,
 * and `--read-only` among them. Any other character denies it: a separator, a redirect, a quote, a `$`, a backslash,
 * a glob or an `=` (so no `VAR=` in front), and a newline. So does a word before the script, a wrapper, any other flag,
 * a second `--`, and `--read-only` before npm's `--` (npm's own) or in a value's place (`--port --read-only`).
 */
export function readOnlyStart(command) {
  if (!PLAIN_COMMAND.test(command)) return false;
  const words = command.trim().split(/[ \t]+/);
  let at;
  if (words[0] === "node") {
    if (words[1] !== "--import" || words[2] !== "tsx" || !isScriptPath(words[3] ?? "", "runner-ui") || !words[3].endsWith(".ts")) return false;
    at = 4;
  } else if (words[0] === "npm") {
    at = 1;
    while (NPM_QUIET.has(words[at])) at++;
    if (!RUN_SUBCOMMANDS.has(words[at])) return false;
    at++;
    while (NPM_QUIET.has(words[at])) at++;
    if (words[at] !== "runner-ui" || words[at + 1] !== "--") return false;
    at += 2;
  } else return false;
  let readOnly = false;
  for (; at < words.length; at++) {
    const takesValue = UI_FLAGS.get(words[at]);
    if (takesValue === undefined) return false;
    if (words[at] === "--read-only") readOnly = true;
    if (takesValue) {
      at++;
      if (at >= words.length || words[at].startsWith("-")) return false;
    }
  }
  return readOnly;
}

/** True when a shell command starts the runner's UI anywhere in it (a `--help` call and a lone read-only start pass). */
export function startsUi(command) {
  if (readOnlyStart(command)) return false;
  return segments(command).some((words) => {
    const at = scriptWordIndex(words, "runner-ui");
    return at >= 0 && !asksHelp(words.slice(at + 1));
  });
}

/** True when a command's text holds a URL to one of the UI's write routes, whatever would send it. */
export const callsUiControl = (command) =>
  /(?:^|[^\w.-])(?:127\.0\.0\.1|localhost)(?::\d+)?\/api\/control\//i.test(command);

/** True when a path is the runner UI's command at reload or in the folder of the waiting ones, which the runner runs at a reload. */
export const isReloadCommandFile = (path) => /(?:^|\/)tmp\/state\/queues\/reload-command(?:\.json$|s\/)/.test(path);

const COMMAND_MENTION = /\breload-command\.json\b|\bqueues\/reload-commands\b/;
const READERS = new Set(["cat", "head", "tail", "less", "more", "grep", "rg", "jq", "wc", "ls", "stat", "diff", "file"]);

/** True when a path is in the grants folder, which only the grant hook and the grant launcher write (`run-queue-grant.ts`). */
export const isGrantFile = (path) => /(?:^|\/)run-queue-grants\//.test(path);

const GRANT_MENTION = /\brun-queue-grants\//;

/** True when a shell command may write the grants folder: it names a path in it outside a plain read. */
export function writesGrant(command) {
  return writesMentioned(command, GRANT_MENTION);
}

/** True when a shell command may write a command at reload: it names its file or folder outside a plain read. */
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
  "from docs/meta/procedures/queues.md#starting-stopping-resuming to run instead; with no terminal, the user may grant one " +
  "command by sending `authorize run-queue [flags]` as a message of its own (queues.md#granted-commands). " +
  "`npm run run-queue -- --status` is allowed, and so is a command for the runner's next reload, as the whole command with each value " +
  "one plain or quoted word and no $ or backtick in double quotes: `npm run run-queue -- --at-reload '<command>' --reason '<why>' [--after <story>]`, " +
  "or `--at-reload-remove <n>` (queues.md#commands-at-reload).";

export const LONE_CLAIM_REASON =
  "A claim (npm run run-story -- <id> --session, with or without --force or --again) must be the whole command: no cd, pipe, " +
  "2>&1 or other command beside it, and no RUN_STORY_SESSION of its own. Run it again on its own; the hook then sets " +
  "RUN_STORY_SESSION to this session's id, which run-story records on the claim.";

export const STORY_REASON =
  "Running a story in the cloud (npm run run-story -- <id> --cloud, --again, --watch, --land, --cancel) is the user's " +
  "to do: each spends the window unattended, writes main or ends a held launch, so the user starts it from a " +
  "terminal or with the runner UI's Run in cloud button. Give the user the command to run instead. `npm run run-story -- --status` is allowed, " +
  "and so is this session's own claim: `<id> --session` (or with --force) when the story has no claim, `--session --again` also on a stopped one, and `--session` with " +
  "--footprint, --stop or --release, or `<id> --land`, when the story's claim names this session.";

export const UI_REASON =
  "Starting the runner's UI in its write mode (npm run runner-ui with no --read-only) is the user's to do, in their own " +
  "terminal: it serves until it is stopped and starts the runner, and a session's Bash call is killed after two hours. " +
  "Ask the user to start it. A session's way is the read-only mode, which serves every GET and ends itself: " +
  "`node --import tsx scripts/runner-ui.ts --read-only` (with --port N, --idle-exit N, --root DIR or --verbose if needed) " +
  "as the whole command, with no cd, pipe, redirect, quotes, VAR= or other command beside it, run in the background " +
  "(run_in_background); it prints its URL on its first line.";

export const CONTROL_REASON =
  "A session must not drive the runner: the UI's write routes (/api/control/…) set the run keys, stop, reload, " +
  "start and resume the runner and run a story in the cloud, and the user does that from the page. Give the user the change to make there " +
  "instead. Reading /api/status, /api/backlog and /api/logs is allowed.";

export const COMMAND_REASON =
  "The commands at reload (tmp/state/queues/reload-command.json and reload-commands/) are shell commands the runner runs at a " +
  "reload, outside this session's permissions, so no session writes the files. Set one with `npm run run-queue -- --at-reload " +
  "'<command>' --reason '<why>' [--after <story>]` as the whole command (queues.md#commands-at-reload). Reading them (Read, cat, jq) is allowed.";

export const GRANT_REASON =
  "The grants folder (tmp/state/queues/run-queue-grants/) holds the runner commands the user granted, which the grant " +
  "launcher runs as the user's: only the grant hook writes a grant, from the user's own message, and only the launcher " +
  "a result. Reading it (Read, cat, jq) is allowed.";

/**
 * The deny reason for a tool call, or null to let it run. `claimOf(id)` reads story `id`'s `sessionBuild` part (null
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
    if (writesReloadCommand(tool.command)) return COMMAND_REASON;
    if (writesGrant(tool.command)) return GRANT_REASON;
  }
  if (typeof tool.file_path === "string" && isReloadCommandFile(tool.file_path)) return COMMAND_REASON;
  if (typeof tool.file_path === "string" && isGrantFile(tool.file_path)) return GRANT_REASON;
  return null;
}

/** The environment variable `run-story` reads the calling session's id from; `inject-run-story-session.mjs` sets it. */
export const SESSION_ENV = "RUN_STORY_SESSION";

/** The hook's PreToolUse decision for a tool call: a deny with `denial`'s reason, or null to print nothing. */
export function decision(input, claimOf = (id) => storedClaim(input?.cwd, id)) {
  const reason = denial(input, claimOf);
  return reason ? { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const out = decision(input);
    if (out) {
      logFire("deny-run-queue", "deny", input);
      process.stdout.write(JSON.stringify({ hookSpecificOutput: out }));
    }
  });
  process.exit(0);
}
