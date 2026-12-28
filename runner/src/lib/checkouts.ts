// The runner's two kinds of checkout, as types a plain path cannot pass for: the main checkout, where the story files
// and the cloud records live and every commit of them lands, and a run worktree, where a story's
// handoff, phases and run state live on `run/<id>`. A step that writes the state takes a `MainCheckout`, so handing it
// a run worktree, or any path not marked here, fails `tsc`. Each brand is put on in this file only, by the functions
// below, which look at the folder's `.git` instead of trusting the caller: a main checkout has a `.git` folder, a
// worktree a `.git` file. The cloud's clone, which is both, gets both from `cloneCheckouts`.

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { GitRun } from "./git-run.ts";

/** The main checkout's root: the story files and the commits of them. */
export type MainCheckout = string & { readonly __checkout: "main" };

/** A run worktree's root (or the cloud's clone, which holds the run): the handoff, the phases and the run state. */
export type RunCheckout = string & { readonly __checkout: "run" };

/** Either checkout: what `plan-paths.ts` takes as a root, so a bare string never reaches a lookup. */
export type Checkout = MainCheckout | RunCheckout;

/** What `<path>/.git` is: a folder in a main checkout, a file in a worktree, missing elsewhere. */
function gitKind(path: string): "folder" | "file" | "none" {
  const git = join(path, ".git");
  if (!existsSync(git)) return "none";
  return statSync(git).isDirectory() ? "folder" : "file";
}

/** The git folder of the checkout `path`, a worktree's own when it is one, read from its `.git`; null when it has none. */
export function gitDirOf(path: string): string | null {
  const kind = gitKind(path);
  if (kind === "none") return null;
  const git = join(path, ".git");
  if (kind === "folder") return git;
  const to = /^gitdir:\s*(.+)$/m.exec(readFileSync(git, "utf8"))?.[1];
  return to === undefined ? null : resolve(path, to.trim());
}

/** Marks `path` as the main checkout: `REPO_ROOT` at a launch, or a test's temp repo. Throws unless `.git` is a folder. */
export function mainCheckout(path: string): MainCheckout {
  const kind = gitKind(path);
  if (kind !== "folder") throw new Error(`${path} is not a main checkout: its .git is ${kind === "file" ? "a file (a worktree)" : "missing"}`);
  return path as MainCheckout;
}

/**
 * Marks `path` as a run worktree: `worktreePath`'s, or a test's. Throws when `.git` is a folder (a main checkout) or
 * when the folder exists with no `.git`. A path that does not exist yet passes: the worktree is made later, or its
 * caller reports it missing.
 */
export function runCheckout(path: string): RunCheckout {
  if (!existsSync(path)) return path as RunCheckout;
  const kind = gitKind(path);
  if (kind !== "file") throw new Error(`${path} is not a run worktree: its .git is ${kind === "folder" ? "a folder (a main checkout)" : "missing"}`);
  return path as RunCheckout;
}

/** Marks `path` as whichever checkout its `.git` says; throws when it has none. */
export function checkoutAt(path: string): Checkout {
  const kind = gitKind(path);
  if (kind === "folder") return path as MainCheckout;
  if (kind === "file") return path as RunCheckout;
  throw new Error(`${path} is not a checkout: it has no .git`);
}

/**
 * The cloud's clone `path` as both checkouts (`cloudDeps` of run-story-deps.ts): there the run's branch is checked out
 * in the one clone, so the story files and the run state are written in the same folder.
 */
export function cloneCheckouts(path: string): { main: MainCheckout; run: RunCheckout } {
  return { main: mainCheckout(path), run: path as RunCheckout };
}

/** The main checkout of the clone `root` is in, from git's common folder. */
export function mainOf(root: Checkout, git: GitRun): MainCheckout {
  const r = git(root, "rev-parse", "--path-format=absolute", "--git-common-dir");
  if (!r.ok || !r.out) throw new Error(`git cannot say which clone ${root} is in: ${r.out}`);
  return mainCheckout(dirname(r.out.trim()));
}
