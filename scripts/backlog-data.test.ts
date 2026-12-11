/**
 * The repo's own product backlog passes the checks its files alone answer (`docs/meta/procedures/backlog.md#story-checks`):
 * every story file parses, ids are unique and match file names, every link names a story, no `after` cycle, every story
 * not done names an epic in an epic folder or none. A missing priority is not a problem. The check reads no store, so
 * it passes in a clone that has none.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { loadFiles, validateFiles } from "./lib/backlog-files.ts";
import { checkoutAt } from "./lib/checkouts.ts";

describe("backlog data", () => {
  it("the repo's backlog has no problem", () => {
    assert.deepEqual(validateFiles(loadFiles(checkoutAt(REPO_ROOT), new Date())), []);
  });
});
