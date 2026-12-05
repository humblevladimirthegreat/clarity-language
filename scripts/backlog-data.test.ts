/**
 * The repo's own product backlog passes `validate` (`docs/meta/procedures/backlog.md#commands-and-checks`): every story file and
 * `queue.json` parse, ids are unique and match file names, every link names a story, no `after` cycle, every story not
 * done names an epic in an epic folder or none, and every standing request names only stories that exist. A missing
 * priority is not a problem.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { loadBacklog, validate } from "./lib/backlog.ts";

describe("backlog data", () => {
  it("the repo's backlog has no problem", () => {
    assert.deepEqual(validate(loadBacklog(REPO_ROOT)), []);
  });
});
