// The runner's two kinds of checkout, as types a plain path cannot pass for: the main checkout, where the story files
// and the cloud records live and every commit of them lands, and a run worktree, where a story's
// handoff, phases and run state live on `run/<id>`. A step that writes the state takes a `MainCheckout`, so handing it
// a run worktree, or any path not marked here, fails `tsc`. Each brand is put on in this file only, by `checkoutAt`,
// which looks at the folder's `.git` instead of trusting the caller: a main checkout has a `.git` folder, a worktree a
// `.git` file.

import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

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

/** Marks `path` as whichever checkout its `.git` says; throws when it has none. */
export function checkoutAt(path: string): Checkout {
  const kind = gitKind(path);
  if (kind === "folder") return path as MainCheckout;
  if (kind === "file") return path as RunCheckout;
  throw new Error(`${path} is not a checkout: it has no .git`);
}
