import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { SampleProject } from "./lib/sample-project.ts";

describe("the Python sample, run from start to merge", () => {
  let sample: SampleProject;
  let ran = "";
  before(() => {
    sample = SampleProject.open("python", ["count-words", "longest-word"]);
    ran = sample.runner(...SampleProject.queueArgs("--stories", "2"));
  });
  after(() => sample.remove());

  it("sends a phase whose gate fails back for one fix", () => {
    assert.match(ran, /count-words phase 1's handoff fails the gate \(`\.venv\/bin\/python -m unittest .*test_counts_words_at_any_space/);
    assert.match(sample.git("log", "--format=%s", "main"), /^count-words C2: name it in the notes\ncount-words C1: any space ends a word$/m);
  });

  it("settles a conflict with what the main branch got meanwhile, and checks the two together", () => {
    assert.match(ran, /longest-word rebase conflicted on textstats\/__init__\.py; the run-merger agent takes over/);
    assert.match(ran, /unittest .* running in \.claude\/worktrees\/longest-word, log \S+merge-verify\.log/);
    assert.equal(sample.passes(".venv/bin/python", "-c", "import textstats as t; print(t.letters('a b'), t.words('a b'), t.longest('a bc'))"), "2 2 bc\n");
    assert.equal(sample.tried(".venv/bin/python", "-m", "unittest", "discover", "-s", "tests", "-t", ".").status, 0);
  });

  it("leaves two done stories, and nothing of Node's own outside `.runner`", () => {
    for (const story of ["count-words", "longest-word"]) assert.ok(existsSync(join(sample.root, `docs/backlog/done/${story}.md`)), story);
    for (const name of ["package.json", "node_modules"]) assert.ok(!existsSync(join(sample.root, name)), name);
    assert.equal(sample.git("status", "--short"), "");
  });
});
