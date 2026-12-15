// The runner's `fableOverride` setting: the phase owner, the optimize applier and the default merger and retro launches
// run on `fable` while it is on, and each phase's records carry the owner's model. A story's own `model` wins over the
// `owner` setting and the override, and an `owner` the settings set wins over the override.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueueRun } from "../run-queue.ts";
import { replayAsync } from "./git-replay.ts";
import { DEFAULTS, SCENES } from "./git-scenes/run-queue-fable.ts";
import { world, limitsOf, putStory, storyOf, type World } from "./run-queue-world.ts";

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

/** The scene's world once story alpha is done: its rebase before phase 2 conflicted, so the run merger ran. */
async function merged(name: "on" | "off"): Promise<World> {
  const { result: r } = await replayAsync(SCENES, name);
  assert.equal(r.code, 0);
  assert.equal(r.w.story("alpha").status, "done");
  return r.w;
}

describe("the fable override", () => {
  it("on: the owner, the optimize applier and the default merger and retro run on fable", async () => {
    const w = await merged("on");
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "fable", fableOverride: true },
      { phase: "alpha:2", model: "fable", fableOverride: true },
    ]);
    assert.deepEqual(launches(w), ["run-merger fable/high", "retro fable/medium"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model fable --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`fableOverride` setting was on/);
  });

  it("off: everything runs on opus and no override is passed", async () => {
    const w = await merged("off");
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", fableOverride: false },
      { phase: "alpha:2", model: "opus", fableOverride: false },
    ]);
    assert.deepEqual(launches(w), ["run-merger opus/high", "retro opus/medium"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model opus --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`fableOverride` setting was off\./);
  });

  it("turned on between two phases, switches the second phase's owner, and its spent and costs entries carry the owner's model", async () => {
    const w = world(["alpha"], { settings: DEFAULTS });
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { ...DEFAULTS, fableOverride: true });
    };
    await runAlpha(w);
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", fableOverride: false },
      { phase: "alpha:2", model: "fable", fableOverride: true },
    ]);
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

  it("a story's own model wins over the owner setting and the override; with none, an explicit owner wins over the override and a left-out one goes through it", async () => {
    const own = world(["alpha"], { settings: { owner: { model: "sonnet" }, checker: null, fableOverride: true } });
    putStory(own.root, storyOf("alpha", { model: "opus" }));
    await runAlpha(own);
    assert.deepEqual(owners(own).map((o) => o.model), ["opus", "opus"], "the story's model, over owner sonnet and the override");
    assert.deepEqual((own.story("alpha").spent ?? []).filter((e) => e.step.startsWith("phase ")).map((e) => e.model), ["opus", "opus"]);
    const explicit = world(["alpha"], { settings: { owner: { model: "opus" }, checker: null, fableOverride: true } });
    await runAlpha(explicit);
    assert.deepEqual(owners(explicit).map((o) => o.model), ["opus", "opus"], "an explicit owner, opus included, over the override");
    const left = world(["alpha"], { settings: { ...DEFAULTS, fableOverride: true } });
    await runAlpha(left);
    assert.deepEqual(owners(left).map((o) => o.model), ["fable", "fable"], "a left-out owner through the override");
  });
});
