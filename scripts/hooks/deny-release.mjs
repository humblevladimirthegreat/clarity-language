#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny releasing the site. A pushed `v*` tag deploys it (docs/meta/releases.md), so tagging
 * a release is the user's to do. Wired in .claude/settings.json.
 *
 * Denied: running the release script (`npm run release`, or `scripts/release.ts` run by `tsx`, `node` or a runner)
 * other than with `--dry-run`, `--help` or `-h`; `git tag` other than listing or verifying (`git tag`, `-l`,
 * `--list`, `-n`, `-v`, `--contains`, `--points-at`, `--merged` and the like); `git push` of a tag or to the `release` branch (`--tags`,
 * `--follow-tags`, `--mirror`, `tag <name>`, a `refs/tags/` refspec, a `v<digit>` refspec, or `release` as the
 * destination); and `gh release` other than `list` and `view`. A mention as an argument (`grep "git tag"`, a commit
 * message) passes: the commands are the shell reader's (`shell-read.mjs`). A command the reader cannot read is denied.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { fileURLToPath } from "node:url";

import { scriptWordIndex } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";
import { failClosed, hookInput } from "./fail-closed.mjs";
import { allCommands, commandCall, gitCall, readCommand, textsOf, UNREAD_REASON } from "./shell-read.mjs";

/** `git tag` options that make it list or verify, never create or delete. */
const TAG_READ_OPTION = /^(?:-l|--list|-v|--verify|-n\d*|--contains|--no-contains|--points-at|--merged|--no-merged|--column|--no-column)(?:=|$)/;

/** Release-script arguments that make a run change nothing: a dry run, or the help, which prints and exits first. */
const SAFE_RELEASE_ARGS = new Set(["--dry-run", "--help", "-h"]);

/** A `git push` word that pushes a tag or to the `release` branch. */
const RELEASE_PUSH_WORD = (word) =>
  ["--tags", "--follow-tags", "--mirror", "tag"].includes(word) ||
  word.includes("refs/tags/") ||
  /^[+:]?v\d/.test(word) ||
  /:\+?v\d/.test(word) ||
  /(?:^|:)\+?(?:refs\/heads\/)?release$/.test(word);

/** True when one command releases, tags, or pushes a release. */
function commandReleases(command) {
  const words = textsOf(command);
  const at = scriptWordIndex(words, "release");
  if (at >= 0) return !words.slice(at + 1).some((w) => SAFE_RELEASE_ARGS.has(w));
  const git = gitCall(command);
  if (git?.sub === "tag") return git.args.length > 0 && !git.args.some((a) => TAG_READ_OPTION.test(a));
  if (git?.sub === "push") return git.args.some(RELEASE_PUSH_WORD);
  const call = commandCall(command);
  if (call?.name === "gh" && call.args[0] === "release") return !["list", "view", "ls"].includes(call.args[1] ?? "list");
  return false;
}

/** True when a shell command releases the site, makes or deletes a tag, or pushes one, anywhere in it. */
export const releases = (command) => allCommands(readCommand(command)).some(commandReleases);

export const REASON =
  "Releasing the site is the user's to do: a pushed v* tag deploys it (docs/meta/releases.md). Do not make, delete " +
  "or push a tag, push to the release branch, or run `npm run release`; tell the user the release is ready and let " +
  "them run `npm run release` (or `npm run release -- --at <commit>`). Listing tags (`git tag -l`) and " +
  "`npm run release -- --dry-run` (or `-- --help`) are allowed.";

/** The deny reason for a shell command, or null to let it run. */
export function denial(command) {
  const { error } = readCommand(command);
  if (error !== null) return UNREAD_REASON(error);
  return releases(command) ? REASON : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = hookInput();
    const command = input?.tool_input?.command;
    const reason = typeof command === "string" ? denial(command) : null;
    if (reason) {
      logFire("deny-release", "deny", input);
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
  });
  process.exit(0);
}
