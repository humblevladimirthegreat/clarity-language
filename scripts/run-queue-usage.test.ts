/** The runner's usage tracking on the world: the report after each story, and tracking across a reload and a fresh launch. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, readFileSync } from "node:fs";

import type { Reading } from "./lib/run-queue-procs.ts";
import { parkOf } from "./lib/run-queue-life.ts";
import { loadTracking, usageLogPath } from "./lib/run-usage.ts";
import { launchTracking, QueueRun } from "./run-queue.ts";
import { limitsOf, world, type World } from "./lib/run-queue-world.ts";

const TWO = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n2. **Which page.**\n   - (a) this one\n   - (b) that one\n\n   **Class:** review later.\n   **Recommendation (medium):** none.\n";

/** The usage log's lines in the world's root; none when there is no log. */
function logLines(w: World): Record<string, unknown>[] {
  const file = usageLogPath(w.root);
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as Record<string, unknown>);
}

/**
 * A world whose phase sessions record $0.75 each and retro sessions $0.25, whose readings come from the shared queue at
 * 10, and whose tracking start and story-end readings take the values given, by label.
 */
function costedWorld(ids: string[], readings: Record<string, number[]>): { w: World; lines: string[] } {
  const w = world(ids);
  const lines: string[] = [];
  w.deps.log = (line) => lines.push(line);
  w.usage = [10];
  const record = (id: string, session: string, usd: number) => w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [session, usd]]));
  const { agent, phase } = w.deps;
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    record(launch.id, launch.role, 0.25);
    return run;
  };
  w.deps.phase = async (cwd, id, name, launch) => {
    const run = await phase(cwd, id, name, launch);
    record(id, `phase ${name}`, 0.75);
    return run;
  };
  w.usageAt = (label): Reading | null => {
    const queue = readings[label];
    return queue?.length ? { used: queue.shift()!, resetsAt: 1 } : null;
  };
  return { w, lines };
}

const RESETS = new Date(1000).toISOString();

describe("run-queue usage tracking", () => {
  it("reports after a merged story: the run's points, both readings and Unaccounted Points, and logs the story line", async () => {
    const { w, lines } = costedWorld(["alpha"], { "run tracking start": [8], "after alpha.md story": [14] });
    launchTracking(w.deps, { env: {}, resume: false });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const tracking = loadTracking(w.root)!;
    assert.equal(tracking.usd, 1.75);
    const log = logLines(w);
    assert.equal(log.length, 1);
    const { at, run_id, ...rest } = log[0]!;
    assert.equal(at, "2026-12-05T00:00:00.000Z");
    assert.match(String(run_id), /^alpha@/);
    assert.deepEqual(rest, { kind: "story", story: "alpha", usd: 1.75, start: { used: 8, resets_at: RESETS, at: tracking.started }, now: { used: 14, resets_at: RESETS }, busy: 1 });
    const report = lines.find((l) => l.startsWith("run-queue: usage after alpha:"));
    assert.ok(report, lines.join("\n"));
    assert.match(report, /0\.14 pts calculated/);
    assert.match(report, /reading 8 \(resets \S+\) then, 14 \(resets \S+\) now; Unaccounted Points 5\.86$/);
  });

  it("reports after a parked story too", async () => {
    const { w } = costedWorld(["alpha", "beta"], { "run tracking start": [8], "after alpha.md story": [12], "after beta.md story": [16] });
    w.outcomes = ["PARKED"];
    w.reportBody = TWO;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    launchTracking(w.deps, { env: {}, resume: false });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.ok(parkOf(w.run("alpha").life), "alpha parked");
    const log = logLines(w);
    assert.deepEqual(
      log.map((l) => [l["story"], (l["now"] as { used: number }).used, l["usd"], l["busy"]]),
      [
        ["alpha", 12, 0.75, 1],
        ["beta", 16, 2.5, 1],
      ],
    );
  });

  it("a reloaded run continues the tracking; a fresh launch starts it again", async () => {
    const { w } = costedWorld(["alpha", "beta", "gamma"], { "run tracking start": [8, 30], "after alpha.md story": [12], "after beta.md story": [16], "after gamma.md story": [33] });
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    launchTracking(w.deps, { env: {}, resume: false });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const first = loadTracking(w.root)!;
    assert.equal(first.usd, 1.75);
    // The reloaded child takes no reading and keeps the total.
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    launchTracking(w.deps, { env: { RUN_QUEUE_RELOADED: "1" }, resume: false });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(loadTracking(w.root), { ...first, usd: 3.5 });
    // A fresh launch starts from its own reading with nothing spent.
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    launchTracking(w.deps, { env: {}, resume: false });
    assert.deepEqual(loadTracking(w.root), { started: first.started, start: { used: 30, resets_at: RESETS }, usd: 0 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(loadTracking(w.root)!.usd, 1.75);
    assert.deepEqual(
      logLines(w).map((l) => [l["story"], l["usd"], (l["start"] as { used: number }).used]),
      [
        ["alpha", 1.75, 8],
        ["beta", 3.5, 8],
        ["gamma", 1.75, 30],
      ],
    );
  });
});
