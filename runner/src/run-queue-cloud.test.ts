import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { cloudReadiness, loadBacklog } from "./lib/backlog.ts";
import { openBranchStore, recordOfBranchFile } from "./lib/backlog-store-branch.ts";
import { SEED_VERSION } from "./lib/backlog-store-seed.ts";
import { provideStore } from "./lib/backlog-store-for.ts";
import { PLANS_ACTIVE_DIR, runLogFile, runRecordFile, storyId } from "./lib/plan-paths.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { MAIN_MOVES, REFUSAL, SCENES } from "./lib/git-scenes/run-queue-cloud.ts";
import { decide, TWO } from "./lib/git-scenes/run-queue-park.ts";
import { QueueRun } from "./run-queue.ts";
import { CLOUD_LOG_LINES, PUSH_PAUSE_MS, PUSH_RETRIES } from "./lib/run-queue-modes.ts";
import { handoffWith, quietRun, storyOf, world, type World, putStory, writeStoryFileOf } from "./lib/run-queue-world.ts";

describe("run-queue single story", () => {
  /** The main checkout's commits, by message, and its pushes, as `push <branch>`, in order: a cloud run commits no state there. */
  const trail = (w: World): string[] => w.mainGit.filter((a) => a[0] === "commit" || a[0] === "push").map((a) => (a[0] === "push" ? `push ${a[2]}` : a[2]!));
  /** The commands the store took, by kind: a cloud run's log lines are none of them. */
  /** What the store took, in order, but for the steps of a phase a `moved` tells of. */
  const kinds = (w: World): string[] => w.store.events().map((e) => e.command.kind).filter((kind) => kind !== "moved");
  /** The last cost the store took, as its command sent it: with no id, which the record gives it. */
  const lastSpent = (w: World): unknown => w.store.events().flatMap((e) => (e.command.kind === "spend-recorded" ? [e.command.spent] : [])).at(-1);
  const pushes = (w: World): string[][] => w.mainGit.filter((a) => a[0] === "push");

  it("runs a todo story to finishing, pushing after the take-up, each phase and the end, with the retro, no optimize and no merge", async () => {
    const w = world(["alpha"]);
    const exit = await new QueueRun(w.deps, { resume: false, single: "alpha" }).run();
    assert.equal(exit, 0);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(trail(w), ["push run/alpha", "push run/alpha", "push run/alpha", "push run/alpha"], "no commit of its state, and a push at each");
    const steps = ["taken-up", "planned", "run-started", "phase-started", "spend-recorded", "phase-ended", "phase-started", "phase-ended"];
    assert.deepEqual(kinds(w), [...steps, "finishing", "step-begun", "spend-recorded", "step-begun"], "the retro and the rebase each begun ahead, and no optimize");
    assert.ok(w.agents.some((a) => a.role === "retro"));
    // The watcher runs the plain launcher once the landing has pushed main (`optimizeLanded`).
    assert.ok(!w.detached.some((d) => d.includes("optimize")), w.detached.join("\n"));
    assert.ok(!w.mainGit.some((a) => a[0] === "merge" || a[0] === "worktree"));
    assert.deepEqual(w.merges, []);
    const spent = w.story("alpha").spent!;
    assert.ok(spent.some((e) => e.step === "retro" && e.exit === 0) && !spent.some((e) => e.step === "optimize"), "the retro recorded with its exit, no optimize");
  });

  /** Runs `w` in the cloud and checks it skipped the retro and the optimize for `skipped`, logged as `line`, then pushed. */
  const assertSkipped = async (w: World, skipped: string, id: string, line: string): Promise<void> => {
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.deepEqual([w.agents, w.detached], [[], []], "no retro, no optimize");
    const skip = { step: "retro", points: 0, usd: 0, skipped };
    assert.deepEqual(alpha.spent!.at(-1), { ...skip, id });
    assert.ok(w.lines.includes(`run-queue: retro and optimize for alpha skipped (${line})`), w.lines.join("\n"));
    assert.deepEqual([kinds(w).slice(-2), lastSpent(w), w.mainGit.at(-1)![0]], [["spend-recorded", "step-begun"], skip, "push"], "the skip is recorded, the rebase begun, then pushed");
    assert.ok(trail(w).every((l) => l === "push run/alpha"), "and nothing is committed");
  };

  it("records a skipped retro for a one-phase story with no incident, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"], { phases: 1 });
    quietRun(w);
    await assertSkipped(w, "one phase, no incident", "runner-2", "done in one phase, no incident");
  });

  it("records a skipped retro for a cloud story with skipRetro, and runs neither the retro nor the optimize", async () => {
    const w = world(["alpha"]);
    quietRun(w);
    putStory(w.root, storyOf("alpha", { skipRetro: true }));
    await assertSkipped(w, "skipRetro on the story", "runner-3", "skipRetro on the story; the gate would have run it: 2 phases ran");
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

  it("resumes a story its record holds running at phase 2 there, whose run worktree holds only its handoff, fetching origin's main before the phase but not before its rest", async () => {
    /** The phases a resume at phase 2 (its rest when `rest`) ran, then each fetch, and the story's status. */
    const resumed = async (rest: boolean): Promise<string[]> => {
      const w = world(["alpha"]);
      const file = join(w.root, "wt", "alpha", PLANS_ACTIVE_DIR, "alpha.md");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, handoffWith("alpha", "1"));
      putStory(w.root, storyOf("alpha", { status: "running" }), { phases: ["1", "2"], phase: "2", rest, finished: ["1"] });
      // A resume makes no worktree, so the world's makeWorktree never gives this one the store: a read there gets it here.
      provideStore(w.deps.worktree("alpha"), w.store);
      assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
      return [...w.phases, ...w.mainGit.filter((a) => a[0] === "fetch").map((a) => a.join(" ")), w.story("alpha").status];
    };
    assert.deepEqual([await resumed(false), await resumed(true)], [["alpha:2", "fetch origin main:main", "finishing"], ["alpha:2:rest", "finishing"]]);
  });

  it("takes up a parked story once its decisions are answered, fetching origin's main and rebasing onto it before the rest, which reads the answers there", async () => {
    const w = world(["alpha"]);
    w.outcomes = ["PARKED"];
    w.reportBody = TWO;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 3);
    // `decide` commits each answer into the story file on main, which is past the run branch until the rebase takes it in.
    for (const n of [1, 2]) decide(w, "alpha", n);
    let rebasedAt: string[] | null = null;
    w.gitHook = (_cwd, args) => {
      const call = args.join(" ");
      if (call === "rebase main") rebasedAt ??= [...w.phases];
      return call === "merge-base --is-ancestor main run/alpha" && rebasedAt === null ? { ok: false, out: "", reason: "other" } : null;
    };
    const from = w.git.length;
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const calls = w.git.slice(from).map(({ args }) => args.join(" ")).filter((call) => call === "fetch origin main:main" || call === "rebase main");
    assert.deepEqual([calls.slice(0, 2), rebasedAt, w.phases], [["fetch origin main:main", "rebase main"], ["alpha:1"], ["alpha:1", "alpha:1:rest", "alpha:2"]]);
  });

  it("logs a failed fetch of origin's main before each phase and runs the phase with no rebase", async () => {
    const w = world(["alpha"]);
    // Main has moved, so only the failed fetch holds the rebase off.
    w.gitHook = (_cwd, args) => {
      if (args[0] === "fetch") return { ok: false, out: "fatal: unable to access origin", reason: "other" };
      return args.join(" ") === "merge-base --is-ancestor main run/alpha" ? { ok: false, out: "", reason: "other" } : null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false, single: "alpha" }).run(), 0);
    const lines = w.lines.filter((l) => l.includes("main:main"));
    assert.deepEqual([w.phases, lines, w.git.filter(({ args }) => args[0] === "rebase")], [["alpha:1", "alpha:2"], [1, 2].map((p) => `run-queue: alpha git fetch origin main:main failed before phase ${p}; the rebase waits for a later phase: fatal: unable to access origin`), []]);
  });

  it("rebases before phase 2 once origin's main has moved, not before phase 1, and pushes the rebased branch with a lease on origin's tip", async () => {
    const { result: r } = await replayAsync(SCENES, "mainMoves");
    assert.equal(r.exit, 0);
    const calls = r.w.git.map(({ args }) => args.join(" ")).filter((call) => /^(fetch|rebase|push) /.test(call));
    const [plain, fetch] = ["push origin run/alpha", "fetch origin main:main"];
    assert.deepEqual(calls, [plain, fetch, plain, fetch, "rebase main", `push --force-with-lease=run/alpha:${r.held} origin run/alpha`, plain], "the take-up's push, then each phase's fetch and push, the end's push plain once a lease went through");
    const own = r.origin.subjects.filter((s) => s.startsWith("alpha: phase") || s === MAIN_MOVES);
    assert.deepEqual([r.origin.hasMain, own], [true, ["alpha: phase 2", "alpha: phase 1", MAIN_MOVES]], "origin's run/alpha holds both phases on main's new commit");
  });

  // The lease is on the tip origin held before the rebase, not on the clone's `origin/run/alpha`, which a bare
  // `--force-with-lease` would read: the other writer's push from the clone moved that one.
  it("refuses each push after the rebase once another writer has pushed onto origin's run/alpha, which keeps that commit", async () => {
    const { result: r } = await replayAsync(SCENES, "leaseRefused");
    assert.equal(r.exit, 1);
    assert.deepEqual(pushes(r.w).slice(2), Array(2 + PUSH_RETRIES).fill(["push", `--force-with-lease=run/alpha:${r.held}`, "origin", "run/alpha"]), "phase 2's push, then the end's and its retries");
    assert.deepEqual([r.origin.tip, r.origin.subjects[0]], [r.other, "another writer"]);
    const why = r.w.lines.filter((l) => l.startsWith("run-queue: push failed")).map((l) => l.trimEnd().replace(/ +/g, " "));
    assert.deepEqual(why, Array(2 + PUSH_RETRIES).fill("run-queue: push failed: ! [rejected] run/alpha -> run/alpha (stale info)"), "each names git's reason, not the address above it");
  });

  it("stops when the rebase before a phase conflicts and the run merger settles nothing, pushing the stop on the branch as it was", async () => {
    const { result: r } = await replayAsync(SCENES, "conflictStops");
    assert.deepEqual([r.exit, r.w.phases, r.w.story("alpha").stop?.reason], [3, ["alpha:1"], "the rebase onto main needs the user: see log"]);
    assert.deepEqual(r.w.agents.map((a) => [a.role, a.cwd]), [["run-merger", r.w.deps.worktree("alpha")]]);
    assert.deepEqual([r.origin.tip, r.origin.hasMain], [r.local, false], "the stop's commit reached origin, with no commit of main's");
    assert.match(pushes(r.w).at(-1)!.join(" "), /^push --force-with-lease=run\/alpha:[0-9a-f]{40} origin run\/alpha$/, "a push from inside the rebase takes the lease");
  });

  it("writes no other story's record when it orders the stories under way", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    putStory(w.root, storyOf("gamma", { status: "running" }), { phases: ["1"], phase: "1" });
    putStory(w.root, storyOf("beta", { status: "planned" }), { phases: ["1"], phase: "1", held: { by: "gamma", paths: ["docs/guide/"], why: "overlaps", at: "2026-12-05" } });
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
    const { result: r } = await replayAsync(SCENES, "pushRefused");
    assert.equal(r.exit, 1);
    assert.equal(r.w.story("alpha").status, "finishing");
    assert.deepEqual(r.w.pauses.filter((ms) => ms === PUSH_PAUSE_MS).length, PUSH_RETRIES);
    const failed = r.w.lines.filter((l) => l.startsWith("run-queue: push failed")).map((l) => l.trimEnd());
    assert.deepEqual(failed, Array<string>(3 + 1 + PUSH_RETRIES).fill(`run-queue: push failed: remote: ${REFUSAL}`), "the take-up's, each phase's, then the end's and its retries, each naming git's first line");
    assert.deepEqual(r.w.lines.filter((l) => l.startsWith("run-queue: committing")), [], "the record and the log, which the repo ignores as *.log, commit each time");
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
    const read = recordOfBranchFile(readFileSync(runRecordFile(w.deps.worktree(id), id), "utf8"), id, SEED_VERSION);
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

  it("holds nothing uncommitted of its own when it rebases: what the store wrote of the rebase's start is committed first", async () => {
    const w = branchWorld(["alpha"]);
    const file = (): string => readFileSync(runRecordFile(w.deps.worktree("alpha"), "alpha"), "utf8");
    let committedText = "";
    let rebases = 0;
    w.gitHook = (_cwd, args) => {
      const call = args.join(" ");
      if (args[0] === "commit" && args.includes(recordPath(w, "alpha"))) committedText = file();
      if (call === "merge-base --is-ancestor main run/alpha") return { ok: false, out: "", reason: "other" };
      if (call !== "rebase main") return null;
      rebases++;
      // As git does with a tracked file changed since its last commit.
      return file() === committedText ? null : { ok: false, out: "error: cannot rebase: You have unstaged changes.", reason: "dirty" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    assert.deepEqual([w.phases, w.story("alpha").status, rebases], [["alpha:1", "alpha:2"], "finishing", 2]);
  });

  it("records a stop in the file when the rebase before a phase conflicts and the run merger settles nothing, and commits and pushes it with the lease", async () => {
    const w = branchWorld(["alpha"]);
    const held = "1".repeat(40);
    w.gitHook = (_cwd, args) => {
      const call = args.join(" ");
      if (call === "merge-base --is-ancestor main run/alpha") return { ok: false, out: "", reason: "other" };
      if (call === "rebase main") return { ok: false, out: "CONFLICT (add/add): Merge conflict in work/alpha-1.md", reason: "conflict" };
      return call === "rev-parse --verify --quiet refs/remotes/origin/run/alpha" ? { ok: true, out: held } : null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    assert.equal(stopOf(onFile(w, "alpha").life)?.reason, "the rebase onto main needs the user: see log");
    assert.deepEqual(steps(w, "alpha").slice(-2), ["commit", `push --force-with-lease=run/alpha:${held} origin run/alpha`]);
  });

  it("runs a story that waits on a story whose file is among the done ones, which its store has no record of", async () => {
    const w = branchWorld(["alpha", "beta"]);
    writeStoryFileOf(w.root, storyOf("alpha", { after: ["beta"] }));
    writeStoryFileOf(w.root, storyOf("beta", { status: "done" }));
    const backlog = loadBacklog(w.root, w.deps.now());
    assert.deepEqual(cloudReadiness(backlog, backlog.stories.find((s) => s.id === "alpha")!), { ready: false, blocks: [{ kind: "waiting", text: "after beta (todo)", on: "beta" }] });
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

  it("a second run on the same file resumes at its phase, keeping the last 200 log lines in the log file it commits with the record", async () => {
    const w = branchWorld(["alpha"]);
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 3);
    assert.deepEqual([onFile(w, "alpha").life.status, w.story("alpha").phase], ["running", "2"]);
    // A new session: it opens the file the first one left.
    w.store = openBranchStore(runRecordFile(w.deps.worktree("alpha"), "alpha"), { now: w.deps.now, version: SEED_VERSION });
    provideStore(w.root, w.store);
    provideStore(w.deps.worktree("alpha"), w.store);
    // The file as an earlier session left it, longer than it may be.
    const file = runLogFile(w.deps.worktree("alpha"), "alpha");
    writeFileSync(file, Array.from({ length: 300 }, (_, i) => `old ${i}\n`).join(""));
    w.signalAfterPhase = null;
    assert.equal(await new QueueRun(w.deps, { resume: true, single: "alpha" }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"], "phase 1 does not run again");
    assert.equal(onFile(w, "alpha").life.status, "finishing");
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
