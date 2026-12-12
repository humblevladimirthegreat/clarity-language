// Tests for `run-story-cost.ts`: the session build's `spent` entry, its `full-runs.jsonl` lines, and one
// `recordSessionBuildCost` run against a seeded store and a fake project folder.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { forgetStore, stateOf, storeFor } from "./backlog-store-for.ts";
import { seedSessionBuild, seedRoot, seededClaim } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import { readRunLines } from "./full-runs-line.ts";
import { storyId } from "./plan-paths.ts";
import { sessionBuildLines, sessionBuildRunId, sessionBuildSpentEntry, recordSessionBuildCost } from "./run-story-cost.ts";
import { tempCheckout } from "./temp-checkout.ts";

const R1 = { used: 10, resets_at: "2026-12-14T00:00:00.000Z" };
const R2 = { used: 12, resets_at: "2026-12-14T00:00:00.000Z" };

describe("sessionBuildSpentEntry", () => {
  it("counts its phase above the session-build entries, and takes the claim's reading as before", () => {
    const spent = [{ usd: 5 }, { usd: 2, sessionBuild: true as const }, { usd: 1, sessionBuild: true as const }];
    assert.deepEqual(sessionBuildSpentEntry(spent, { reading: R1 }, R2, 10), { step: "phase 3", before: R1, after: R2, usd: 7, sessionBuild: true });
  });

  it("leaves out before, after and usd when null", () => {
    assert.deepEqual(sessionBuildSpentEntry([], { reading: null }, null, null), { step: "phase 1", sessionBuild: true });
  });

  it("floors usd at 0", () => {
    assert.equal(sessionBuildSpentEntry([{ usd: 4, sessionBuild: true }], { reading: null }, null, 3).usd, 0);
  });
});

describe("sessionBuildLines", () => {
  it("writes each session's cost since its last session-build line, so its lines sum to its cost", () => {
    const claim = { sessions: ["s1", "s2"], claimed: "2026-12-10T00:00:00.000Z" };
    const first = sessionBuildLines([], "x", claim, "phase 1", new Map([["s1", { usd: 3, start: "2026-12-10T01:00:00.000Z" }], ["s2", { usd: 1, start: null }]]), new Date("2026-12-10T02:00:00.000Z"));
    assert.deepEqual(first.map((l) => [l.session, l.cost_usd, l.start, l.run_id, l.role]), [
      ["s1", 3, "2026-12-10T01:00:00.000Z", "x@2026-12-10T00:00:00.000Z", "session-build"],
      ["s2", 1, "2026-12-10T00:00:00.000Z", "x@2026-12-10T00:00:00.000Z", "session-build"],
    ]);
    const second = sessionBuildLines(first, "x", claim, "phase 2", new Map([["s1", { usd: 5, start: null }], ["s2", { usd: 1, start: null }]]), new Date("2026-12-10T03:00:00.000Z"));
    assert.deepEqual(second.map((l) => [l.cost_usd, l.start]), [[2, "2026-12-10T02:00:00.000Z"], [0, "2026-12-10T02:00:00.000Z"]]);
    assert.equal([...first, ...second].filter((l) => l.session === "s1").reduce((s, l) => s + (l.cost_usd ?? 0), 0), 5);
  });

  it("leaves out an unpriced session's cost", () => {
    const [line] = sessionBuildLines([], "x", { sessions: ["s1"], claimed: "c" }, "phase 1", new Map([["s1", { usd: null, start: null }]]), new Date(0));
    assert.equal(line!.cost_usd, undefined);
  });
});

describe("recordSessionBuildCost", () => {
  let root: MainCheckout;
  let projects: string;

  beforeEach(() => {
    root = tempCheckout("run-story-cost-");
    projects = mkdtempSync(join(tmpdir(), "run-story-cost-projects-"));
    seedRoot(root, []);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  });

  /** A transcript of one opus call of `tokens` input tokens, under the main root's project folder. */
  const transcript = (session: string, tokens: number): void => {
    const dir = join(projects, root.replace(/[^A-Za-z0-9]/g, "-"));
    mkdirSync(dir, { recursive: true });
    const call = { type: "assistant", timestamp: "2026-12-10T01:00:00.000Z", message: { id: `m-${session}-${tokens}`, model: "claude-opus-4", usage: { input_tokens: tokens } } };
    writeFileSync(join(dir, `${session}.jsonl`), `${JSON.stringify(call)}\n`);
  };

  it("sends session-spent, appends the sessions' lines and returns the entry", () => {
    const id = storyId("x");
    seedSessionBuild(root, id, { sessions: ["s1", "s2"], reading: R1 });
    transcript("s1", 1_000_000);
    const linesFile = join(root, "tmp", "state", "full-runs.jsonl");
    const deps = { mainRoot: root, projects, reading: () => R2, now: () => new Date("2026-12-10T02:00:00.000Z"), linesFile };
    const entry = recordSessionBuildCost(root, id, deps);
    assert.deepEqual(entry, { step: "phase 1", before: R1, after: R2, usd: 4, sessionBuild: true });
    assert.deepEqual(stateOf(root, id).spent?.map((e) => [e.id, e.step, e.usd, e.sessionBuild]), [["session-1", "phase 1", 4, true]]);
    assert.deepEqual(storeFor(root).story(id)?.sessionBuild?.reading, R2);
    assert.deepEqual(readRunLines(linesFile).map((l) => [l.session, l.cost_usd, l.run_id]), [
      ["s1", 4, sessionBuildRunId(id, seededClaim(id))],
      ["s2", 0, sessionBuildRunId(id, seededClaim(id))],
    ]);

    transcript("s1", 1_500_000);
    const again = recordSessionBuildCost(root, id, { ...deps, reading: () => null });
    assert.deepEqual(again, { step: "phase 2", before: R2, usd: 2, sessionBuild: true });
    assert.equal(readRunLines(linesFile).reduce((s, l) => s + (l.cost_usd ?? 0), 0), 6);
  });

  it("throws for a story with no `sessionBuild` part", () => {
    seedSessionBuild(root, "y", null);
    assert.throws(() => recordSessionBuildCost(root, storyId("y"), { mainRoot: root, projects, reading: () => null }), /not claimed by a session build/);
  });
});
