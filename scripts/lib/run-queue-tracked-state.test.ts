import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadBacklog, readStoryState } from "./backlog.ts";
import { backlogProblems } from "./run-queue-life.ts";
import { loadRun } from "./run-queue-load.ts";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

/** Every tracked `<id>.state.json`, done stories' included: the history the schemas must keep reading. */
const tracked = (): string[] => execFileSync("git", ["ls-files", "-z", "*.state.json"], { cwd: ROOT, encoding: "utf8" }).split("\0").filter(Boolean);

describe("the tracked state files", () => {
  it("every one reads through the state file's schema", () => {
    const files = tracked();
    assert.ok(files.length >= 40, `only ${files.length} tracked state files`);
    for (const file of files) assert.doesNotThrow(() => readStoryState(ROOT, basename(file, ".state.json")));
  });

  it("every one parses with its story file as a run", () => {
    for (const file of tracked()) {
      const r = loadRun(ROOT, basename(file, ".state.json"));
      assert.ok(r.ok, r.ok ? "" : `${r.problem.file}: ${r.problem.issues.join("; ")}`);
    }
  });

  it("the open stories have no problem across them", () => {
    const runs = loadBacklog(ROOT).stories.map((s) => {
      const r = loadRun(ROOT, s.id);
      assert.ok(r.ok, r.ok ? "" : `${r.problem.file}: ${r.problem.issues.join("; ")}`);
      return r.run;
    });
    assert.deepEqual(backlogProblems(runs), []);
  });
});
