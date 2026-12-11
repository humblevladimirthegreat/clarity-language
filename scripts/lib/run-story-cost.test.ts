// Tests for `run-story-cost.ts`: the interactive build's `spent` entry, its `full-runs.jsonl` lines, and one
// `recordHereCost` run against a seeded store and a fake project folder.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { forgetStore, stateOf, storeFor } from "./backlog-store-for.ts";
import { seedHere, seedRoot, seededClaim } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import { readRunLines } from "./full-runs-line.ts";
import { storyId } from "./plan-paths.ts";
import { hereLines, hereRunId, hereSpentEntry, recordHereCost } from "./run-story-cost.ts";
import { tempCheckout } from "./temp-checkout.ts";

const R1 = { used: 10, resets_at: "2026-12-14T00:00:00.000Z" };
const R2 = { used: 12, resets_at: "2026-12-14T00:00:00.000Z" };

describe("hereSpentEntry", () => {
  it("counts its phase above the interactive entries, and takes the claim's reading as before", () => {
    const spent = [{ usd: 5 }, { usd: 2, interactive: true as const }, { usd: 1, interactive: true as const }];
    assert.deepEqual(hereSpentEntry(spent, { reading: R1 }, R2, 10), { step: "phase 3", before: R1, after: R2, usd: 7, interactive: true });
  });

  it("leaves out before, after and usd when null", () => {
    assert.deepEqual(hereSpentEntry([], { reading: null }, null, null), { step: "phase 1", interactive: true });
  });

  it("floors usd at 0", () => {
    assert.equal(hereSpentEntry([{ usd: 4, interactive: true }], { reading: null }, null, 3).usd, 0);
  });
});

describe("hereLines", () => {
  it("writes each session's cost since its last interactive line, so its lines sum to its cost", () => {
    const claim = { sessions: ["s1", "s2"], claimed: "2026-12-10T00:00:00.000Z" };
    const first = hereLines([], "x", claim, "phase 1", new Map([["s1", { usd: 3, start: "2026-12-10T01:00:00.000Z" }], ["s2", { usd: 1, start: null }]]), new Date("2026-12-10T02:00:00.000Z"));
    assert.deepEqual(first.map((l) => [l.session, l.cost_usd, l.start, l.run_id, l.role]), [
      ["s1", 3, "2026-12-10T01:00:00.000Z", "x@2026-12-10T00:00:00.000Z", "interactive"],
      ["s2", 1, "2026-12-10T00:00:00.000Z", "x@2026-12-10T00:00:00.000Z", "interactive"],
    ]);
    const second = hereLines(first, "x", claim, "phase 2", new Map([["s1", { usd: 5, start: null }], ["s2", { usd: 1, start: null }]]), new Date("2026-12-10T03:00:00.000Z"));
    assert.deepEqual(second.map((l) => [l.cost_usd, l.start]), [[2, "2026-12-10T02:00:00.000Z"], [0, "2026-12-10T02:00:00.000Z"]]);
    assert.equal([...first, ...second].filter((l) => l.session === "s1").reduce((s, l) => s + (l.cost_usd ?? 0), 0), 5);
  });

  it("leaves out an unpriced session's cost", () => {
    const [line] = hereLines([], "x", { sessions: ["s1"], claimed: "c" }, "phase 1", new Map([["s1", { usd: null, start: null }]]), new Date(0));
    assert.equal(line!.cost_usd, undefined);
  });
});

describe("recordHereCost", () => {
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

  it("sends here-spent, appends the sessions' lines and returns the entry", () => {
    const id = storyId("x");
    seedHere(root, id, { sessions: ["s1", "s2"], reading: R1 });
    transcript("s1", 1_000_000);
    const linesFile = join(root, "tmp", "state", "full-runs.jsonl");
    const deps = { mainRoot: root, projects, reading: () => R2, now: () => new Date("2026-12-10T02:00:00.000Z"), linesFile };
    const entry = recordHereCost(root, id, deps);
    assert.deepEqual(entry, { step: "phase 1", before: R1, after: R2, usd: 4, interactive: true });
    assert.deepEqual(stateOf(root, id).spent?.map((e) => [e.id, e.step, e.usd, e.interactive]), [["here-1", "phase 1", 4, true]]);
    assert.deepEqual(storeFor(root).story(id)?.interactive?.reading, R2);
    assert.deepEqual(readRunLines(linesFile).map((l) => [l.session, l.cost_usd, l.run_id]), [
      ["s1", 4, hereRunId(id, seededClaim(id))],
      ["s2", 0, hereRunId(id, seededClaim(id))],
    ]);

    transcript("s1", 1_500_000);
    const again = recordHereCost(root, id, { ...deps, reading: () => null });
    assert.deepEqual(again, { step: "phase 2", before: R2, usd: 2, interactive: true });
    assert.equal(readRunLines(linesFile).reduce((s, l) => s + (l.cost_usd ?? 0), 0), 6);
  });

  it("throws for a story with no interactive part", () => {
    seedHere(root, "y", null);
    assert.throws(() => recordHereCost(root, storyId("y"), { mainRoot: root, projects, reading: () => null }), /not claimed by an interactive session/);
  });
});
