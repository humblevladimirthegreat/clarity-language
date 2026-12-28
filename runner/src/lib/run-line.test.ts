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
// @ts-expect-error: a plain .mjs hook with no type declarations
import { markerDir, markerPath } from "../hooks/context-threshold.mjs";

/** An assistant line of API call `id` whose context is 10 input, `read` cache-read and 100 cache-write tokens. */
const call = (id: string, read: number) => JSON.stringify({ type: "assistant", timestamp: "2026-01-01T00:00:10.000Z", message: { id, model: "claude-opus-5-5", usage: { input_tokens: 10, cache_read_input_tokens: read, cache_creation_input_tokens: 100, output_tokens: 5 }, content: [] } });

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
    assert.equal((work.fields["lines"] as Record<LineKind, KindLines>)["code"]!.added, 2);
    assert.equal("agents" in work.fields, false);
    assert.equal("heavy_wait_ms" in work.fields, false);
    assert.deepEqual(["test_wait_ms", "peak_context", "context_warned"].filter((k) => k in work.fields), [], "no run log, transcript or marker");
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

  it("keeps the test-slot wait, the session's peak context and each agent type's, and the context hook's warning", () => {
    const mainRoot = mkdtempSync(join(tmpdir(), "run-line-main-"));
    const projects = mkdtempSync(join(tmpdir(), "run-line-projects-"));
    const cwd = join(mainRoot, ".claude", "worktrees", "story");
    const at = (s: number) => new Date(Date.parse("2026-01-01T00:00:00Z") + s * 1000).toISOString();
    const run = (checkout: string, s: number, waitedMs: number, kind?: "test") => JSON.stringify({ ...(kind ? { kind } : {}), checkout, command: "x", asked: at(s), waitedMs, ranMs: 1, exit: 0, slotsHeld: 1, slots: 2 });
    mkdirSync(join(mainRoot, "tmp", "state"), { recursive: true });
    const log = [run(cwd, 10, 1000), run(cwd, 20, 2000, "test"), run(join(mainRoot, "tmp", "worktrees", "story.C1"), 30, 4000, "test"), run(cwd, 200, 8000, "test")];
    writeFileSync(join(mainRoot, "tmp", "state", "heavy-runs.jsonl"), `${log.join("\n")}\n`);
    // The session's transcript, its peak 50_110, and two workers, whose peaks are 80_110 and 2_110.
    const dir = join(projects, mainRoot.replace(/[^A-Za-z0-9]/g, "-"));
    const subs = join(dir, "sess", "subagents");
    mkdirSync(subs, { recursive: true });
    writeFileSync(join(dir, "sess.jsonl"), `${[call("m1", 1_000), call("m2", 50_000), call("m3", 20_000)].join("\n")}\n`);
    for (const [id, read] of [["w1", 80_000], ["w2", 2_000]] as const) {
      writeFileSync(join(subs, `agent-${id}.meta.json`), JSON.stringify({ agentType: "worker", description: id }));
      writeFileSync(join(subs, `agent-${id}.jsonl`), `${call(`${id}-a`, read)}\n`);
    }
    const ends = (session: string, more: object = {}) => endFields({ cwd, session, start: new Date(at(0)), end: new Date(at(90)), headStart: null, headEnd: null, mainRoot, projects, ...more });

    const before = ends("sess");
    assert.deepEqual([before["heavy_wait_ms"], before["test_wait_ms"], before["peak_context"], "context_warned" in before], [1000, 6000, 50_110, false]);
    assert.deepEqual((before["agents"] as { type: string; peak_context?: number }[]).map((a) => [a.type, a.peak_context]), [["worker", 80_110]]);
    // The hook warned the `-p` owner: its marker in its own checkout; a subagent owner's is in the driver's (`hookRoot`).
    mkdirSync(markerDir(cwd), { recursive: true });
    writeFileSync(markerPath(markerDir(cwd), "sess"), "warned\n");
    assert.equal(ends("sess")["context_warned"], true);
    const driver = join(mainRoot, "driver");
    mkdirSync(markerDir(driver), { recursive: true });
    writeFileSync(markerPath(markerDir(driver), "agent-1"), "warned\n");
    const agent = ends("agent-1", { hookRoot: driver, ownLines: [call("a1", 9_000), call("a2", 3_000)] });
    assert.deepEqual([agent["peak_context"], agent["context_warned"], "agents" in agent], [9_110, true, false]);
    // A session whose transcript no project folder holds: no peak, no agents, and no warning without a marker.
    const gone = ends("gone");
    assert.deepEqual(["peak_context", "agents", "context_warned"].filter((k) => k in gone), []);
    assert.equal(gone["test_wait_ms"], 6000);
  });
});
