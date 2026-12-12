import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { gitHead, type KindLines, type LineKind } from "./git-line-stats.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git } from "./git-run.ts";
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

  const sessionEnd = (git: ReturnType<typeof mockGit>, headStart: string | null, extra: Record<string, unknown> = {}) => {
    const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
    const start = new Date("2026-01-01T00:00:00Z");
    const end = new Date("2026-01-01T00:01:30Z");
    return endFields({ cwd: "/repo", session: "00000000-0000-4000-8000-000000000000", start, end, headStart, headEnd: "e".repeat(40), mainRoot: projects, projects, git, ...extra });
  };
  const diffText = "diff --git a/src/a.ts b/src/a.ts\n--- a/src/a.ts\n+++ b/src/a.ts\n@@ -0,0 +1,2 @@\n+a\n+b\n";

  it("counts the session's wall time, commits and lines; no agents when no project folder holds it", () => {
    const run = mockGit({ "rev-list": "1", "-c": diffText });
    const fields = sessionEnd(run, "s".repeat(40));
    assert.equal(fields["wall_ms"], 90_000);
    assert.equal(fields["commits"], 1);
    assert.equal((fields["lines"] as Record<LineKind, KindLines>).code.added, 2);
    assert.equal("agents" in fields, false);
    assert.equal("heavy_wait_ms" in fields, false);
    assert.equal(gitCalls(run)[0], `rev-list --count ${"s".repeat(40)}..${"e".repeat(40)}`);
    assert.equal(gitCalls(run).length, 3);
  });

  it("asks git nothing without a start head, and leaves out what git cannot answer", () => {
    const none = mockGit();
    assert.deepEqual(sessionEnd(none, null), { wall_ms: 90_000 });
    assert.deepEqual(gitCalls(none), []);
    const failing = mockGit({ "rev-list": gitFail("bad revision"), "-c": gitFail("bad revision") });
    assert.deepEqual(sessionEnd(failing, "s".repeat(40)), { wall_ms: 90_000 });
    assert.deepEqual(sessionEnd(mockGit({ "rev-list": "many", "-c": gitFail("x") }), "s".repeat(40)), { wall_ms: 90_000 });
  });

  it("reads a real repo's commits and lines", () => {
    const dir = mkdtempSync(join(tmpdir(), "run-line-git-"));
    const run = (...args: string[]) => {
      const r = git(dir, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args);
      assert.ok(r.ok, r.out);
    };
    run("init", "-q");
    writeFileSync(join(dir, "README.md"), "start\n");
    run("add", ".");
    run("commit", "-qm", "start");
    const headStart = gitHead(dir);
    mkdirSync(join(dir, "src"));
    writeFileSync(join(dir, "src", "a.ts"), "export const a = 1;\nexport const b = 2;\n");
    run("add", ".");
    run("commit", "-qm", "work");
    const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
    const fields = endFields({ cwd: dir, session: "s", start: new Date(0), end: new Date(1000), headStart, headEnd: gitHead(dir), mainRoot: dir, projects });
    assert.equal(fields["commits"], 1);
    assert.equal((fields["lines"] as Record<LineKind, KindLines>).code.added, 2);
  });
});
