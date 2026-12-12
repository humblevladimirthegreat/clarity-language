/**
 * Throwaway git repositories for the merge drivers' tests, in the OS temp directory: each has the drivers defined in
 * its config by absolute path, and a `.gitattributes` naming the files that use them.
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { git as runGit } from "../lib/git-run.ts";
import { DRIVERS } from "./install.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** tsx's loader, so a driver run is one node process rather than the tsx CLI's two. */
const TSX_LOADER = import.meta.resolve("tsx");

/** Defines the drivers in the config of the repository at `dir`, each running this checkout's script by absolute path. */
export function configureDrivers(dir: string): void {
  for (const { name, script } of DRIVERS) {
    git(dir, "config", `merge.${name}.name`, name);
    git(dir, "config", `merge.${name}.driver`, `node --import '${TSX_LOADER}' '${join(ROOT, script)}' %O %A %B`);
  }
}

/** The `.gitattributes` of a test repo: the lexicon CSVs and the sidebar JSON with their drivers. */
export const TEST_ATTRIBUTES = [
  "data/lexicon-published.csv merge=ageben-lexicon",
  "data/lexicon-compounds.csv merge=ageben-lexicon",
  "data/lexicon-overlays.csv merge=ageben-lexicon",
  "docs/grammar/.vitepress/lib/reading-order.json merge=ageben-sidebar",
  "",
].join("\n");

/** Runs git in `cwd`, asserting it succeeds; its trimmed stdout. */
export function git(cwd: string, ...args: string[]): string {
  const run = runGit(cwd, ...args);
  assert.ok(run.ok, `git ${args.join(" ")}: ${run.out}`);
  return run.out;
}

/**
 * Runs git in `cwd`, without asserting: its status, 0 on success, -1 when git did not start, else 1 (a merge's or a
 * cherry-pick's exit on a conflict), and its output, or its message when it failed.
 */
export function gitStatus(cwd: string, ...args: string[]): { status: number; out: string } {
  const run = runGit(cwd, ...args);
  return { status: run.ok ? 0 : run.reason === "spawn" ? -1 : 1, out: run.out };
}

/** Writes `files` (path to text) in `cwd` and commits them. */
export function commitFiles(cwd: string, files: Record<string, string>, message = "edit"): void {
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
    git(cwd, "add", file);
  }
  git(cwd, "commit", "--quiet", "-m", message);
}

/** A new repository on `main` with the drivers and `TEST_ATTRIBUTES` committed, and `files` committed after them. */
export function makeDriverRepo(files: Record<string, string>): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "merge-driver-")));
  git(dir, "init", "--quiet", "-b", "main");
  git(dir, "config", "user.name", "test");
  git(dir, "config", "user.email", "test@example.com");
  git(dir, "config", "commit.gpgsign", "false");
  git(dir, "config", "maintenance.auto", "false");
  configureDrivers(dir);
  commitFiles(dir, { ".gitattributes": TEST_ATTRIBUTES, ...files }, "base");
  return dir;
}

export const dropRepo = (dir: string): void => rmSync(dir, { recursive: true, force: true });

/**
 * Branches `a` and `b` off `main` in `dir`, commits `ours` on `a` and `theirs` on `b`, then from `a` merges `b`
 * (`how` "merge") or cherry-picks its commit ("cherry-pick"); the command's exit status.
 */
export function mergeBranches(dir: string, ours: Record<string, string>, theirs: Record<string, string>, how: "merge" | "cherry-pick"): number {
  git(dir, "checkout", "--quiet", "-b", "b", "main");
  commitFiles(dir, theirs, "theirs");
  git(dir, "checkout", "--quiet", "-b", "a", "main");
  commitFiles(dir, ours, "ours");
  return (how === "merge" ? gitStatus(dir, "merge", "--no-edit", "--quiet", "b") : gitStatus(dir, "cherry-pick", "b")).status;
}
