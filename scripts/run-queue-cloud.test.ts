import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { cloudReadiness, loadBacklog } from "./lib/backlog.ts";
import { openBranchStore, recordOfBranchFile } from "./lib/backlog-store-branch.ts";
import { provideStore } from "./lib/backlog-store-for.ts";
import { PLANS_ACTIVE_DIR, runLogFile, runRecordFile, storyId } from "./lib/plan-paths.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { QueueRun } from "./run-queue.ts";
import { CLOUD_LOG_LINES, PUSH_PAUSE_MS, PUSH_RETRIES } from "./lib/run-queue-modes.ts";
import { handoffWith, quietRun, storyOf, world, type World, putStory, writeStoryFileOf } from "./lib/run-queue-world.ts";

describe("run-queue single story", () => {
  /** The main checkout's commits, by message, and its pushes, as `push <branch>`, in order: a cloud run commits no state there. */
  const trail = (w: World): string[] => w.mainGit.filter((a) => a[0] === "commit" || a[0] === "push").map((a) => (a[0] === "push" ? `push ${a[2]}` : a[2]!));
  /** The commands the store took, by kind: a cloud run's log lines are none of them. */
  const kinds = (w: World): string[] => w.store.events().map((e) => e.command.kind);
  /** The last cost the store took, as its command sent it: with no id, which the record gives it. */
  const lastSpent = (w: World): unknown => w.store.events().flatMap((e) => (e.command.kind === "spend-recorded" ? [e.command.spent] : [])).at(-1);
  const pushes = (w: World): string[][] => w.mainGit.filter((a) => a[0] === "push");

  /** Story `id` set at `running`, at phase 2 after phase 1 handed off, its handoff in the run worktree, with `state` added. */
  const runningAt2 = (w: World, id: string, state: Record<string, unknown> = {}): void => {
    const file = join(w.root, "wt", id, PLANS_ACTIVE_DIR, `${id}.md`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, handoffWith(id, "1"));
    putStory(w.root, storyOf(id, { status: "running" }), { phases: ["1", "2"], phase: "2", rest: false, finished: ["1"], ...state });
    // A resume makes no worktree, so the world's makeWorktree never gives this one the store: a read there gets it here.
    provideStore(w.deps.worktree(id), w.store);
  };

  it("runs a todo story to finishing, pushing after the take-up, each phase and the end, with the retro and the optimize and no merge", async () => {
    const w = world(["alpha"]);
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(trail(w), ["push run/alpha", "push run/alpha", "push run/alpha", "push run/alpha"], "no commit of its state, and a push at each");
    const steps = ["taken-up", "planned", "run-started", "phase-started", "phase-ended", "phase-started", "phase-ended"];
    assert.deepEqual(kinds(w), [...steps, "finishing", "step-begun", "spend-recorded", "step-begun", "spend-recorded", "step-begun"], "the retro, the optimize and the rebase each begun ahead");
    assert.ok(w.agents.some((a) => a.role === "retro"));
    assert.ok(w.detached.some((d) => d.includes("optimize -- --model opus --in-place alpha")));
    assert.ok(!w.mainGit.some((a) => a[0] === "merge" || a[0] === "worktree"));
    assert.deepEqual(w.merges, []);
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "retro"));
  });

  it("records a skipped retro for a one-phase story with no incident, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"], { phases: 1 });
    quietRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    const skip = { step: "retro", points: 0, usd: 0, skipped: "one phase, no incident" };
    assert.deepEqual(alpha.spent!.at(-1), { ...skip, id: "runner-2" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (done in one phase, no incident)"), w.lines.join("\n"));
    assert.deepEqual([kinds(w).slice(-2), lastSpent(w), w.mainGit.at(-1)![0]], [["spend-recorded", "step-begun"], skip, "push"], "the skip is recorded, the rebase begun, then pushed");
    assert.ok(trail(w).every((line) => line === "push run/alpha"), "and nothing is committed");
  });

  it("records a skipped retro for a cloud story with skipRetro, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"]);
    quietRun(w);
    putStory(w.root, storyOf("alpha", { skipRetro: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    const skip = { step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" };
    assert.deepEqual(alpha.spent!.at(-1), { ...skip, id: "runner-3" });
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story; the gate would have run it: 2 phases ran)"), w.lines.join("\n"));
    assert.deepEqual([kinds(w).slice(-2), lastSpent(w), w.mainGit.at(-1)![0]], [["spend-recorded", "step-begun"], skip, "push"], "the skip is recorded, the rebase begun, then pushed");
    assert.ok(trail(w).every((line) => line === "push run/alpha"), "and nothing is committed");
  });

  it("exits 3 with no stop recorded when a signal ends the run after a phase, the phase pushed", async () => {
    const w = world(["alpha"]);
    w.signalAfterPhase = 1;
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 3);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "running");
    assert.equal(alpha.phase, "2");
    assert.equal(alpha.stop, undefined);
    assert.deepEqual(trail(w), ["push run/alpha", "push run/alpha"], "after the take-up and after the phase");
    assert.equal(kinds(w).at(-1), "phase-ended");
  });

  it("exits 3 with no stop and no park when the story is not ready", async () => {
    const w = world(["alpha", "beta"]);
    putStory(w.root, storyOf("alpha", { after: ["beta"] }));
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 3);
    assert.equal(w.story("alpha").stop, undefined);
    assert.equal(w.story("alpha").status, "todo");
    assert.deepEqual(w.phases, []);
    assert.deepEqual(trail(w), [], "a skip pushes nothing");
  });

  it("resumes a story its record holds running at phase 2 there", async () => {
    const w = world(["alpha"]);
    runningAt2(w, "alpha");
    const exit = await new QueueRun(w.deps, { resume: true, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.deepEqual(w.phases, ["alpha:2"]);
    assert.equal(w.story("alpha").status, "finishing");
  });

  it("writes no other story's record when it orders the stories under way", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    putStory(w.root, storyOf("gamma", { status: "running" }), { phases: ["1"], phase: "1" });
    putStory(w.root, storyOf("beta", { status: "planned" }), { phases: ["1"], phase: "1", held: { by: "gamma", paths: ["docs/grammar/"], why: "overlaps", at: "2026-12-05" } });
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
    assert.deepEqual(w.phases, ["beta:1", "beta:2"]);
    assert.equal(w.story("alpha").status, "todo");
    assert.ok(pushes(w).every((a) => a[2] === "run/beta"));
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

describe("run-queue single story on its branch file", () => {
  /** A world whose store is story `id`'s record file in its run tree, as a cloud session's is. */
  const branchWorld = (ids: string[], id = "alpha"): World => world(ids, { branchStore: id });
  const recordPath = (w: World, id: string): string => relative(w.deps.worktree(id), runRecordFile(w.deps.worktree(id), id));
  const logPath = (w: World, id: string): string => relative(w.deps.worktree(id), runLogFile(w.deps.worktree(id), id));
  /** The commits in story `id`'s run tree that hold its record file, as `commit`, and every push, as `push <its arguments>`, in order. */
  const steps = (w: World, id: string): string[] =>
    w.git.flatMap(({ cwd, args }) => (args[0] === "push" ? [args.join(" ")] : args[0] === "commit" && cwd === w.deps.worktree(id) && args.includes(recordPath(w, id)) ? ["commit"] : []));
  /** The paths each commit of the two branch files names, after its `--`. */
  const committed = (w: World, id: string): string[][] =>
    w.git.filter(({ args }) => args[0] === "commit" && args[2] === `${id}: the run's record`).map(({ args }) => args.slice(args.indexOf("--") + 1));
  /** The record the branch file holds on disk now. */
  const onFile = (w: World, id: string) => {
    const read = recordOfBranchFile(readFileSync(runRecordFile(w.deps.worktree(id), id), "utf8"), id);
    assert.ok(read.ok, read.ok ? "" : read.problem);
    return read.record;
  };
  const PAIR = ["commit", "push origin run/alpha"];

  it("runs a todo story to finishing, committing the record file and then pushing run/<id> after the take-up, each phase and the end", async () => {
    const w = branchWorld(["alpha"]);
    assert.equal(w.store.story(storyId("alpha"))!.life.status, "todo");
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    assert.equal(w.story("alpha").status, "finishing");
    assert.equal(onFile(w, "alpha").life.status, "finishing");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(steps(w, "alpha"), [...PAIR, ...PAIR, ...PAIR, ...PAIR], "after the take-up, after each of the two phases, and at the end");
    // Each of those commits holds the two branch files alone, and no call pushes another ref.
    const own = [recordPath(w, "alpha"), logPath(w, "alpha")];
    assert.deepEqual(committed(w, "alpha"), [own, own, own, own]);
    assert.ok(w.git.filter(({ args }) => args[0] === "push").every(({ args }) => args.join(" ") === "push origin run/alpha"));
    assert.ok(!w.store.events().some((e) => (e.command.kind as string) === "cloud-log-added"));
  });

  it("commits and pushes the record file at a stop, and exits 3", async () => {
    const w = branchWorld(["alpha"]);
    // A handoff that fails the handoff check, before its fix and after it, stops the story.
    w.handoffHook = (id) => `# ${id}: handoff\n`;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    const stop = stopOf(onFile(w, "alpha").life);
    assert.ok(stop, "the file holds the stop");
    assert.deepEqual(steps(w, "alpha").slice(-2), PAIR);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
  });

  it("a second run on the same file resumes at its phase", async () => {
    const w = branchWorld(["alpha"]);
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    assert.deepEqual([onFile(w, "alpha").life.status, w.story("alpha").phase], ["running", "2"]);
    // A new session: it opens the file the first one left.
    w.signalAfterPhase = null;
    w.store = openBranchStore(runRecordFile(w.deps.worktree("alpha"), "alpha"), { now: w.deps.now });
    provideStore(w.root, w.store);
    provideStore(w.deps.worktree("alpha"), w.store);
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"], "phase 1 does not run again");
    assert.equal(onFile(w, "alpha").life.status, "finishing");
    assert.deepEqual(steps(w, "alpha").slice(-2), PAIR);
  });

  it("runs a story that waits on a story whose file is among the done ones, which its store has no record of", async () => {
    const w = branchWorld(["alpha", "beta"]);
    writeStoryFileOf(w.root, storyOf("alpha", { after: ["beta"] }));
    writeStoryFileOf(w.root, storyOf("beta", { status: "done" }));
    const backlog = loadBacklog(w.root, new Date());
    assert.deepEqual(cloudReadiness(backlog, backlog.stories.find((s) => s.id === "alpha")!), { ready: false, blocks: ["after beta (todo)"] });
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
  });

  it("still skips a story that waits on a story whose file is among the open ones, with no stop", async () => {
    const w = branchWorld(["alpha", "beta"]);
    writeStoryFileOf(w.root, storyOf("alpha", { after: ["beta"] }));
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    assert.equal(stopOf(onFile(w, "alpha").life), undefined);
    assert.deepEqual(steps(w, "alpha"), [], "a skip commits and pushes nothing");
  });

  it("writes the run's log lines to the log file on the branch, keeping only the last 200, and commits it with the record", async () => {
    const w = branchWorld(["alpha"]);
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    // The file as an earlier session left it, longer than it may be.
    const file = runLogFile(w.deps.worktree("alpha"), "alpha");
    writeFileSync(file, Array.from({ length: 300 }, (_, i) => `old ${i}\n`).join(""));
    w.signalAfterPhase = null;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    const log = readFileSync(file, "utf8").split("\n").slice(0, -1);
    assert.equal(log.length, CLOUD_LOG_LINES);
    assert.equal(log.at(-1), "run-queue: alpha reached finishing in the cloud; the landing merges it");
    assert.ok(log.includes("run-queue: alpha phase 2 DONE"), log.slice(-20).join("\n"));
    // The settings line came before the story was taken up.
    assert.ok(w.lines[0]!.startsWith("run-queue: limits:"));
    assert.ok(!log.some((line) => line.startsWith("run-queue: limits:")));
    const kept = log.filter((l) => l.startsWith("old "));
    assert.equal(kept.at(-1), "old 299");
    assert.ok(!log.includes("old 0"));
    assert.ok(committed(w, "alpha").at(-1)!.includes(logPath(w, "alpha")), "the last commit holds the log");
    assert.ok(!Object.hasOwn(w.story("alpha"), "cloudLog"), "and the record holds none of it");
  });
});
