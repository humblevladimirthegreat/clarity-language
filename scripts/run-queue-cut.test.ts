import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { runCheckout } from "./lib/checkouts.ts";
import { phaseArgs } from "./lib/run-queue-procs.ts";
import type { PhaseLaunch } from "./lib/run-queue-phases.ts";
import { limitsOf, storyOf, world, writeStoryFileOf } from "./lib/run-queue-world.ts";
import { readCut, writeCut } from "./lib/story-cut.ts";
import { QueueRun } from "./run-queue.ts";

const MARK = { reason: "scope grew", rest: "story", by: "user", at: "2026-12-18T10:00:00.000Z" } as const;

describe("run-queue: a cut story (queues.md#cutting-a-story)", () => {
  it("runs the phase after the cut as its final phase with the cut's reason, takes its split, and takes the mark off", async () => {
    const w = world(["alpha"], { phases: 4 });
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    w.outcomesBy = { alpha: ["HANDOFF", "DONE"] };
    w.onPhase = (cwd, _id, phase) => {
      // The user cuts the story while phase 1 runs: phase 1 runs on to its end, and phase 2 is the cut's.
      if (phase === "1") writeCut(w.root, "alpha", MARK);
      if (phase !== "2") return undefined;
      writeStoryFileOf(runCheckout(cwd), storyOf("alpha-rest", { epic: "alpha-epic.md", from: "alpha", priority: null }));
      return "- Split: `alpha-rest`\n";
    };
    const code = await new QueueRun(w.deps, { resume: false }).run();
    assert.equal(code, 0, w.lines.join("\n"));
    assert.deepEqual(w.owners.map((o) => `${o.phase} ${o.final} ${o.cut ?? "-"}`), ["alpha:1 false -", "alpha:2 true scope grew"]);
    assert.equal(w.story("alpha").status, "done");
    const rest = w.story("alpha-rest");
    assert.deepEqual([rest.capSplit, rest.from], [true, "alpha"]);
    assert.equal(readCut(w.root, "alpha"), null);
    assert.ok(w.lines.includes("run-queue: alpha is cut (scope grew): phase 2 is its final phase, and a new story takes the rest"), w.lines.join("\n"));
  });

  it("stops a story whose cut phase handed off, before the phase after it, and keeps the mark", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    writeCut(w.root, "alpha", MARK);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.match(w.story("alpha").stop?.reason ?? "", /^story alpha was cut \(scope grew\) at phase 1, which handed off without reaching a landable cut, so nothing merged: its handoff's \*\*Landable cut:\*\* line says: .*`npm run backlog -- cut alpha --clear`/);
    assert.equal(readCut(w.root, "alpha")?.phase, "1");
  });

  it("passes the reason to conduct after --final", () => {
    const launch: PhaseLaunch = { rest: false, final: true, cut: "scope grew", model: "opus", effort: "high", fableOverride: false, contextThreshold: 200000 };
    assert.deepEqual(phaseArgs("alpha", "2", launch).slice(-3), ["--final", "--cut", "scope grew"]);
    assert.deepEqual(phaseArgs("alpha", "2", { ...launch, cutRest: "idea" }).slice(-5), ["--final", "--cut", "scope grew", "--cut-rest", "idea"]);
  });
});
