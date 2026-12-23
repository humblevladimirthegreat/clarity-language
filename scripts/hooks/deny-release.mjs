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
 * message) passes: the command is split as the shell splits it, by the run-queue hook's `segments`.
 *
 * Prints a PreToolUse decision of "deny" on stdout; prints nothing (and the call goes on) otherwise.
 * A crash blocks the call (`failClosed`).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { scriptWordIndex, segments, unquote, WRAPPERS } from "./deny-run-queue.mjs";
import { logFire } from "./fire-log.mjs";
import { failClosed } from "./fail-closed.mjs";

/** `git` options that take the next word as their value. */
const GIT_VALUE_OPTIONS = new Set(["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--exec-path", "--config-env"]);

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

/** The words after the command name when a segment runs `name` (a word or a path ending in `/name`), else null. */
function commandArgs(words, name) {
  let i = 0;
  while (i < words.length && (/^\w+=/.test(words[i]) || WRAPPERS.has(words[i]) || (i > 0 && /^-|^\d+[smh]?$/.test(words[i])))) i++;
  if (i >= words.length || !new RegExp(`^(?:.*/)?${name}$`).test(unquote(words[i]))) return null;
  return words.slice(i + 1).map(unquote);
}

/** The git subcommand of a segment, its arguments and the folder its last `-C` names (null with none), or null when the segment does not run git. */
export function gitCall(words) {
  const args = commandArgs(words, "git");
  if (!args) return null;
  let i = 0;
  let dir = null;
  while (i < args.length && args[i].startsWith("-")) {
    if (args[i] === "-C") dir = args[i + 1] ?? null;
    i += GIT_VALUE_OPTIONS.has(args[i]) ? 2 : 1;
  }
  return i < args.length ? { sub: args[i], args: args.slice(i + 1), dir } : null;
}

/** True when one command segment releases, tags, or pushes a release. */
function segmentReleases(words) {
  const at = scriptWordIndex(words, "release");
  if (at >= 0) return !words.slice(at + 1).some((w) => SAFE_RELEASE_ARGS.has(unquote(w)));
  const git = gitCall(words);
  if (git?.sub === "tag") return git.args.length > 0 && !git.args.some((a) => TAG_READ_OPTION.test(a));
  if (git?.sub === "push") return git.args.some(RELEASE_PUSH_WORD);
  const gh = commandArgs(words, "gh");
  if (gh?.[0] === "release") return !["list", "view", "ls"].includes(gh[1] ?? "list");
  return false;
}

/** True when a shell command releases the site, makes or deletes a tag, or pushes one, anywhere in it. */
export const releases = (command) => segments(command).some(segmentReleases);

export const REASON =
  "Releasing the site is the user's to do: a pushed v* tag deploys it (docs/meta/releases.md). Do not make, delete " +
  "or push a tag, push to the release branch, or run `npm run release`; tell the user the release is ready and let " +
  "them run `npm run release` (or `npm run release -- --at <commit>`). Listing tags (`git tag -l`) and " +
  "`npm run release -- --dry-run` (or `-- --help`) are allowed.";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  failClosed(() => {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const command = input?.tool_input?.command;
    if (typeof command === "string" && releases(command)) {
      logFire("deny-release", "deny", input);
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
