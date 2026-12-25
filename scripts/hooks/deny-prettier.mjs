#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny any run of prettier. The repo has no
 * prettier config, so prettier rewrites whole files in its default style and
 * buries the real edit; agents that ran it had to restore the files and redo
 * their work. Wired in .claude/settings.json; the rule is in AGENTS.md
 * (Tools and commands).
 *
 * Denied: `prettier` in command position (as a command's name, after a runner
 * such as `npx`, `npm exec`, `pnpm dlx`, `yarn`, `bunx`, or as a path ending
 * in `/prettier`). A mention as an argument (`grep prettier`), in quotes or in a
 * heredoc passes, and so does a command the shell reader cannot read.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the
 * call goes on) otherwise. A crash blocks the call (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { commandsIn, textsOf, WRAPPERS } from "./shell-read.mjs";

/** Words that run the command after them, beside the shared wrappers. */
const PREFIXES = new Set([...WRAPPERS, "xargs"]);
const RUNNERS = new Set(["npx", "bunx", "pnpx"]);
const RUNNER_SUBCOMMANDS = new Set(["exec", "dlx", "x"]);
const PACKAGE_MANAGERS = new Set(["npm", "pnpm", "yarn", "bun"]);

/** True when the word names the prettier binary or package. */
const isPrettier = (word) => /^(?:.*\/)?prettier(?:@[^\s]*)?$/.test(word);

/** True when a command with words `words` runs prettier. */
function wordsRunPrettier(words) {
  let i = 0;
  // Skip prefixes such as `env`, `time`, `xargs`, with their assignments, flags and numbers.
  while (i < words.length && (/^\w+=/.test(words[i]) || PREFIXES.has(words[i]) || (i > 0 && /^-|^\d+[smh]?$/.test(words[i])))) i++;
  if (i >= words.length) return false;
  if (isPrettier(words[i])) return true;
  const head = words[i];
  if (RUNNERS.has(head) || PACKAGE_MANAGERS.has(head)) {
    i++;
    // `npm exec`, `pnpm dlx`, `yarn dlx`, `bun x`; `yarn prettier` and `pnpm prettier` run it directly.
    if (PACKAGE_MANAGERS.has(head) && RUNNER_SUBCOMMANDS.has(words[i])) i++;
    while (i < words.length && words[i].startsWith("-")) {
      // `--package prettier` / `-p prettier` names the package to run.
      if ((words[i] === "--package" || words[i] === "-p") && isPrettier(words[i + 1] ?? "")) return true;
      if (/^--package=/.test(words[i]) && isPrettier(words[i].slice("--package=".length))) return true;
      i++;
    }
    if (words[i] === "--") i++;
    return i < words.length && isPrettier(words[i]);
  }
  return false;
}

/** True when a shell command runs prettier anywhere in it. */
export function runsPrettier(command) {
  return commandsIn(command).some((c) => wordsRunPrettier(textsOf(c)));
}

export const REASON =
  "prettier is denied in this repo: there is no prettier config, so it rewrites whole files in its default " +
  "style and buries your edit. Match the surrounding code's formatting by hand. If you already reformatted a " +
  "file, restore it with `git checkout -- <file>` (after saving your own edits) and redo only your change. " +
  "For JSON under data/, use `npm run format-json`.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = hookInput();
    const command = input?.tool_input?.command;
    if (typeof command === "string" && runsPrettier(command)) {
      logFire("deny-prettier", "deny", input);
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: REASON,
          },
        }),
      );
    }
  });
  process.exit(0);
}
