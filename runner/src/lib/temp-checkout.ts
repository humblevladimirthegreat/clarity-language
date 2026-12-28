// Temp folders a test can hand to code that takes a `MainCheckout` or a `Checkout` (checkouts.ts): each has the `.git`
// folder that `mainCheckout` looks for, empty until the test runs `git init` in it, which fills it, or the `.git` file
// that `runCheckout` looks for.

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mainCheckout, type MainCheckout, runCheckout, type RunCheckout } from "./checkouts.ts";

/** A new temp folder named from `prefix`, with an empty `.git` folder, as a main checkout. */
export function tempCheckout(prefix: string): MainCheckout {
  const root = mkdtempSync(join(tmpdir(), prefix));
  mkdirSync(join(root, ".git"));
  return mainCheckout(root);
}

/** A new temp folder named from `prefix`, with a `.git` file pointing nowhere, as a run worktree. */
export function tempWorktree(prefix: string): RunCheckout {
  const root = mkdtempSync(join(tmpdir(), prefix));
  writeFileSync(join(root, ".git"), "gitdir: /nonexistent\n");
  return runCheckout(root);
}
