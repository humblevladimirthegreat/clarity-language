import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { SampleProject } from "./lib/sample-project.ts";

describe("the TypeScript sample, run from start to merge", () => {
  let sample: SampleProject;
  let first = "";
  before(async () => {
    sample = SampleProject.open("typescript", ["title-case", "mend-dates"]);
    first = await sample.cutOff(".claude/worktrees/mend-dates/tmp/waiting", "--stories", "2");
  });
  after(() => sample.remove());

  it("holds no phase for a test that fails on the main branch too", () => {
    assert.match(first, /src\/dates\.test\.ts/);
    assert.match(first, /title-case phase 1 HANDOFF/);
    assert.doesNotMatch(first, /fails the gate/);
    assert.match(sample.git("log", "--format=%s", "main"), /^title-case: merge run\/title-case$/m);
  });

  it("goes on with a merge that the machine's end cut off in the middle of its rebase", () => {
    const second = sample.runner(...SampleProject.queueArgs("--resume", "--stories", "1"));
    assert.match(second, /mend-dates an earlier rebase was cut off in \.claude\/worktrees\/mend-dates; aborted it/);
    assert.match(sample.git("log", "--format=%s", "main"), /^mend-dates: merge run\/mend-dates\n/, second);
    assert.ok(existsSync(join(sample.root, "docs/backlog/done/mend-dates.md")));
    sample.passes("npm", "run", "-s", "test");
    assert.equal(sample.git("status", "--short"), "");
  });
});
