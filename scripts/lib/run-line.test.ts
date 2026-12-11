import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { gitHead, type KindLines, type LineKind } from "./git-line-stats.ts";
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
    const dir = mkdtempSync(join(tmpdir(), "run-line-git-"));
    const git = (...args: string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" });
    git("init", "-q");
    writeFileSync(join(dir, "README.md"), "start\n");
    git("add", ".");
    git("commit", "-qm", "start");
    const headStart = gitHead(dir);
    mkdirSync(join(dir, "src"));
    writeFileSync(join(dir, "src", "a.ts"), "export const a = 1;\nexport const b = 2;\n");
    git("add", ".");
    git("commit", "-qm", "work");
    const headEnd = gitHead(dir);
    const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
    const start = new Date("2026-01-01T00:00:00Z");
    const end = new Date("2026-01-01T00:01:30Z");
    const fields = endFields({ cwd: dir, session: "00000000-0000-4000-8000-000000000000", start, end, headStart, headEnd, mainRoot: dir, projects });
    assert.equal(fields["wall_ms"], 90_000);
    assert.equal(fields["commits"], 1);
    assert.equal((fields["lines"] as Record<LineKind, KindLines>).code.added, 2);
    assert.equal("agents" in fields, false);
    assert.equal("heavy_wait_ms" in fields, false);
    assert.deepEqual(endFields({ cwd: dir, session: "s", start, end, headStart: null, headEnd, mainRoot: dir, projects }), { wall_ms: 90_000 });
  });
});
