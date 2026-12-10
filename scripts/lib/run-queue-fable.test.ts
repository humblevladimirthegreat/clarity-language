// The runner's `fableOverride` setting: the phase owner, the optimize applier and the default merger and retro launches
// run on `fable` while it is on, and each phase's records carry the owner's model.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueueRun } from "../run-queue.ts";
import { world, limitsOf, type World } from "./run-queue-world.ts";

const DEFAULTS = { owner: null, checker: null };

/** A world whose plain rebase before phase 2 conflicts, so the run merger runs, and which answers it `rebased`. */
function withMerger(w: World): void {
  w.gitHook = (_cwd, args) =>
    w.phases.length === 1 && args[0] === "merge-base" && args[1] === "--is-ancestor"
      ? { ok: false, out: "", reason: "other" }
      : w.phases.length === 1 && args[0] === "rebase" && args[1] === "main"
        ? { ok: false, out: "CONFLICT (content): Merge conflict in X", reason: "conflict" }
        : null;
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "run-merger") return agent(launch);
    w.agents.push(launch);
    return { session: "m", exit: 0, result: { outcome: "rebased", note: "both sides changed X" }, log: "log" };
  };
}

/** Each phase owner's launch: its `id:phase`, model and override. */
function owners(w: World): { phase: string; model: string; fableOverride: boolean }[] {
  return w.owners.map(({ phase, model, fableOverride }) => ({ phase, model, fableOverride }));
}

/** Each agent launch's role, model and effort, `role model/effort`. */
function launches(w: World): string[] {
  return w.agents.map((a) => `${a.role} ${a.model}/${a.effort}`);
}

/** The optimize call the run made, as the world logs it. */
function optimizeCall(w: World): string {
  const calls = w.detached.filter((d) => d.includes(" optimize "));
  assert.equal(calls.length, 1, w.detached.join(" | "));
  return calls[0]!;
}

async function runAlpha(w: World): Promise<void> {
  w.usage = [10];
  assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
  assert.equal(w.story("alpha").status, "done");
}

describe("the fable override", () => {
  it("on: the owner, the optimize applier and the default merger and retro run on fable", async () => {
    const w = world(["alpha"], { settings: { ...DEFAULTS, fableOverride: true } });
    withMerger(w);
    await runAlpha(w);
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "fable", fableOverride: true },
      { phase: "alpha:2", model: "fable", fableOverride: true },
    ]);
    assert.deepEqual(launches(w), ["run-merger fable/high", "retro fable/high"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model fable --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`fableOverride` setting was on/);
  });

  it("off: everything runs on opus and no override is passed", async () => {
    const w = world(["alpha"], { settings: { ...DEFAULTS, fableOverride: false } });
    withMerger(w);
    await runAlpha(w);
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", fableOverride: false },
      { phase: "alpha:2", model: "opus", fableOverride: false },
    ]);
    assert.deepEqual(launches(w), ["run-merger opus/high", "retro opus/high"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model opus --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`fableOverride` setting was off\./);
  });

  it("turned on between two phases, switches the second phase's owner", async () => {
    const w = world(["alpha"], { settings: DEFAULTS });
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { ...DEFAULTS, fableOverride: true });
    };
    await runAlpha(w);
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", fableOverride: false },
      { phase: "alpha:2", model: "fable", fableOverride: true },
    ]);
  });

  it("each phase's spent and costs entries carry the owner's model", async () => {
    const w = world(["alpha"], { settings: DEFAULTS });
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { ...DEFAULTS, fableOverride: true });
    };
    await runAlpha(w);
    const alpha = w.story("alpha");
    const phases = (alpha.spent ?? []).filter((s) => s.step.startsWith("phase "));
    assert.deepEqual(
      phases.map((s) => [s.step, s.model]),
      [
        ["phase 1", "opus"],
        ["phase 2", "fable"],
      ],
    );
    assert.deepEqual(
      (alpha.costs ?? []).map((c) => [c.phase, c.model]),
      [
        ["1", "opus"],
        ["2", "fable"],
      ],
    );
  });
});
