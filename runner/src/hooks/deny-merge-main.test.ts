import assert from "node:assert/strict";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { mergedIntoMain } from "./deny-merge-main.mjs";

/** The main checkout is on main, its worktree `/r/wt` on `topic`. */
const branch = (dir: string): string => (dir === "/r" ? "main" : dir === "/r/wt" ? "topic" : "");

describe("deny-merge-main", () => {
  it("names the branch a merge brings into a checkout on main, wherever the call reaches it from", () => {
    for (const [cwd, command] of [
      ["/r", "git merge --ff-only topic"],
      ["/r", "git merge --no-ff -m 'topic: merge topic' topic"],
      ["/r", "git merge topic && git branch -d topic"],
      ["/r/wt", "git -C /r merge --ff-only topic 2>&1 | tail -3"],
      ["/r/wt", "cd /r && git merge topic"],
      ["/r/wt", "git rebase main && (cd .. && git merge topic)"],
      ["/r/wt", "bash -c 'cd /r; git merge topic'"],
      ["/r", "if true; then git merge topic; fi"],
    ] as const) {
      assert.equal(mergedIntoMain(command, cwd, branch), "topic", command);
    }
  });

  it("passes a merge elsewhere, one that brings no local branch in, a run branch, and a mention", () => {
    for (const [cwd, command] of [
      ["/r/wt", "git merge main"],
      ["/r", "git -C wt merge main"],
      ["/r", "cd wt && git merge other"],
      ["/r", "cd $WT && git merge topic"],
      ["/r", "git merge --abort"],
      ["/r", "git merge origin/main"],
      ["/r", 'git merge --no-ff --no-edit -m "a: merge run/a" run/a'],
      ["/r", "git merge-base main topic"],
      ["/r", "grep -rn 'git merge topic' docs"],
      ["/r", "npm run land -- topic"],
      ["/r", "git merge --no-ff run/a 2>&1 | tail -3"],
      // The reader cannot read it.
      ["/r", "git merge topic; echo 'a"],
    ] as const) {
      assert.equal(mergedIntoMain(command, cwd, branch), null, command);
    }
  });
});
