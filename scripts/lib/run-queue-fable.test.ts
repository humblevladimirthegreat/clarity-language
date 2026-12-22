// The runner's `modelOverrides` setting: under `opus=fable` the phase owner, the optimize applier and the merger and
// retro launches, all on the tier `deep`, run on `fable`, and each phase's records carry the alias the owner ran on. A
// story's own `model` wins over the overrides.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { QueueRun } from "../run-queue.ts";
import { replayAsync } from "./git-replay.ts";
import { DEFAULTS, SCENES } from "./git-scenes/run-queue-fable.ts";
import { world, limitsOf, putStory, storyOf, type World } from "./run-queue-world.ts";

/** Each phase owner's launch: its `id:phase`, model and overrides. */
function owners(w: World): { phase: string; model: string; modelOverrides: Readonly<Record<string, string>> }[] {
  return w.owners.map(({ phase, model, modelOverrides }) => ({ phase, model, modelOverrides }));
}

const FABLE = { opus: "fable" };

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

describe("the model overrides", () => {
  it("opus=fable: the owner, the optimize applier and the default merger and retro run on fable", async () => {
    const w = await merged("on");
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "fable", modelOverrides: FABLE },
      { phase: "alpha:2", model: "fable", modelOverrides: FABLE },
    ]);
    assert.deepEqual(launches(w), ["run-merger fable/high", "retro fable/medium"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model fable --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`modelOverrides` setting was `opus=fable`/);
  });

  it("none: everything runs on opus and no override is passed", async () => {
    const w = await merged("off");
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", modelOverrides: {} },
      { phase: "alpha:2", model: "opus", modelOverrides: {} },
    ]);
    assert.deepEqual(launches(w), ["run-merger opus/high", "retro opus/medium"]);
    assert.match(optimizeCall(w), / npm run -s optimize -- --model opus --in-place alpha$/);
    assert.match(w.agents.find((a) => a.role === "retro")!.prompt, /`modelOverrides` setting was empty/);
  });

  it("set between two phases, switches the second phase's owner, and its spent and costs entries carry the alias the owner ran on", async () => {
    const w = world(["alpha"], { settings: DEFAULTS });
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { ...DEFAULTS, modelOverrides: FABLE });
    };
    await runAlpha(w);
    assert.deepEqual(owners(w), [
      { phase: "alpha:1", model: "opus", modelOverrides: {} },
      { phase: "alpha:2", model: "fable", modelOverrides: FABLE },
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

  it("a story's own model, a tier or an alias, wins over the overrides and is recorded resolved; a story with none goes through them", async () => {
    const own = world(["alpha"], { settings: { modelOverrides: FABLE } });
    putStory(own.root, storyOf("alpha", { model: "opus" }));
    await runAlpha(own);
    assert.deepEqual(owners(own).map((o) => o.model), ["opus", "opus"], "the story's model, opus included, over the override");
    assert.deepEqual((own.story("alpha").spent ?? []).filter((e) => e.step.startsWith("phase ")).map((e) => e.model), ["opus", "opus"]);
    const tier = world(["alpha"], { settings: { modelOverrides: FABLE } });
    putStory(tier.root, storyOf("alpha", { model: "deep" }));
    await runAlpha(tier);
    assert.deepEqual(owners(tier).map((o) => o.model), ["opus", "opus"], "the story's tier resolved, never its tier word, over the override");
    assert.deepEqual((tier.story("alpha").costs ?? []).map((c) => c.model), ["opus", "opus"]);
    const left = world(["alpha"], { settings: { ...DEFAULTS, modelOverrides: FABLE } });
    await runAlpha(left);
    assert.deepEqual(owners(left).map((o) => o.model), ["fable", "fable"], "a story with no model through the override");
  });
});
