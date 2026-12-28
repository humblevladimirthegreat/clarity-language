#!/usr/bin/env node
/**
 * PreToolUse hook on Bash: deny a `git merge` of a branch into `main`, the settings' `mainBranch`, by hand. It would land without the merge lock, so
 * the branch and a runner merge under way would each find `main` moved and check again; `npm run land` takes the lock
 * (docs/meta/procedures/conducting.md#rebasing-onto-main). Wired in .claude/settings.json.
 *
 * Denied: `git merge <branch>` in a checkout on `main`, the one the call runs in, a `cd` before it or `git -C` names.
 * Passed: a merge in a checkout on another branch; `--abort`, `--continue` and `--quit`; a merge with no branch named,
 * or of `origin/…` or `FETCH_HEAD`, which bring in what is on `main` already; and `run/<id>`, which a runner session
 * merges by hand (docs/meta/procedures/runs.md#merging-the-run-branch). A folder it cannot read from the command (a
 * variable) passes too, and so does a command the shell reader cannot read: this keeps a session from a mistake, and is
 * no guard against one that means to.
 *
 * A rule of `bash.mjs`, which every Bash call runs; a crash blocks the call (`rules.mjs`).
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runRules } from "./rules.mjs";
import { commandsIn, gitCall, textsOf } from "./shell-read.mjs";

/** `git merge` options that take the next word as their value. */
const VALUE_OPTIONS = new Set(["-m", "-F", "--file", "-s", "--strategy", "-X", "--strategy-option", "--into-name", "--cleanup"]);

/** Options of a `git merge` that ends or resumes a merge under way, or prints help. */
const NO_NEW_MERGE = new Set(["--abort", "--continue", "--quit", "-h", "--help"]);

/** A merged name that brings no branch of this clone's in, or that a runner session merges by hand. */
const PASSED_NAME = /^(?:(?:refs\/remotes\/)?origin\/|FETCH_HEAD$|@\{u|(?:refs\/heads\/)?run\/)/;

/** The branches a `git merge` with `args` merges; none when it ends or resumes one. */
function mergedNames(args) {
  if (args.some((a) => NO_NEW_MERGE.has(a))) return [];
  const names = [];
  for (let i = 0; i < args.length; i++) {
    if (VALUE_OPTIONS.has(args[i])) i++;
    else if (!args[i].startsWith("-")) names.push(args[i]);
  }
  return names;
}

/** `word` as a folder from `dir`; null when `dir` is unknown or the shell would expand the word. */
function folder(dir, word) {
  if (dir === null || /[$`*?]/.test(word)) return null;
  return resolve(dir, word.replace(/^~(?=\/|$)/, homedir()));
}

/** The branch checked out in `dir`, or "" when git names none. */
function branchOf(dir) {
  const r = spawnSync("git", ["-C", dir, "symbolic-ref", "--short", "-q", "HEAD"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "";
}

/** The branch that stories merge into. The settings are loaded only for a merge, since each Bash call runs this hook. */
const mainBranch = () => createRequire(import.meta.url)("../lib/this-project.ts").MAIN_BRANCH;

/** The first branch a shell command run in `cwd` merges into `main` by hand, or null; `branch` gives a folder's branch. */
export function mergedIntoMain(command, cwd, branch = branchOf) {
  let dir = cwd;
  for (const c of commandsIn(command)) {
    const words = textsOf(c);
    if (words[0] === "cd") {
      const to = words.slice(1).find((w) => w !== "--");
      dir = to === undefined ? homedir() : folder(dir, to);
      continue;
    }
    const git = gitCall(c);
    if (git?.sub !== "merge") continue;
    const name = mergedNames(git.args).find((n) => !PASSED_NAME.test(n));
    if (name === undefined) continue;
    const at = git.dir === null ? dir : folder(dir, git.dir);
    if (at !== null && branch(at) === mainBranch()) return name;
  }
  return null;
}

export const reason = (name) =>
  `Merging ${name} into main by hand skips the merge lock, so main can move under your check, and yours under a runner ` +
  "merge's, and each checks again (docs/meta/procedures/conducting.md#rebasing-onto-main). Commit everything on the " +
  `branch and run \`npm run land -- ${name}\` instead, in the background: it waits for the lock, rebases, runs the one ` +
  "check and fast-forwards main, so run no rebase or verify of your own first.";

/** The hook's rule (`rules.mjs`). */
export function rule(input) {
  const command = input?.tool_input?.command;
  // Most calls hold no merge: no git.
  if (typeof command !== "string" || !/\bmerge\b/.test(command)) return null;
  const name = mergedIntoMain(command, input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd());
  return name === null ? null : { deny: reason(name) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runRules([["deny-merge-main", rule]]);
