import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { newPlanFile } from "./lib/plan-paths.ts";
import { CLOUD_LOG_LINES, PUSH_PAUSE_MS, PUSH_RETRIES, QueueRun } from "./run-queue.ts";
import { planWith, smallRun, storyOf, world, type World, putStory } from "./lib/run-queue-world.ts";
import { seedState } from "./lib/backlog-store-seed.ts";

describe("run-queue single story", () => {
  /** The main checkout's commits, by message, and its pushes, as `push <branch>`, in order: a cloud run commits no state there. */
  const trail = (w: World): string[] => w.mainGit.filter((a) => a[0] === "commit" || a[0] === "push").map((a) => (a[0] === "push" ? `push ${a[2]}` : a[2]!));
  /** The commands the store took, by kind, but the log lines a cloud run copies into its story. */
  const kinds = (w: World): string[] => w.store.events().flatMap((e) => (e.command.kind === "cloud-log-added" ? [] : [e.command.kind]));
  /** The last cost the store took, as its command sent it: with no id, which the record gives it. */
  const lastSpent = (w: World): unknown => w.store.events().flatMap((e) => (e.command.kind === "spend-recorded" ? [e.command.spent] : [])).at(-1);
  const pushes = (w: World): string[][] => w.mainGit.filter((a) => a[0] === "push");

  /** Story `id` set at `running`, phase P2 of a two-phase plan whose P1 it finished, with `state` added. */
  const runningAtP2 = (w: World, id: string, state: Record<string, unknown> = {}): void => {
    const file = newPlanFile(join(w.root, "wt", id), id);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, planWith(2).replace(/^- \*\*P1,.*\n/m, ""));
    putStory(w.root, storyOf(id, { status: "running" }), { phases: ["P1", "P2"], phase: "P2", rest: false, finished: ["P1"], ...state });
  };

  it("runs a todo story to finishing, pushing after the plan, each phase and the end, with the retro and the optimize and no merge", async () => {
    const w = world(["alpha"]);
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.deepEqual(trail(w), ["push run/alpha", "push run/alpha", "push run/alpha", "push run/alpha"], "no commit of its state, and a push at each");
    const steps = ["taken-up", "session-added", "spend-recorded", "planned", "run-started", "phase-started", "phase-ended", "phase-started", "phase-ended"];
    assert.deepEqual(kinds(w), [...steps, "finishing", "spend-recorded", "spend-recorded"]);
    assert.deepEqual(w.store.events().at(-1)!.command.kind, "cloud-log-added", "the log is flushed before the last push");
    assert.ok(w.agents.some((a) => a.role === "retro"));
    assert.ok(w.detached.some((d) => d.includes("optimize -- --model opus --in-place alpha")));
    assert.ok(!w.mainGit.some((a) => a[0] === "merge" || a[0] === "worktree"));
    assert.deepEqual(w.merges, []);
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "retro"));
  });

  it("records a skipped retro for a small story with no incident, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"], { small: true, planPhases: 1 });
    smallRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    const skip = { step: "retro", points: 0, usd: 0, skipped: "small story, no incident" };
    assert.deepEqual(alpha.spent!.at(-1), { ...skip, id: "runner-3" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (small story, no incident)"), w.lines.join("\n"));
    assert.deepEqual([kinds(w).at(-1), lastSpent(w), w.mainGit.at(-1)![0]], ["spend-recorded", skip, "push"], "the skip is recorded, then pushed");
    assert.ok(trail(w).every((line) => line === "push run/alpha"), "and nothing is committed");
  });

  it("records a skipped retro for a cloud story with skipRetro, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"]);
    smallRun(w);
    putStory(w.root, storyOf("alpha", { skipRetro: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    const skip = { step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" };
    assert.deepEqual(alpha.spent!.at(-1), { ...skip, id: "runner-4" });
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story; the gate would have run it: not a small story)"), w.lines.join("\n"));
    assert.deepEqual([kinds(w).at(-1), lastSpent(w), w.mainGit.at(-1)![0]], ["spend-recorded", skip, "push"], "the skip is recorded, then pushed");
    assert.ok(trail(w).every((line) => line === "push run/alpha"), "and nothing is committed");
  });

  it("exits 3 with no stop recorded when a signal ends the run after a phase, the phase pushed", async () => {
    const w = world(["alpha"]);
    w.signalAfterPhase = 1;
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 3);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "running");
    assert.equal(alpha.phase, "P2");
    assert.equal(alpha.stop, undefined);
    assert.deepEqual(trail(w), ["push run/alpha", "push run/alpha"], "after the plan and after the phase");
    assert.equal(kinds(w).at(-1), "phase-ended");
  });

  it("exits 3 when the story parks", async () => {
    const w = world(["alpha", "beta"]);
    putStory(w.root, storyOf("alpha", { after: ["beta"] }));
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 3);
    assert.equal(w.story("alpha").stop!.parked, true);
    assert.deepEqual(w.phases, []);
    assert.equal(trail(w).at(-1), "push run/alpha");
  });

  it("resumes a story its state file holds running at P2 there, with no plan", async () => {
    const w = world(["alpha"]);
    runningAtP2(w, "alpha");
    const exit = await new QueueRun(w.deps, { resume: true, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.deepEqual(w.phases, ["alpha:P2"]);
    assert.ok(!w.agents.some((a) => a.role === "planner"));
    assert.equal(w.story("alpha").status, "finishing");
  });

  it("writes no other story's state file when it orders the stories under way", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    putStory(w.root, storyOf("gamma", { status: "running" }), { phases: ["P1"], phase: "P1" });
    putStory(w.root, storyOf("beta", { status: "planned" }), { phases: ["P1"], phase: "P1", held: { by: "gamma", paths: ["docs/grammar/"], why: "overlaps", at: "2026-12-05" } });
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.equal(w.story("beta").takenUp, undefined, "a held story waiting elsewhere gets no takenUp here");
    assert.equal(w.story("gamma").takenUp, undefined);
    assert.notEqual(w.story("alpha").takenUp, undefined, "its own story is stamped");
  });

  it("runs only its story, passing over another ready story", async () => {
    const w = world(["alpha", "beta"]);
    const exit = await new QueueRun(w.deps, { resume: false, single: "beta" }).run();
    assert.equal(exit, 0);
    assert.deepEqual(w.phases, ["beta:P1", "beta:P2"]);
    assert.equal(w.story("alpha").status, "todo");
    assert.ok(pushes(w).every((a) => a[2] === "run/beta"));
  });

  it("copies the story's log lines into its cloudLog, keeping only the last 200", async () => {
    const w = world(["alpha"]);
    const old = Array.from({ length: 300 }, (_, i) => `old ${i}`);
    runningAtP2(w, "alpha", { cloudLog: old });
    await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    const log = w.story("alpha").cloudLog!;
    assert.equal(log.length, CLOUD_LOG_LINES);
    assert.equal(log.at(-1), "run-queue: alpha reached finishing in the cloud; the landing merges it");
    assert.ok(log.includes("run-queue: alpha phase P2 DONE"));
    // The settings line came before the story was taken up.
    assert.ok(w.lines[0]!.startsWith("run-queue: limits:"));
    assert.ok(!log.includes(w.lines[0]!));
    const kept = log.filter((l) => l.startsWith("old "));
    assert.equal(kept.at(-1), "old 299");
    assert.ok(!log.includes("old 0"));
  });

  it("retries a failed push at the end and exits 1 when it still fails", async () => {
    const w = world(["alpha"]);
    w.gitHook = (_cwd, args) => (args[0] === "push" ? { ok: false, out: "fatal: unable to access origin\nmore", reason: "other" } : null);
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 1);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.pauses.filter((ms) => ms === PUSH_PAUSE_MS).length, PUSH_RETRIES);
    assert.ok(w.lines.includes("run-queue: push failed: fatal: unable to access origin"));
  });
});
