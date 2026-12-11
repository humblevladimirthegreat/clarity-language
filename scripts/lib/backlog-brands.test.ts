// The brands and closed unions of the backlog's types, checked by the compiler: each `// @ts-expect-error` below is a
// mistake `tsc` must refuse, so a brand that loosens (an alias of `string` again, a writer that takes any checkout)
// fails `npm run typecheck` at the line whose error went away. The calls sit in a function no test runs, since they
// would act on real folders; the tests below run what can run.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { stepCostSchema } from "./backlog-schemas.ts";
import type { RunCheckout } from "./checkouts.ts";
import type { GitRun } from "./run-queue-procs.ts";
import { commitFiles } from "./main-commit.ts";
import { epicFile, findEpic, storyFile, storyId } from "./plan-paths.ts";
import type { NewStepCost } from "./run-queue-state.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** Each mistake the types refuse; never called. */
export function refusedByTheTypes(git: GitRun, worktree: RunCheckout): void {
  const root = tempCheckout("brands-");
  // An epic's lookup takes an `EpicFile`, not a story's id.
  // @ts-expect-error a StoryId is not an EpicFile
  findEpic(root, storyId("a-story"));
  findEpic(root, epicFile("an-epic"));

  // A writer of tracked files that commits to main takes the main checkout, never a run worktree.
  // @ts-expect-error a RunCheckout is not a MainCheckout
  commitFiles(git, worktree, { writes: [], message: "x" });
  commitFiles(git, root, { writes: [], message: "x" });

  // `plan-paths.ts` takes a branded root, never a bare path.
  // @ts-expect-error a string is not a Checkout
  storyFile("/some/folder", "a-story");
  storyFile(root, "a-story");

  // A `spent` entry's step is one the runner writes.
  // @ts-expect-error "phase 1 fixx" is not a SpentStep
  const misspelt: NewStepCost = { step: "phase 1 fixx" };
  const written: NewStepCost = { step: "phase 1 fix" };
  void [misspelt, written];
}

describe("the backlog's brands", () => {
  it("refuses a misspelt step at run time too, as the store's schema", () => {
    assert.equal(stepCostSchema.safeParse({ step: "phase 1 fix" }).success, true);
    assert.equal(stepCostSchema.safeParse({ step: "phase 1 fixx" }).success, false);
  });

  it("keeps a story's id and an epic's file apart at run time: the epic's carries its .md", () => {
    assert.equal(epicFile("an-epic"), "an-epic.md");
    assert.throws(() => storyId("a-story.md"));
  });
});
