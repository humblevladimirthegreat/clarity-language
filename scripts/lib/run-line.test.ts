import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { KindLines, LineKind } from "./git-line-stats.ts";
import { gitFail, mockGit } from "./git-mock.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-line.ts";
import { DONE_STORIES_DIR, STORIES_DIR } from "./plan-paths.ts";
import { endFields, startFields } from "./run-line.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("run line fields", () => {
  const story = (root: string, dir: string, id: string, front: Record<string, unknown>) => {
    mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, dir, `${id}.md`), `---\n${JSON.stringify(front, null, 2)}\n---\n\nBody.\n`);
  };

  it("names the story and its epic, from the open or the done folder", () => {
    const root = tempCheckout("run-line-");
    story(root, STORIES_DIR, "open-one", { status: "running", epic: "big-epic", priority: 0 });
    story(root, DONE_STORIES_DIR, "done-one", { status: "done", epic: null, priority: 0 });
    assert.deepEqual(startFields(root, "open-one", "phase"), { schema: 2, role: "phase", story: "open-one", epic: "big-epic" });
    assert.deepEqual(startFields(root, "done-one", "planner"), { schema: 2, role: "planner", story: "done-one", epic: null });
    assert.deepEqual(startFields(root, "no-such", "retro"), { schema: 2, role: "retro", story: "no-such" });
    assert.deepEqual(startFields(root, "opt-open-one", "optimization-applier"), { schema: 2, role: "optimization-applier", story: "open-one", epic: "big-epic" });
  });

  it("counts the session's wall time, commits and lines; no agents when no project folder holds it", () => {
    const { work } = replay(SCENES, "session").result;
    assert.equal(work.fields["wall_ms"], 90_000);
    assert.equal(work.fields["commits"], 1);
    assert.equal((work.fields["lines"] as Record<LineKind, KindLines>).code.added, 2);
    assert.equal("agents" in work.fields, false);
    assert.equal("heavy_wait_ms" in work.fields, false);
    assert.equal(work.calls[0], "rev-list --count HEAD~1..HEAD");
    assert.equal(work.calls.length, 3);
  });

  it("asks git nothing without a start head, and leaves out what git cannot answer", () => {
    const { noStart, unknown } = replay(SCENES, "session").result;
    assert.deepEqual(noStart, { fields: { wall_ms: 90_000 }, calls: [] });
    assert.deepEqual(unknown.fields, { wall_ms: 90_000 });
    // `rev-list --count` prints a number whenever it succeeds: a count that is no number is no scene's.
    const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
    const fields = endFields({ cwd: "/repo", session: "s", start: new Date(0), end: new Date(1000), headStart: "HEAD~1", headEnd: "HEAD", mainRoot: projects, projects, git: mockGit({ "rev-list": "many", "-c": gitFail("x") }) });
    assert.deepEqual(fields, { wall_ms: 1000 });
  });
});
