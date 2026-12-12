// The landing of a story run in the cloud (`landStory`, `landByHand`), by the watcher or by hand, on a seeded store:
// the merge of the run the story's record holds, the push of `main`, the landing lock, each step as one event of the
// store, the copy of the branch's tip a landing by hand makes first, and the branch's run-state folder kept off `main`;
// and `--land` of a story a session build claimed: its cost, its retro gate and pack, and its journal as `session`.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import type { StoryState } from "./backlog.ts";
import type { Cloud, StoryRecord } from "./backlog-record.ts";
import { branchFileText } from "./backlog-store-branch.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedSessionBuild, seedState } from "./backlog-store-seed.ts";
import { type MainCheckout, runCheckout } from "./checkouts.ts";
import { runLogFile, runRecordFile, phaseName, storyId } from "./plan-paths.ts";
import type { Life } from "./run-queue-life.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git as realGit, gitRaw as realGitRaw } from "./git-run.ts";
import { parseSettingsValue } from "./run-queue-settings.ts";
import { cloudOf, cloudViews } from "./run-story-cloud.ts";
import { landByHand, landStory, removeRunState, type WatchDeps } from "./run-story-land.ts";
import { claimOf } from "./run-story-claim.ts";
import { sessionBuildSpentEntry } from "./run-story-cost.ts";
import { landingLive, landingLockPath, writeWatcherPid } from "./run-story-record.ts";
import { type Known, lone, PHASES, put, RETRO, watchFakes, type WatchWorld } from "./run-story-watch-fakes.ts";
import { watchStory } from "./run-story-watch.ts";
import { LANDING_SETTINGS } from "../run-story.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { phaseStep } from "./backlog-schemas.ts";

describe("run-story landing", () => {
  let root: MainCheckout;
  let known: Known = new Map();

  // Story `w`, launched and fired: in the cloud, with no tip of its branch copied yet.
  beforeEach(() => {
    root = tempCheckout("run-story-land-");
    known = new Map();
    put(root, known, [lone("w")]);
    seedCloud(root, "w");
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  /** Story `w`'s record as its session's store holds it on the branch: `state` at `status`. */
  const onBranch = (state: StoryState, status: Life["status"] = "finishing"): StoryRecord => ({ life: { ...state, status } as Life, priority: null, skipRetro: false, created: null, staged: {} });

  /**
   * `w` with `git show` of the branch's record file answered per tip, from `records`: a record as the text a session's
   * store writes there, or a text as it stands; a tip not listed holds no record file.
   */
  const serving = (w: WatchWorld, records: Record<string, StoryRecord | string>): WatchWorld => {
    const file = relative(root, runRecordFile(root, "w"));
    const answer = (git: WatchDeps["git"]): WatchDeps["git"] => (cwd, ...args) => {
      const shown = args[0] === "show" ? /^([^:]+):(.+)$/.exec(args[1] ?? "") : null;
      if (!shown || shown[2] !== file) return git(cwd, ...args);
      w.gitCalls.push(args);
      const record = records[shown[1]!];
      if (record === undefined) return { ok: false, out: `fatal: path '${file}' does not exist in '${shown[1]}'`, reason: "other" };
      return { ok: true, out: typeof record === "string" ? record : branchFileText("w", record) };
    };
    w.deps.git = mock.fn(answer(w.deps.git));
    w.deps.gitRaw = mock.fn(answer(w.deps.gitRaw));
    return w;
  };

  /** Story `w` in the cloud with its record as a watcher's copy of tip `aaa` left it: `state` at `status`. */
  const copied = (state: StoryState = RETRO, status: Life["status"] = "finishing", cloud: Partial<Cloud> = {}): void => {
    seedCloud(root, "w", { tip: "aaa", copied: "2026-12-07T11:00:00.000Z", ...cloud });
    seedState(root, "w", state, status);
  };

  /**
   * `w` with git answering what a landing confirms a begun step from, as a real repo would: `merge-base --is-ancestor`
   * holds only for a commit in `inMain`, and `ls-remote` of `origin`'s `main` and `run/w` answers from `origin`, a
   * branch it leaves out being one `origin` lacks. The fake's `main` names the commit `main`.
   */
  const confirming = (w: WatchWorld, inMain: string[], origin: { main?: string; run?: string } = {}): WatchWorld => {
    const answer = (git: WatchDeps["git"]): WatchDeps["git"] => (cwd, ...args) => {
      if (args[0] === "merge-base" && args[1] === "--is-ancestor") {
        w.gitCalls.push(args);
        return inMain.includes(args[2]!) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      }
      const ref = args[0] === "ls-remote" ? args[2] : undefined;
      if (ref !== "refs/heads/main" && ref !== "refs/heads/run/w") return git(cwd, ...args);
      w.gitCalls.push(args);
      const head = ref === "refs/heads/main" ? origin.main : origin.run;
      return { ok: true, out: head === undefined ? "" : `${head}\t${ref}` };
    };
    w.deps.git = mock.fn(answer(w.deps.git));
    w.deps.gitRaw = mock.fn(answer(w.deps.gitRaw));
    return w;
  };

  /** The store's events from the `from`-th on: who sent each, its kind, and the step of a landing's or a begun one's. */
  const events = (from = 0): (string | null)[][] =>
    storeFor(root)
      .events()
      .slice(from)
      .map((e) => [e.by, e.command.kind, e.command.kind === "cloud-landing" || e.command.kind === "cloud-landing-begun" ? e.command.step : null]);
  const count = (): number => storeFor(root).events().length;
  const pushes = (w: WatchWorld): string[] => w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
  const seenStep = () => cloudViews(root).find((v) => v.id === "w")?.seen?.step;

  it("lands at finishing with the retro recorded: merge, push main, delete the branch, out of the cloud, exit 0", async () => {
    // seen.step: null while running, retro at finishing with the retro unrecorded, optimize once it is.
    const steps: (string | null | undefined)[] = [];
    const record = () => void steps.push(seenStep());
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      ccc: { tip: "ccc", status: "finishing" as const, state: { phase: "P2", spent: [{ step: phaseStep(phaseName("1")), points: 2 }] } },
      bbb: { tip: "bbb", status: "finishing" as const, state: RETRO },
    };
    const records = { aaa: onBranch(branches.aaa.state, "running"), ccc: onBranch(branches.ccc.state), bbb: onBranch(RETRO) };
    const w = serving(watchFakes({ tips: ["aaa", "ccc", "bbb"], branches, ends: 5, onPause: record, mergeFn: async () => record() }), records);
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "retro", "optimize"]);
    assert.equal(w.merged.length, 1);
    assert.equal(w.merged[0]!.life.status, "finishing");
    assert.deepEqual(w.merged[0]!.life.spent, RETRO.spent);
    assert.deepEqual(w.worktrees, ["w bbb"], "the run worktree is made from the tip the record copied");
    assert.deepEqual(pushes(w), ["push origin main", "push origin --delete run/w"]);
    assert.equal(cloudOf(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("lands at finishing with a skipped retro recorded: seen.step reads merge, and the merge gets the skipped entry", async () => {
    // A skipped retro entry has no exit: the runner's merge runs no retro agent and no optimize for it.
    const skipped: StoryState = { phase: "P2", spent: [{ step: phaseStep(phaseName("1")), points: 2 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] };
    const steps: (string | null | undefined)[] = [];
    const record = () => void steps.push(seenStep());
    const branches = {
      aaa: { tip: "aaa", status: "running" as const, state: { phases: PHASES, phase: "P2" } },
      bbb: { tip: "bbb", status: "finishing" as const, state: skipped },
    };
    const records = { aaa: onBranch(branches.aaa.state, "running"), bbb: onBranch(skipped) };
    const w = serving(watchFakes({ tips: ["aaa", "bbb"], branches, ends: 5, onPause: record, mergeFn: async () => record() }), records);
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual(steps, [null, "merge"]);
    assert.equal(w.merged.length, 1);
    assert.deepEqual(w.merged[0]!.life.spent, skipped.spent);
    assert.ok(!w.merged[0]!.life.spent!.some((e) => e.step === "optimize" || e.exit !== undefined));
    assert.deepEqual(pushes(w), ["push origin main", "push origin --delete run/w"]);
    assert.equal(cloudOf(root, "w"), null);
    noMainRewrite(w.gitCalls);
  });

  it("lands the run its record holds, never reading the branch, and each landing step adds one event", async () => {
    copied();
    // The session pushed bbb after the copy of aaa: the landing merges aaa, the run the record checked.
    const w = watchFakes({ tips: ["bbb"], branches: {} });
    const before = count();
    assert.equal(await landStory(root, "w", w.deps), 0);
    assert.deepEqual(w.merged.map((run) => [run.id, run.life.status, run.life.spent]), [["w", "finishing", RETRO.spent]]);
    assert.deepEqual(w.worktrees, ["w aaa"]);
    assert.deepEqual(pushes(w), ["push origin main", "push origin --delete run/w"]);
    assert.ok(!w.gitCalls.some((a) => a[0] === "fetch" || a[0] === "show"), "the run is the record's");
    assert.deepEqual(events(before), [
      ["watcher", "cloud-landing-begun", "merged"],
      ["watcher", "cloud-landing", "merged"],
      ["watcher", "cloud-landing-begun", "pushed"],
      ["watcher", "cloud-landing", "pushed"],
      ["watcher", "cloud-landing-begun", "branch-deleted"],
      ["watcher", "cloud-landing", "branch-deleted"],
      ["watcher", "cloud-ended", null],
    ]);
    assert.equal(cloudOf(root, "w"), null);
    assert.ok(w.lines.some((l) => /^watch: w landing run\/w at aaa$/.test(l)));
    noMainRewrite(w.gitCalls);
  });

  it("refuses to land a record that holds no copied tip, and merges nothing", async () => {
    copied(RETRO, "finishing", { tip: undefined });
    const w = watchFakes({ tips: ["bbb"], branches: {} });
    assert.equal(await landStory(root, "w", w.deps), 2);
    assert.deepEqual([w.merged, w.worktrees], [[], []]);
    assert.ok(w.lines.some((l) => /^watch: w not landed: its record holds no copied tip of run\/w; a copy of the branch comes first$/.test(l)), w.lines.join("\n"));
    assert.equal(cloudOf(root, "w")?.stop, undefined);
  });

  it("--land logs the session's log lines new since the tip the record copied, as the watcher does", async () => {
    copied({ phases: PHASES, phase: "P2" }, "running");
    const spent = [{ id: "runner-1", step: phaseStep(phaseName("1")), points: 2 }, { id: "runner-2", step: "retro" as const, points: 1 }];
    const files = { aaa: { log: "one\ntwo\n" }, bbb: { record: branchFileText("w", onBranch({ phase: "P2", spent })), log: "two\nthree\n" } };
    const w = watchFakes({ tips: ["bbb"], branches: {}, files });
    assert.equal(await landByHand(root, "w", w.deps), 0);
    const cloud = w.lines.filter((l) => l.startsWith("watch: w cloud: "));
    assert.deepEqual(cloud, ["watch: w cloud: three"], w.lines.join("\n"));
  });

  it("exits 3 on a failed landing, a merge that stops or a refused push of main, keeping the story in the cloud", async () => {
    const stops = async () => "the full verify failed after the rebase onto main";
    for (const [o, reason, sent] of [
      [{ mergeFn: stops }, /the full verify failed/, [["watcher", "cloud-landing-begun", "merged"], ["watcher", "cloud-stopped", null]]],
      [
        { pushFails: true },
        /git push origin main refused; the merge stays on the local main/,
        [["watcher", "cloud-landing-begun", "merged"], ["watcher", "cloud-landing", "merged"], ["watcher", "cloud-landing-begun", "pushed"], ["watcher", "cloud-stopped", null]],
      ],
    ] as const) {
      copied();
      const w = watchFakes({ tips: ["aaa"], branches: {}, ...o });
      const before = count();
      assert.equal(await landStory(root, "w", w.deps), 3);
      assert.match(cloudOf(root, "w")?.stop ?? "", reason);
      assert.deepEqual(events(before), sent);
      assert.ok(w.lines.some((l) => /^watch: w landing STOPPED: .*; session https:\/\/claude\.ai\/code\/session_w$/.test(l)));
      assert.ok(!w.gitCalls.some((a) => a.includes("--delete")));
      noMainRewrite(w.gitCalls);
    }
  });

  it("--land refuses a record that is not at finishing, one with a stop, and a story that is not in the cloud", async () => {
    const refused = async (line: RegExp): Promise<void> => {
      const w = watchFakes({ tips: ["aaa"], branches: {} });
      const before = count();
      assert.equal(await landStory(root, "w", w.deps), 2);
      assert.deepEqual([w.merged, w.worktrees, pushes(w)], [[], [], []]);
      assert.ok(w.lines.some((l) => line.test(l)), w.lines.join("\n"));
      assert.equal(count(), before, "nothing recorded");
    };
    copied({ phases: PHASES, phase: "P2" }, "running");
    await refused(/^watch: w not landed: its record says running, not finishing$/);
    assert.ok(cloudOf(root, "w"));
    copied({ ...RETRO, stop: { reason: "the retro failed", at: "2026-12-07T10:30:00.000Z" } });
    await refused(/^watch: w not landed: its record has a stop: the retro failed$/);
    assert.equal(cloudOf(root, "w")?.stop, undefined);
    seedCloud(root, "w", null);
    await refused(/^watch: w not landed: the story is not in the cloud$/);
  });

  it("--land refuses while the pid file names a live watcher, and lands once it names a dead one", async () => {
    copied();
    const records = { aaa: onBranch(RETRO) };
    writeWatcherPid(root, "w", process.pid);
    const live = serving(watchFakes({ tips: ["aaa"], branches: {} }), records);
    assert.equal(await landByHand(root, "w", live.deps), 2);
    assert.equal(live.merged.length, 0);
    assert.deepEqual([live.worktrees, live.gitCalls], [[], []]);
    assert.ok(live.lines.some((l) => new RegExp(`its watcher, pid ${process.pid}, is alive and lands it`).test(l)));
    assert.equal(cloudOf(root, "w")?.stop, undefined);
    writeWatcherPid(root, "w", 2 ** 22 + 1);
    const dead = serving(watchFakes({ tips: ["aaa"], branches: {} }), records);
    const before = count();
    assert.equal(await landByHand(root, "w", dead.deps), 0);
    assert.equal(dead.merged.length, 1);
    assert.ok(!events(before).some(([, kind]) => kind === "cloud-copied"), "tip aaa is in the record already: not copied again");
    assert.equal(cloudOf(root, "w"), null);
  });

  it("--land copies the branch's tip into the record first, and stops on a tip with no record file a runner can read", async () => {
    const running: StoryState = { phases: PHASES, phase: "P2" };
    const spent = [{ id: "runner-1", step: phaseStep(phaseName("1")), points: 2 }, { id: "runner-2", step: "retro" as const, points: 1 }];
    copied(running, "running");
    const w = serving(watchFakes({ tips: ["bbb"], branches: {} }), { bbb: onBranch({ phase: "P2", spent }) });
    const before = count();
    assert.equal(await landByHand(root, "w", w.deps), 0);
    assert.deepEqual(w.merged.map((run) => [run.life.status, run.life.spent]), [["finishing", spent]]);
    const landed = ["watcher cloud-landing-begun", "watcher cloud-landing"];
    assert.deepEqual(events(before).map(([by, kind]) => `${by} ${kind}`), ["watcher cloud-copied", ...landed, ...landed, ...landed, "watcher cloud-ended"]);
    assert.ok(w.lines.some((l) => /^watch: w copied origin\/run\/w at bbb: finishing$/.test(l)));
    // A tip whose record file is no branch file, and one with no record file: a stop, and the record stays as it was.
    for (const [tip, records, reason] of [
      ["ccc", { ccc: "{}" }, /^origin\/run\/w at ccc: /],
      ["ddd", {}, /^origin\/run\/w has no docs\/plans\/run-state\/w\/record\.json: /],
    ] as const) {
      copied(running, "running");
      const bad = serving(watchFakes({ tips: [tip], branches: {} }), records);
      assert.equal(await landByHand(root, "w", bad.deps), 3);
      assert.match(cloudOf(root, "w")?.stop ?? "", reason);
      assert.deepEqual([storeFor(root).story(storyId("w"))!.life.status, cloudOf(root, "w")?.tip, bad.merged, bad.worktrees], ["running", "aaa", [], []]);
    }
    // A branch that does not fetch: not landed, and no stop, since a later fetch may mend it.
    copied(running, "running");
    const off = serving(watchFakes({ tips: ["bbb"], branches: {} }), {});
    const { git } = off.deps;
    off.deps.git = (cwd, ...args) => (args[0] === "fetch" ? { ok: false, out: "could not resolve host", reason: "other" } : git(cwd, ...args));
    assert.equal(await landByHand(root, "w", off.deps), 2);
    assert.ok(off.lines.some((l) => /^watch: w not landed: git fetch origin run\/w failed: could not resolve host$/.test(l)));
    assert.equal(cloudOf(root, "w")?.stop, undefined);
  });

  it("keeps a spent entry the landing's merge added as watcher in the record after a later copy of the branch", async () => {
    const session = [{ id: "runner-1", step: phaseStep(phaseName("1")), points: 2 }, { id: "runner-2", step: "retro" as const, points: 1 }];
    const optimize = { step: "optimize" as const, points: 1 };
    copied({ phase: "P2", spent: session });
    // The landing's merge records usage of its own, as the runner's does, and then stops.
    const first = watchFakes({
      tips: ["aaa"],
      branches: {},
      mergeFn: async () => {
        assert.equal(storeFor(root).apply({ kind: "spend-recorded", id: "w", spent: optimize }, "watcher").ok, true);
        return "the full verify failed after the rebase onto main";
      },
    });
    assert.equal(await landStory(root, "w", first.deps), 3);
    assert.deepEqual(storeFor(root).story(storyId("w"))!.life.spent, [...session, { id: "watcher-1", ...optimize }]);
    // The session, fired again, pushed a tip with an entry of its own: the copy keeps the watcher's after the branch's.
    const branch = [...session, { id: "runner-3", step: "retro" as const, points: 2 }];
    // The merge begun before stopped: main does not hold the tip it began with, so this landing merges.
    const again = confirming(serving(watchFakes({ tips: ["bbb"], branches: {} }), { bbb: onBranch({ phase: "P2", spent: branch }) }), []);
    assert.equal(await landByHand(root, "w", again.deps), 0);
    assert.deepEqual(again.merged[0]!.life.spent, [...branch, { id: "watcher-1", ...optimize }]);
    assert.deepEqual(storeFor(root).story(storyId("w"))!.life.spent, [...branch, { id: "watcher-1", ...optimize }]);
  });

  it("bug H: lands once when a hand --land and a watcher land at once: the second refuses on the landing lock", async () => {
    copied();
    const branches = { aaa: { tip: "aaa", status: "finishing" as const, state: RETRO } };
    const records = { aaa: onBranch(RETRO) };
    const stops = async () => "the rebase onto main needs the user";
    const watcher = serving(watchFakes({ tips: ["aaa"], branches, mergeFn: stops, ends: 5, pid: 2 ** 22 + 3 }), records);
    let watched: number | null = null;
    const hand = serving(watchFakes({ tips: ["aaa"], branches, pid: process.pid, mergeFn: async () => void (watched = await watchStory(root, "w", watcher.deps)) }), records);
    assert.equal(await landByHand(root, "w", hand.deps), 0);
    assert.equal(watched, 2);
    assert.deepEqual([hand.merged.length, watcher.merged.length, watcher.worktrees], [1, 0, []]);
    assert.ok(watcher.lines.some((l) => new RegExp(`w not landed: a landing of it is under way, pid ${process.pid} since 2026-12-07T12:00:00.000Z`).test(l)));
    assert.equal(cloudOf(root, "w"), null);
    assert.equal(landingLive(root, "w"), false, "the lock is released");
  });

  it("bug H: a second landing during the first's merge refuses on the landing lock, and records nothing", async () => {
    copied();
    const second = watchFakes({ tips: ["aaa"], branches: {}, pid: 2 ** 22 + 3 });
    let code: number | null = null;
    let sent: (string | null)[][] = [];
    const first = watchFakes({
      tips: ["aaa"],
      branches: {},
      pid: process.pid,
      mergeFn: async () => {
        const before = count();
        code = await landStory(root, "w", second.deps);
        sent = events(before);
      },
    });
    assert.equal(await landStory(root, "w", first.deps), 0);
    assert.deepEqual([code, sent], [2, []]);
    assert.deepEqual([first.merged.length, second.merged.length, second.worktrees, pushes(second)], [1, 0, [], []]);
    assert.ok(second.lines.some((l) => new RegExp(`w not landed: a landing of it is under way, pid ${process.pid} since 2026-12-07T12:00:00.000Z`).test(l)));
    assert.equal(cloudOf(root, "w"), null);
    assert.equal(landingLive(root, "w"), false, "the lock is released");
  });

  it("bug H: takes over a landing lock whose pid is dead, and releases the lock after a failed landing", async () => {
    copied();
    mkdirSync(join(landingLockPath(root, "w"), ".."), { recursive: true });
    writeFileSync(landingLockPath(root, "w"), `${2 ** 22 + 1}\nsince 2026-12-07T08:00:00.000Z\n`);
    const w = watchFakes({ tips: ["aaa"], branches: {}, pushFails: true, pid: process.pid });
    assert.equal(await landStory(root, "w", w.deps), 3);
    assert.equal(w.merged.length, 1);
    assert.ok(w.lines.some((l) => new RegExp(`took over the landing lock of pid ${2 ** 22 + 1}, which is not alive`).test(l)));
    assert.equal(existsSync(landingLockPath(root, "w")), false);
  });

  it("bug I: goes on after the merge when a landing's push of main was refused or main already holds the merge", async () => {
    copied();
    const first = watchFakes({ tips: ["aaa"], branches: {}, pushFails: true });
    assert.equal(await landStory(root, "w", first.deps), 3);
    assert.equal(first.merged.length, 1);
    assert.equal(cloudOf(root, "w")?.landing, "merged");
    assert.equal(cloudOf(root, "w")?.landingBegun?.step, "pushed");
    // The push begun before was refused: origin's main does not hold main, so this landing pushes again.
    const retry = confirming(watchFakes({ tips: ["aaa"], branches: {} }), [], { main: "older", run: "aaa" });
    const before = count();
    assert.equal(await landStory(root, "w", retry.deps), 0);
    assert.deepEqual([retry.merged, retry.worktrees], [[], []]);
    assert.deepEqual(pushes(retry), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual(events(before), [
      ["watcher", "cloud-landing-begun", "pushed"],
      ["watcher", "cloud-landing", "pushed"],
      ["watcher", "cloud-landing-begun", "branch-deleted"],
      ["watcher", "cloud-landing", "branch-deleted"],
      ["watcher", "cloud-ended", null],
    ]);
    assert.equal(cloudOf(root, "w"), null);
    // A landing that died between the merge and its record: no step recorded, but the store says done. The branch's
    // tip, one the record has not copied, is not copied over it: its `finishing` would undo the `done`.
    put(root, known, [lone("w", { status: "done" })]);
    seedCloud(root, "w", { tip: "aaa", copied: "2026-12-07T11:00:00.000Z" });
    const died = serving(watchFakes({ tips: ["bbb"], branches: {} }), { bbb: onBranch(RETRO) });
    assert.equal(await landByHand(root, "w", died.deps), 0);
    assert.deepEqual([died.merged, died.worktrees], [[], []]);
    // Only `main` and the tip are read for the steps begun; nothing is fetched or shown.
    assert.deepEqual(died.gitCalls.filter((a) => a[0] !== "rev-parse").map((a) => a.join(" ")), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual([storeFor(root).story(storyId("w"))!.life.status, cloudOf(root, "w")], ["done", null]);
    // Pushed before: only the branch is deleted.
    seedCloud(root, "w", { tip: "aaa", landing: "pushed" });
    const pushed = watchFakes({ tips: ["aaa"], branches: {} });
    assert.equal(await landStory(root, "w", pushed.deps), 0);
    assert.deepEqual(pushes(pushed), ["push origin --delete run/w"]);
    assert.equal(cloudOf(root, "w"), null);
  });

  it("a landing stopped after the merge resumes without merging again: the record holds the begun step's ids", async () => {
    copied();
    // The merge lands on main, and the landing dies before it records the step done.
    const first = watchFakes({
      tips: ["aaa"],
      branches: {},
      mergeFn: async () => {
        throw new Error("the landing was killed");
      },
    });
    assert.equal(await landStory(root, "w", first.deps), 3);
    assert.equal(first.merged.length, 1);
    const cloud = cloudOf(root, "w")!;
    assert.equal(cloud.landing, undefined);
    assert.deepEqual(cloud.landingBegun, { step: "merged", main: "main", tip: "aaa", at: "2026-12-07T12:00:00.000Z" });
    // Main holds the tip the merge began with: the step is done, and the landing goes on after it.
    const retry = confirming(watchFakes({ tips: ["aaa"], branches: {} }), ["aaa"]);
    const before = count();
    assert.equal(await landStory(root, "w", retry.deps), 0);
    assert.deepEqual([retry.merged, retry.worktrees], [[], []]);
    assert.ok(retry.gitCalls.some((a) => a.join(" ") === "merge-base --is-ancestor aaa main"));
    assert.deepEqual(pushes(retry), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual(events(before).slice(0, 2), [["watcher", "cloud-landing", "merged"], ["watcher", "cloud-landing-begun", "pushed"]]);
    assert.equal(cloudOf(root, "w"), null);
  });

  it("a landing whose push of main or delete of the branch was begun confirms it from origin, and does not run it again", async () => {
    copied(RETRO, "finishing", { landing: "merged", landingBegun: { step: "pushed", main: "main", tip: "aaa", at: "2026-12-07T11:30:00.000Z" } });
    const pushed = confirming(watchFakes({ tips: ["aaa"], branches: {} }), [], { main: "main", run: "aaa" });
    assert.equal(await landStory(root, "w", pushed.deps), 0);
    assert.deepEqual(pushes(pushed), ["push origin --delete run/w"]);
    copied(RETRO, "finishing", { landing: "pushed", landingBegun: { step: "branch-deleted", main: "main", tip: "aaa", at: "2026-12-07T11:30:00.000Z" } });
    const deleted = confirming(watchFakes({ tips: ["aaa"], branches: {} }), []);
    assert.equal(await landStory(root, "w", deleted.deps), 0);
    assert.deepEqual(pushes(deleted), []);
    assert.equal(cloudOf(root, "w"), null);
  });

  it("bug O: gives the landing's merge settings the store's schema takes, one story as their limit", () => {
    assert.deepEqual(parseSettingsValue(LANDING_SETTINGS), LANDING_SETTINGS);
    assert.equal(LANDING_SETTINGS.stories, 1);
  });

  it("lands a branch that holds the run's record file and log, in a real repo: the merged tree holds neither", async () => {
    const side = mkdtempSync(join(tmpdir(), "run-story-land-side-"));
    const run = (cwd: string, ...args: string[]): string => {
      const r = realGit(cwd, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
      return r.out;
    };
    const write = (file: string, text: string): void => {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    };
    const commit = (message: string): void => {
      run(root, "add", "--", "a.txt", "b.txt", "docs");
      run(root, "commit", "-q", "-m", message);
    };
    const files = (ref: string): string[] => run(root, "ls-tree", "-r", "--name-only", ref).split("\n");
    const record = relative(root, runRecordFile(root, "w"));
    const log = relative(root, runLogFile(root, "w"));
    try {
      // The main checkout, with a bare `origin`; the story's file is on `main`, as `put` wrote it.
      const origin = join(side, "origin.git");
      const wt = join(side, "wt");
      run(side, "init", "-q", "--bare", "-b", "main", origin);
      run(root, "init", "-q", "-b", "main");
      for (const [key, value] of [["user.name", "t"], ["user.email", "t@example.com"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) run(root, "config", key, value);
      run(root, "remote", "add", "origin", origin);
      write(join(root, "a.txt"), "1\n");
      write(join(root, "b.txt"), "1\n");
      commit("main");
      run(root, "push", "-q", "origin", "main");
      // The session's branch: its work, with the record file and the log in the run-state folder, pushed to `origin`.
      run(root, "checkout", "-q", "-b", "run/w");
      write(join(root, "a.txt"), "2\n");
      write(join(root, record), branchFileText("w", onBranch(RETRO)));
      write(join(root, log), "10:01 phase P1 started\n");
      commit("the session's work, its record and its log");
      run(root, "push", "-q", "origin", "run/w");
      run(root, "checkout", "-q", "main");
      run(root, "branch", "-q", "-D", "run/w");
      write(join(root, "b.txt"), "2\n");
      commit("main moves");
      const tip = run(root, "rev-parse", "origin/run/w");
      assert.deepEqual([files(tip).includes(record), files(tip).includes(log)], [true, true], "the branch holds both");

      const w = watchFakes({ tips: [], branches: {} });
      const deps: WatchDeps = {
        ...w.deps,
        git: realGit,
        gitRaw: realGitRaw,
        makeWorktree: (id, start) => realGit(root, "worktree", "add", "-q", "-b", `run/${id}`, wt, start),
        worktree: () => runCheckout(wt),
        merge: async (story) => {
          w.merged.push(story);
          run(root, "merge", "-q", "--no-ff", "--no-edit", "-m", "w: merge run/w", "run/w");
          return null;
        },
      };
      assert.equal(await landByHand(root, "w", deps), 0, w.lines.join("\n"));
      assert.deepEqual(w.merged.map((r) => [r.life.status, r.life.spent]), [["finishing", RETRO.spent]], "the run copied from the branch's record file");
      assert.deepEqual(files("main").filter((f) => !f.startsWith("docs/backlog/")), ["a.txt", "b.txt"]);
      assert.deepEqual([run(root, "show", "main:a.txt"), run(root, "show", "main:b.txt")], ["2", "2"]);
      assert.ok(w.lines.some((l) => l === `watch: w removed ${dirname(record)} from run/w`), w.lines.join("\n"));
      assert.equal(run(origin, "rev-parse", "main"), run(root, "rev-parse", "main"), "main pushed");
      assert.equal(realGit(origin, "rev-parse", "--verify", "--quiet", "refs/heads/run/w").ok, false, "the branch deleted on origin");
      assert.equal(cloudOf(root, "w"), null);
    } finally {
      rmSync(side, { recursive: true, force: true });
    }
  });

  it("removes the run-state folder from the branch in one commit of it alone, and commits nothing when none is tracked", () => {
    const wt = runCheckout("/wt");
    const dir = "docs/plans/run-state/w";
    const tracked = mockGit({ "ls-files": `${dir}/record.json\n${dir}/cloud.log\n`, rm: "", commit: "" });
    assert.deepEqual(removeRunState(wt, "w", tracked), { ok: true, out: `removed ${dir} from run/w` });
    assert.deepEqual(gitCalls(tracked), [`ls-files -- ${dir}`, `rm -r -q -- ${dir}`, `commit -q -m w: the run's record and log removed before the merge -- ${dir}`]);
    const none = mockGit({ "ls-files": "" });
    assert.deepEqual(removeRunState(wt, "w", none), { ok: true, out: "run/w holds no run-state folder" });
    assert.deepEqual(gitCalls(none), [`ls-files -- ${dir}`]);
    const refused = mockGit({ "ls-files": `${dir}/record.json\n`, rm: gitFail("locked", "busy") });
    assert.deepEqual(removeRunState(wt, "w", refused), { ok: false, out: `git rm of ${dir} on run/w refused: locked`, reason: "busy" });
  });

  describe("--land of a story a session build claimed", () => {
    /** The run worktree of the claim, under the temp checkout. */
    const wt = () => join(root, ".claude", "worktrees", "w");

    // Story `w` claimed by a session build, running its one phase, and in no cloud.
    beforeEach(() => {
      seedCloud(root, "w", null);
      seedState(root, "w", { phases: [phaseName("1")], phase: "1" }, "running");
      seedSessionBuild(root, "w");
    });

    type Here = WatchWorld & { costs: number; packs: string[]; backups: number; writers: string[] };

    /**
     * `watchFakes` for a claimed story: its merge does as the runner's would (`done`, sent as `session`, and the retro
     * pack folded to `main` when the worktree has one), `cost` sends the build's `session-spent` entry, `retroPack`
     * writes the pack in the run worktree, and `backup` counts its calls. `origin` has no `run/w` unless `tips` says.
     */
    const claimFakes = (o: Partial<Parameters<typeof watchFakes>[0]> = {}): Here => {
      const rel = join("tmp", "state", "full-runs", "w-retro-pack.md");
      const w = watchFakes({
        tips: [null],
        branches: {},
        ...o,
        mergeFn: async (run) => {
          await o.mergeFn?.(run);
          if (existsSync(join(wt(), rel))) writePack(join(root, rel));
          const sent = storeFor(root).apply({ kind: "done", id: "w" }, "session");
          assert.ok(sent.ok, sent.ok ? "" : sent.refusal);
        },
      });
      const world: Here = { ...w, costs: 0, packs: [], backups: 0, writers: [] };
      const merge = w.deps.merge;
      w.deps.merge = (run, writer) => {
        world.writers.push(writer);
        return merge(run, writer);
      };
      w.deps.worktree = () => runCheckout(wt());
      w.deps.session = {
        cost: (at, id) => {
          world.costs++;
          const spent = sessionBuildSpentEntry(storeFor(at).story(storyId(id))!.life.spent ?? [], { reading: null }, null, 2);
          const sent = storeFor(at).apply({ kind: "session-spent", id, spent }, "session");
          assert.ok(sent.ok, sent.ok ? "" : sent.refusal);
        },
        skipRetro: () => false,
        retroPack: async (id, cwd) => {
          world.packs.push(id);
          writePack(join(cwd, rel));
          return rel;
        },
        backup: () => {
          world.backups++;
          return null;
        },
      };
      return world;
    };
    const writePack = (file: string): void => {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "# pack\n");
    };
    const sessionEvents = (from = 0): string[] =>
      storeFor(root)
        .events()
        .slice(from)
        .map((e) => `${e.by} ${e.command.kind}${"step" in e.command ? ` ${e.command.step}` : ""}`);
    const life = () => storeFor(root).story(storyId("w"))!.life;

    it("lands a claim: its cost once, the merge as session from the journal's rebase, main pushed, the claim dropped, backed up", async () => {
      const w = claimFakes();
      const before = count();
      assert.equal(await landByHand(root, "w", w.deps), 0);
      assert.deepEqual(sessionEvents(before), [
        "session session-spent",
        "session finishing",
        "session step-begun rebase",
        "session session-landing-begun merged",
        "session done",
        "session session-landing merged",
        "session session-landing-begun pushed",
        "session session-landing pushed",
        "session session-landing branch-deleted",
        "session session-ended",
      ]);
      assert.deepEqual([w.costs, w.merged.length, w.writers, w.worktrees, w.backups], [1, 1, ["session"], [], 1]);
      // No cloud branch: nothing is fetched or copied, and origin has no run/w to delete.
      assert.deepEqual(pushes(w), ["push origin main"]);
      assert.ok(!w.gitCalls.some((a) => a[0] === "fetch" || a[0] === "show"));
      assert.deepEqual([life().status, claimOf(root, "w")], ["done", null]);
      assert.ok(w.lines.some((l) => l.includes("retro skipped by the retro gate (done in one phase, no incident)")));
      assert.deepEqual(w.packs, [], "the gate skips the retro: no pack");
    });

    it("deletes run/w on origin only when origin has it", async () => {
      const w = claimFakes({ tips: ["aaa"] });
      assert.equal(await landByHand(root, "w", w.deps), 0);
      assert.deepEqual(pushes(w), ["push origin main", "push origin --delete run/w"]);
    });

    it("records a failed landing as the claim's stop, keeps the claim, and a landing run again pushes without merging twice", async () => {
      const first = claimFakes({ pushFails: true });
      assert.equal(await landByHand(root, "w", first.deps), 3);
      const claim = claimOf(root, "w")!;
      assert.match(claim.stop ?? "", /^git push origin main refused; the merge stays on the local main/);
      assert.deepEqual([claim.landing, claim.landingBegun?.step, life().status], ["merged", "pushed", "done"]);
      const again = claimFakes();
      assert.equal(await landByHand(root, "w", again.deps), 0);
      assert.deepEqual([again.merged, again.costs], [[], 0]);
      assert.deepEqual(pushes(again), ["push origin main"]);
      assert.equal(claimOf(root, "w"), null);
    });

    it("records a merge that fails as the claim's stop, and a landing run again merges once more without a second cost", async () => {
      const first = claimFakes({
        mergeFn: async () => {
          throw new Error("the verify failed");
        },
      });
      assert.equal(await landByHand(root, "w", first.deps), 3);
      assert.equal(claimOf(root, "w")?.stop, "the merge failed: the verify failed");
      assert.deepEqual([life().status, first.costs], ["finishing", 1]);
      const again = claimFakes();
      assert.equal(await landByHand(root, "w", again.deps), 0);
      assert.deepEqual([again.merged.length, again.costs], [1, 0]);
      assert.equal((life().spent ?? []).filter((e) => e.sessionBuild === true).length, 1, "one spent entry for the build");
      assert.equal(claimOf(root, "w"), null);
    });

    it("writes the retro pack when the retro gate runs the retro, and names it once main holds it", async () => {
      // A build stopped once (`--session --stop` recorded its entry) and landed now: two session-build entries.
      const stopped = claimFakes();
      stopped.deps.session!.cost(root, "w");
      const w = claimFakes();
      assert.equal(await landByHand(root, "w", w.deps), 0);
      assert.deepEqual(w.packs, ["w"]);
      assert.ok(w.lines.some((l) => l.includes("the retro gate runs the retro (the session build was stopped and resumed)")));
      assert.ok(w.lines.some((l) => l.endsWith(`retro pack: ${join(root, "tmp", "state", "full-runs", "w-retro-pack.md")}`)));
    });
  });
});
