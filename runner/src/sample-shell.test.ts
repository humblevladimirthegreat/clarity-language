import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { SampleProject } from "./lib/sample-project.ts";

describe("the shell sample, run from start to merge", () => {
  let sample: SampleProject;
  let first = "";
  before(async () => {
    sample = SampleProject.open("shell", ["greet-by-name", "say-goodbye", "count-greetings"]);
    first = await sample.cutOff(".claude/worktrees/count-greetings/tmp/waiting", "--stories", "3");
  });
  after(() => sample.remove());

  it("builds a story in two phases, and parks one on the user's decision", () => {
    assert.match(first, /greet-by-name phase 1 HANDOFF/);
    assert.match(first, /greet-by-name phase 2 DONE/);
    assert.match(sample.git("log", "--format=%s", "main"), /^greet-by-name: merge run\/greet-by-name$/m);
    assert.match(sample.runner("backlog", "show", "say-goodbye"), /parked: 1 open decisions/);
  });

  it("goes on with the answered story, and with the phase that the machine's end cut off", () => {
    sample.runner("backlog", "decide", "say-goodbye", "1", "--pick", "b");
    const second = sample.runner(...SampleProject.queueArgs("--resume", "--stories", "2"));
    const subjects = sample.git("log", "--format=%s", "main");
    for (const story of ["say-goodbye", "count-greetings"]) assert.match(subjects, new RegExp(`^${story}: merge run/${story}$`, "m"), second);
    assert.deepEqual(readdirSync(join(sample.root, "docs/backlog/done")).sort(), ["count-greetings.md", "greet-by-name.md", "say-goodbye.md"]);
    assert.equal(sample.passes("sh", "check.sh"), "ok tests/goodbye.sh\nok tests/greet-times.sh\nok tests/greet.sh\n");
    assert.equal(sample.git("status", "--short"), "");
    assert.equal(sample.git("worktree", "list").trim().split("\n").length, 1);
  });

  it("has nothing of Node's own outside `.runner`", () => {
    for (const name of ["package.json", "node_modules"]) assert.ok(!existsSync(join(sample.root, name)), name);
  });
});
