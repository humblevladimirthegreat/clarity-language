// run-stats' reads of a story file, which throws naming a file that does not parse, and of a plan's phases in git.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replay } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/run-stats.ts";
import { storyEpic } from "./run-stats.ts";

describe("run-stats", () => {
  it("throws on a story file whose frontmatter does not parse, naming the file", () => {
    const root = mkdtempSync(join(tmpdir(), "run-stats-"));
    try {
      const file = join(root, "docs", "backlog", "stories", "demo.md");
      mkdirSync(join(root, "docs", "backlog", "stories"), { recursive: true });
      writeFileSync(file, "---\n{ epic: \n---\n# Demo\n");
      assert.throws(() => storyEpic(root, "demo"), (e: Error) => e.message.startsWith(`${file}: frontmatter is not JSON`));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("reads the phase names of the plan a story's planned commit holds, and none where no commit plans it", () => {
    assert.deepEqual([replay(SCENES, "planned").result, replay(SCENES, "unplanned").result], [["P1", "P2"], undefined]);
  });
});
