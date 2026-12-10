// The landing of a story run in the cloud (`landStory`, `landByHand`), by the watcher or by hand: the merge, the
// push of `main`, the landing lock, the commands that bring the record to the branch's run, and the branch's rewrite.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { StoryState } from "./backlog.ts";
import { forgetStore, stateOf, storeFor } from "./backlog-store-for.ts";
import { mainCheckout } from "./checkouts.ts";
import type { Life, StoryRun } from "./run-queue-life.ts";
import { git as realGit } from "./run-queue-procs.ts";
import { parseSettings } from "./run-queue-settings.ts";
import { landByHand, landingCommands, landStory, rewriteStoryFiles, storyPaths } from "./run-story-land.ts";
import { landingLive, landingLockPath, readCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { type Known, lone, PHASES, put, RETRO, watchFakes, type WatchWorld } from "./run-story-watch-fakes.ts";
import { watchStory } from "./run-story-watch.ts";
import { LANDING_SETTINGS } from "../run-story.ts";

describe("run-story landing", () => {
  let root = mainCheckout("");
  let known: Known = new Map();

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-story-watch-")));
    known = new Map();
    put(root, known, []);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  it("lands at finishing with the retro recorded: merge, push main, delete the branch, remove the record, exit 0", async () => {
    // seen.step: null while running, retro at finishing with the retro unrecorded, optimize once it is.
    const steps: (string | null | undefined)[] = [];
    const seenStep = () => void steps.push(readCloudRecord(root, "w")?.seen?.step);
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      ccc: { tip: "ccc", status: "finishing" as const, state: { phase: "P2", spent: [{ step: "P1", points: 2 }] } },
      bbb: { tip: "bbb", status: "finishing" as const, state: RETRO },
    };
    const w = watchFakes({ tips: ["aaa", "ccc", "bbb"], branches, ends: 5, onPause: seenStep, mergeFn: async () => seenStep() });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "retro", "optimize"]);
    assert.equal(w.merged.length, 1);
    assert.equal(w.merged[0]!.life.status, "finishing");
    assert.deepEqual(w.merged[0]!.life.spent, RETRO.spent);
    assert.deepEqual(w.worktrees, ["w origin/run/w"]);
    const pushes = w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    assert.deepEqual(pushes, ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("lands at finishing with a skipped retro recorded: seen.step reads merge, and the merge gets the skipped entry", async () => {
    // A skipped retro entry has no exit: the runner's merge runs no retro agent and no optimize for it.
    const skipped: StoryState = { phase: "P2", spent: [{ step: "P1", points: 2 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] };
    const steps: (string | null | undefined)[] = [];
    const seenStep = () => void steps.push(readCloudRecord(root, "w")?.seen?.step);
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      bbb: { tip: "bbb", status: "finishing" as const, state: skipped },
    };
    const w = watchFakes({ tips: ["aaa", "bbb"], branches, ends: 5, onPause: seenStep, mergeFn: async () => seenStep() });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "merge"]);
    assert.equal(w.merged.length, 1);
    assert.deepEqual(w.merged[0]!.life.spent, skipped.spent);
    assert.ok(!w.merged[0]!.life.spent!.some((e) => e.step === "optimize" || e.exit !== undefined));
    const pushes = w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    assert.deepEqual(pushes, ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("logs the branch's cloudLog lines before the landing's merge, and none when main holds the merge already", async () => {
    const cloudLog = ["10:01 phase P1 started", "10:40 phase P2 done"];
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: { ...RETRO, cloudLog } } };
    const cloud = (lines: string[]) => lines.filter((l) => /^watch: w cloud: /.test(l));
    let atMerge: string[] = [];
    const w = watchFakes({ tips: ["aaa"], branches, ends: 5, mergeFn: async () => void (atMerge = cloud(w.lines)) });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    const want = ["watch: w cloud: 10:01 phase P1 started", "watch: w cloud: 10:40 phase P2 done"];
    assert.deepEqual(atMerge, want, "logged before the merge");
    assert.deepEqual(cloud(w.lines), want, "logged once");
    const hand = watchFakes({ tips: ["aaa"], branches });
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
    assert.equal(await landStory(root, "w", hand.deps), 0);
    assert.deepEqual(cloud(hand.lines), want, "a landing by hand reads the branch and logs them too");
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null, landing: "merged" });
    const done = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", done.deps), 0);
    assert.equal(done.merged.length, 0);
    assert.deepEqual(cloud(done.lines), [], "the merge is done: no cloud lines");
  });

  it("exits 3 on a failed landing, a merge that stops or a refused push of main, keeping the record", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const stops = async () => "the full verify failed after the rebase onto main";
    for (const [o, reason] of [
      [{ mergeFn: stops }, /the full verify failed/],
      [{ pushFails: true }, /git push origin main refused; the merge stays on the local main/],
    ] as const) {
      writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
      const w = watchFakes({ tips: ["aaa"], branches, ...o });
      assert.equal(await watchStory(root, "w", w.deps), 3);
      assert.match(readCloudRecord(root, "w")?.stop ?? "", reason);
      assert.ok(!w.gitCalls.some((a) => a.includes("--delete")));
      noMainRewrite(w.gitCalls);
    }
  });

  it("--land refuses a branch that is not at finishing", async () => {
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P2" } } } });
    assert.equal(await landStory(root, "w", w.deps), 2);
    assert.equal(w.merged.length, 0);
    assert.deepEqual(w.worktrees, []);
    assert.ok(w.lines.some((l) => /run\/w says running, not finishing/.test(l)));
    assert.ok(readCloudRecord(root, "w"));
  });

  it("--land refuses while the record names a live watcher, and lands once it names a dead one", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const record = { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z" };
    writeCloudRecord(root, "w", { ...record, watcher: process.pid });
    const live = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", live.deps), 2);
    assert.equal(live.merged.length, 0);
    assert.deepEqual(live.worktrees, []);
    assert.ok(live.lines.some((l) => new RegExp(`its watcher, pid ${process.pid}, is alive and lands it`).test(l)));
    assert.equal(readCloudRecord(root, "w")?.stop, undefined);
    writeCloudRecord(root, "w", { ...record, watcher: 2 ** 22 + 1 });
    const dead = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", dead.deps), 0);
    assert.equal(dead.merged.length, 1);
    assert.equal(readCloudRecord(root, "w"), null);
  });

  it("bug H: lands once when a hand --land and a watcher land at once: the second refuses on the landing lock", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const stops = async () => "the rebase onto main needs the user";
    const watcher = watchFakes({ tips: ["aaa"], branches, mergeFn: stops, ends: 5, pid: 2 ** 22 + 3 });
    let watched: number | null = null;
    const hand = watchFakes({ tips: ["aaa"], branches, pid: process.pid, mergeFn: async () => void (watched = await watchStory(root, "w", watcher.deps)) });
    assert.equal(await landByHand(root, "w", hand.deps), 0);
    assert.equal(watched, 2);
    assert.deepEqual([hand.merged.length, watcher.merged.length, watcher.worktrees], [1, 0, []]);
    assert.ok(watcher.lines.some((l) => new RegExp(`w not landed: a landing of it is under way, pid ${process.pid} since 2026-12-07T12:00:00.000Z`).test(l)));
    assert.equal(readCloudRecord(root, "w"), null);
    assert.equal(landingLive(root, "w"), false, "the lock is released");
  });

  it("bug H: takes over a landing lock whose pid is dead, and releases the lock after a failed landing", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    mkdirSync(join(landingLockPath(root, "w"), ".."), { recursive: true });
    writeFileSync(landingLockPath(root, "w"), `${2 ** 22 + 1}\nsince 2026-12-07T08:00:00.000Z\n`);
    const w = watchFakes({ tips: ["aaa"], branches, pushFails: true, pid: process.pid });
    assert.equal(await landStory(root, "w", w.deps), 3);
    assert.equal(w.merged.length, 1);
    assert.ok(w.lines.some((l) => new RegExp(`took over the landing lock of pid ${2 ** 22 + 1}, which is not alive`).test(l)));
    assert.equal(existsSync(landingLockPath(root, "w")), false);
  });

  it("bug I: goes on after the merge when a landing's push of main was refused or main already holds the merge", async () => {
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const first = watchFakes({ tips: ["aaa"], branches, pushFails: true });
    assert.equal(await landStory(root, "w", first.deps), 3);
    assert.equal(first.merged.length, 1);
    assert.equal(readCloudRecord(root, "w")?.landing, "merged");
    const pushes = (w: WatchWorld) => w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
    const retry = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", retry.deps), 0);
    assert.deepEqual([retry.merged, retry.worktrees], [[], []]);
    assert.deepEqual(pushes(retry), ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    // A watcher that died between the merge and the push: no step recorded, but the store says done.
    put(root, known, [lone("w", { status: "done" })]);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
    const died = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landByHand(root, "w", died.deps), 0);
    assert.deepEqual([died.merged, died.worktrees], [[], []]);
    assert.deepEqual(pushes(died), ["push origin main", "push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
    // Pushed before: only the branch is deleted.
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null, landing: "pushed" });
    const pushed = watchFakes({ tips: ["aaa"], branches });
    assert.equal(await landStory(root, "w", pushed.deps), 0);
    assert.deepEqual(pushes(pushed), ["push origin --delete run/w"]);
    assert.equal(readCloudRecord(root, "w"), null);
  });

  /** Story `w`'s run as its branch holds it: `finishing`, in `state`. */
  const onBranch = (state: StoryState, status: Life["status"] = "finishing"): StoryRun => {
    const { status: _status, ...spec } = lone("w");
    return { id: "w", spec, life: { ...state, status } as Life };
  };

  it("brings the story's record to the run its branch holds, as the watcher's commands in the steps' order", () => {
    const before: StoryState = { spent: [{ step: "plan", points: 1 }], sessions: ["s0"], stops: 1, stop: { reason: "window", at: "2026-12-06T09:00:00.000Z" } };
    put(root, known, [lone("w")], { w: before });
    const state: StoryState = {
      phases: PHASES,
      phase: "P2",
      rest: true,
      finished: ["P1", "P2"],
      small: true,
      trimmed: true,
      costs: [{ phase: "P1", units: 3, delta: 2 }, { phase: "P2", units: 4, delta: 5, model: "opus" }],
      spent: [{ step: "plan", points: 1 }, { step: "P1", points: 2, usd: 1.5 }, { step: "P2", points: 3 }, { step: "retro", points: 1 }],
      sessions: ["s0", "s1"],
      takenUp: "2026-12-07T08:00:00.000Z",
      cloudLog: ["one", "two"],
    };
    const store = storeFor(root);
    const commands = landingCommands(store.story("w")!.life, onBranch(state));
    assert.deepEqual(
      commands.map((c) => c.kind),
      ["stop-cleared", "planned", "plan-trimmed", "taken-up", "run-started", "phase-ended", "phase-ended", "spend-recorded", "phase-skipped", "phase-skipped", "phase-started", "session-added", "cloud-log-added", "finishing"],
    );
    for (const command of commands) assert.deepEqual(store.apply(command, "watcher"), { ok: true, event: store.events().at(-1) }, command.kind);
    // The record's own count of stops stays: no command carries the branch's. The entry the record held keeps its
    // place with no id, and each one the watcher adds gets the watcher's next id.
    const spent = [{ step: "plan", points: 1 }, { id: "watcher-1", step: "P1", points: 2, usd: 1.5 }, { id: "watcher-2", step: "P2", points: 3 }, { id: "watcher-3", step: "retro", points: 1 }];
    assert.deepEqual(stateOf(root, "w"), { ...state, spent, stops: 1 });
    assert.equal(store.story("w")!.life.status, "finishing");
    assert.deepEqual([...new Set(store.events().map((e) => e.by))], ["watcher"]);
  });

  it("only clears the stop of a record already finishing, starts a story with no record from its plan, and refuses any other", () => {
    const run = onBranch({ ...RETRO, phases: PHASES, finished: PHASES, refill: { at: "2026-12-01", written: 2, auto: 1 } });
    const stop = { reason: "verify failed", at: "2026-12-07T11:00:00.000Z" };
    assert.deepEqual(landingCommands({ status: "finishing", merge: "rebased", stop }, run), [{ kind: "stop-cleared", id: "w" }]);
    assert.deepEqual(landingCommands({ status: "finishing", merge: "rebased" }, run), []);
    const fresh = landingCommands(null, run);
    assert.deepEqual(fresh[0], { kind: "planned", id: "w", phases: PHASES, small: false });
    assert.deepEqual(fresh.slice(-2), [{ kind: "refill-recorded", id: "w", written: 2, auto: 1 }, { kind: "finishing", id: "w" }]);
    assert.throws(() => landingCommands({ status: "running", phases: PHASES, phase: "P1", rest: false, finished: [] }, run), /^Error: w is running in the store, not todo, planned or finishing$/);
    assert.throws(() => landingCommands({ status: "done" }, run), /w is done in the store/);
    assert.throws(() => landingCommands(null, onBranch({ phases: PHASES, phase: "P1" }, "running")), /w is running on its branch, not finishing/);
    assert.throws(() => landingCommands(null, onBranch(RETRO)), /w: the run on its branch names no phase/);
  });

  it("bug O: gives the landing's merge usable settings, so the runner logs no 'settings file is not usable'", () => {
    const parsed = parseSettings(LANDING_SETTINGS);
    assert.notEqual(typeof parsed, "string", String(parsed));
    assert.equal(typeof parsed === "string" ? null : parsed.stories, 1);
  });

  it("rewrites the run branch so that no commit touches the story's files, in a real repo", () => {
    const repo = join(root, "repo");
    mkdirSync(repo);
    const run = (cwd: string, ...args: string[]): string => {
      const r = realGit(cwd, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
      return r.out;
    };
    const [storyPath, statePath] = storyPaths("w");
    const put = (cwd: string, rel: string, text: string): void => {
      mkdirSync(join(cwd, rel, ".."), { recursive: true });
      writeFileSync(join(cwd, rel), text);
    };
    run(repo, "init", "-q", "-b", "main");
    run(repo, "config", "user.name", "t");
    run(repo, "config", "user.email", "t@example.com");
    put(repo, storyPath, "todo\n");
    put(repo, "a.txt", "1\n");
    run(repo, "add", "-A");
    run(repo, "commit", "-q", "-m", "fork");
    run(repo, "branch", "run/w");
    const wt = join(root, "wt");
    run(repo, "worktree", "add", "-q", wt, "run/w");
    put(wt, storyPath, "running\n");
    put(wt, statePath, "{}\n");
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "status only");
    put(wt, "a.txt", "2\n");
    put(wt, statePath, '{"phase":"P2"}\n');
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "code and state");
    put(wt, storyPath, "finishing\n");
    run(wt, "add", "-A");
    run(wt, "commit", "-q", "-m", "finishing");
    put(repo, "b.txt", "main\n");
    run(repo, "add", "-A");
    run(repo, "commit", "-q", "-m", "main moves");
    const r = rewriteStoryFiles(wt, "w", realGit);
    assert.ok(r.ok, r.out);
    assert.equal(run(wt, "log", "--format=%H", "main..run/w", "--", storyPath, statePath), "");
    assert.equal(run(wt, "log", "--format=%s", "main..run/w"), "code and state");
    assert.equal(run(wt, "show", "run/w:a.txt"), "2");
    assert.equal(run(wt, "show", `run/w:${storyPath}`), "todo");
    assert.equal(realGit(wt, "cat-file", "-e", `run/w:${statePath}`).ok, false);
    assert.equal(run(wt, "status", "--porcelain"), "");
    assert.equal(run(wt, "for-each-ref", "refs/original"), "");
  });
});
