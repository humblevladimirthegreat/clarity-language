// The landing of a story run in the cloud (`landStory`, `landByHand`), by the watcher or by hand, on a seeded store:
// the merge of the run the story's record holds, the push of `main`, the landing lock, each step as one event of the
// store, the copy of the branch's tip a landing by hand makes first, and the branch's run-state folder kept off `main`;
// and `--land` of a story a session build claimed: its cost, its retro gate and pack, and its journal as `session`.
// Each landing is a scene of `git-scenes/run-story-land.ts` on real git, replayed.
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { StoryState } from "./backlog.ts";
import type { Cloud } from "./backlog-record.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedState } from "./backlog-store-seed.ts";
import { replay, replayAsync } from "./git-replay.ts";
import { BRANCH_SPENT, DEAD_PID, OPTIMIZE, PACK, RETRO_RAN, RUN_STATE_DIR, RUNNER_3, SCENES, SKIPPED } from "./git-scenes/run-story-land.ts";
import type { Life } from "./run-queue-life.ts";
import { parseSettingsValue } from "./run-queue-settings.ts";
import { cloudOf } from "./run-story-cloud.ts";
import { landStory } from "./run-story-land.ts";
import { LANDED_OPTIMIZE, lone, PHASES, put, RETRO, watchFakes, type WatchWorld } from "./run-story-watch-fakes.ts";
import { LANDING_SETTINGS } from "../run-story.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("run-story landing", () => {
  afterEach(() => forgetStore());

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };
  const pushes = (w: WatchWorld): string[] => w.gitCalls.filter((a) => a[0] === "push").map((a) => a.join(" "));
  const short = (tip: string | undefined): string => tip!.slice(0, 12);
  // A stop may run over several lines: git's refusal of a push does.
  const STOPPED = /^watch: w landing STOPPED: .*; session https:\/\/claude\.ai\/code\/session_w$/s;
  const REFUSED = /^git push origin main refused; the merge stays on the local main: remote: origin takes no pushes now\s+To .*\n ! \[remote rejected\] main -> main \(pre-receive hook declined\)/;

  it("lands at finishing with the retro recorded, then runs the plain optimize launcher, recorded in spent: exit 0", async () => {
    // seen.step: null while running, retro at finishing with the retro unrecorded, merge once it is: a cloud session runs no optimize.
    const { result: r, root } = await replayAsync(SCENES, "watches");
    assert.equal(r.code, 0, r.w.lines.join("\n"));
    assert.deepEqual(r.steps, [null, "retro", "merge"]);
    assert.deepEqual(r.w.merged.map((run) => [run.life.status, run.life.spent]), [["finishing", RETRO_RAN.spent]]);
    assert.deepEqual(r.w.worktrees, [`w ${r.tips["bbb"]}`], "the run worktree is made from the tip the record copied");
    assert.deepEqual(pushes(r.w), ["push origin main", "push origin --delete run/w"]);
    assert.equal(r.cloud, null);
    noMainRewrite(r.w.gitCalls);
    // Only once the landing has pushed main and taken the story out of the cloud.
    const landed = r.w.lines.findIndex((l) => l.startsWith("watch: w landed: "));
    assert.ok(landed >= 0 && r.w.lines.slice(landed + 1).join("\n") === "watch: w optimize started in the main checkout, log tmp/logs/queue/optimize-w.log\nwatch: w optimize exit 0, log tmp/logs/queue/optimize-w.log", r.w.lines.join("\n"));
    assert.deepEqual(r.w.optimizes, [`${root} ${join(root, "tmp", "logs", "queue", "optimize-w.log")} npm run -s optimize -- w`]);
    assert.deepEqual(r.spent!.at(-1), { ...LANDED_OPTIMIZE, id: "watcher-1" });
  });

  it("lands at finishing with a skipped retro recorded: seen.step reads merge, the merge gets the skipped entry, and no optimize runs", async () => {
    // A skipped retro entry has no exit: neither the runner's merge nor the watcher after it runs an optimize for it.
    const { result: r } = await replayAsync(SCENES, "watchesSkipped");
    assert.equal(r.code, 0, r.w.lines.join("\n"));
    assert.deepEqual(r.steps, [null, "merge"]);
    assert.deepEqual(r.w.merged.map((run) => run.life.spent), [SKIPPED.spent]);
    assert.ok(!r.w.merged[0]!.life.spent!.some((e) => e.step === "optimize" || e.exit !== undefined));
    assert.deepEqual(pushes(r.w), ["push origin main", "push origin --delete run/w"]);
    assert.equal(r.cloud, null);
    noMainRewrite(r.w.gitCalls);
    assert.deepEqual([r.w.optimizes, r.w.lines.at(-1)], [[], "watch: w no optimize: the retro gate skipped its retro (small: $3.10, no incident)"]);
    assert.ok(!r.spent!.some((e) => e.step === "optimize"));
  });

  it("lands the run its record holds, never reading the branch, and each landing step adds one event", async () => {
    // The session pushed bbb after the copy of aaa: the landing merges aaa, the run the record checked.
    const { result: r } = await replayAsync(SCENES, "landsCopied");
    assert.equal(r.code, 0, r.w.lines.join("\n"));
    assert.deepEqual(r.w.merged.map((run) => [run.id, run.life.status, run.life.spent]), [["w", "finishing", RETRO.spent]]);
    assert.deepEqual(r.w.worktrees, [`w ${r.tips["aaa"]}`]);
    assert.deepEqual(pushes(r.w), ["push origin main", "push origin --delete run/w"]);
    assert.ok(!r.w.gitCalls.some((a) => a[0] === "fetch" || a[0] === "show"), "the run is the record's");
    assert.deepEqual(r.events, [
      ["watcher", "cloud-landing-begun", "merged"],
      ["watcher", "cloud-landing", "merged"],
      ["watcher", "cloud-landing-begun", "pushed"],
      ["watcher", "cloud-landing", "pushed"],
      ["watcher", "cloud-landing-begun", "branch-deleted"],
      ["watcher", "cloud-landing", "branch-deleted"],
      ["watcher", "cloud-ended", null],
    ]);
    assert.equal(r.cloud, null);
    assert.ok(r.w.lines.includes(`watch: w landing run/w at ${short(r.tips["aaa"])}`), r.w.lines.join("\n"));
    noMainRewrite(r.w.gitCalls);
  });

  it("--land logs the session's log lines new since the tip the record copied, as the watcher does", async () => {
    const { result: r } = await replayAsync(SCENES, "logs");
    assert.equal(r.code, 0, r.w.lines.join("\n"));
    assert.deepEqual(r.w.lines.filter((l) => l.startsWith("watch: w cloud: ")), ["watch: w cloud: three"], r.w.lines.join("\n"));
  });

  it("exits 3 on a failed landing, a merge that stops or a push of main origin refuses, keeping the story in the cloud", async () => {
    const { result: stops } = await replayAsync(SCENES, "mergeStops");
    const { result: refused } = await replayAsync(SCENES, "pushRefused");
    const failed = (r: { code: number; w: WatchWorld; events: unknown[]; cloud: Cloud | null }, reason: RegExp, sent: unknown[]): void => {
      assert.equal(r.code, 3, r.w.lines.join("\n"));
      assert.match(r.cloud?.stop ?? "", reason);
      assert.deepEqual(r.events, sent);
      assert.ok(r.w.lines.some((l) => STOPPED.test(l)), r.w.lines.join("\n"));
      assert.ok(!r.w.gitCalls.some((a) => a.includes("--delete")));
      noMainRewrite(r.w.gitCalls);
    };
    failed(stops, /^the whole check failed after the rebase onto main$/, [["watcher", "cloud-landing-begun", "merged"], ["watcher", "cloud-stopped", null]]);
    const pushed = [["watcher", "cloud-landing-begun", "merged"], ["watcher", "cloud-landing", "merged"], ["watcher", "cloud-landing-begun", "pushed"], ["watcher", "cloud-stopped", null]];
    failed(refused.refused, REFUSED, pushed);
  });

  describe("refusals before any git", () => {
    // Story `w`, launched and fired, on a seeded store: no refusal reaches git, so no scene answers one.
    it("--land refuses a record that is not at finishing, one with a stop, one with no copied tip, and a story that is not in the cloud", async () => {
      const root = tempCheckout("run-story-land-");
      try {
        put(root, new Map(), [lone("w")]);
        const copied = (state: StoryState, status: Life["status"], cloud: Partial<Cloud> = {}): void => {
          seedCloud(root, "w", { tip: "aaa", copied: "2026-12-07T11:00:00.000Z", ...cloud });
          seedState(root, "w", state, status);
        };
        const refused = async (line: RegExp): Promise<void> => {
          const w = watchFakes({ tips: ["aaa"], branches: {} });
          const before = storeFor(root).events().length;
          assert.equal(await landStory(root, "w", w.deps), 2);
          assert.deepEqual([w.merged, w.worktrees, w.gitCalls], [[], [], []]);
          assert.ok(w.lines.some((l) => line.test(l)), w.lines.join("\n"));
          assert.equal(storeFor(root).events().length, before, "nothing recorded");
        };
        copied({ phases: PHASES, phase: "P2" }, "running");
        await refused(/^watch: w not landed: its record says running, not finishing$/);
        assert.ok(cloudOf(root, "w"));
        copied({ ...RETRO, stop: { reason: "the retro failed", at: "2026-12-07T10:30:00.000Z" } }, "finishing");
        await refused(/^watch: w not landed: its record has a stop: the retro failed$/);
        assert.equal(cloudOf(root, "w")?.stop, undefined);
        copied(RETRO, "finishing", { tip: undefined });
        await refused(/^watch: w not landed: its record holds no copied tip of run\/w; a copy of the branch comes first$/);
        assert.equal(cloudOf(root, "w")?.stop, undefined);
        seedCloud(root, "w", null);
        await refused(/^watch: w not landed: the story is not in the cloud$/);
      } finally {
        forgetStore(root);
        rmSync(root, { recursive: true, force: true });
      }
    });
  });

  it("--land refuses while the pid file names a live watcher, and lands once it names a dead one", async () => {
    const { result: r } = await replayAsync(SCENES, "liveWatcher");
    assert.equal(r.refused.code, 2);
    assert.deepEqual([r.refused.w.merged, r.refused.w.worktrees, r.refused.w.gitCalls], [[], [], []]);
    assert.ok(r.refused.w.lines.some((l) => l.includes(`its watcher, pid ${process.pid}, is alive and lands it`)), r.refused.w.lines.join("\n"));
    assert.equal(r.refused.stop, undefined);
    assert.equal(r.landed.code, 0, r.landed.w.lines.join("\n"));
    assert.equal(r.landed.w.merged.length, 1);
    assert.ok(!r.landed.events.some(([, kind]) => kind === "cloud-copied"), "tip aaa is in the record already: not copied again");
    assert.equal(r.landed.cloud, null);
  });

  it("--land copies the branch's tip into the record first, and stops on a tip with no record file a runner can read", async () => {
    const { result: r } = await replayAsync(SCENES, "copiesFirst");
    const { copy, tips } = r;
    assert.equal(copy.code, 0, copy.w.lines.join("\n"));
    assert.deepEqual(copy.w.merged.map((run) => [run.life.status, run.life.spent]), [["finishing", BRANCH_SPENT]]);
    const landed = ["watcher cloud-landing-begun", "watcher cloud-landing"];
    assert.deepEqual(copy.events.map(([by, kind]) => `${by} ${kind}`), ["watcher cloud-copied", ...landed, ...landed, ...landed, "watcher cloud-ended"]);
    assert.ok(copy.w.lines.includes(`watch: w copied origin/run/w at ${short(tips["bbb"])}: finishing`), copy.w.lines.join("\n"));
    // A tip whose record file is no branch file, and one with no record file: a stop, and the record stays as it was.
    for (const [bad, reason] of [
      [r.ccc, new RegExp(`^origin/run/w at ${short(tips["ccc"])}: docs/plans/run-state/w/record\\.json is not the story's record: `)],
      [r.ddd, new RegExp(`^origin/run/w has no docs/plans/run-state/w/record\\.json: fatal: path 'docs/plans/run-state/w/record\\.json' does not exist in '${tips["ddd"]}'$`)],
    ] as const) {
      assert.equal(bad.code, 3, bad.w.lines.join("\n"));
      assert.match(bad.stop ?? "", reason);
      assert.deepEqual([bad.status, bad.tip, bad.w.merged, bad.w.worktrees], ["running", tips["aaa"], [], []]);
    }
    // A branch that does not fetch: not landed, and no stop, since a later fetch may mend it.
    assert.equal(r.off.code, 2);
    assert.ok(r.off.w.lines.some((l) => /^watch: w not landed: git fetch origin run\/w failed: fatal: '.*\/gone' does not appear to be a git repository/.test(l)), r.off.w.lines.join("\n"));
    assert.equal(r.off.stop, undefined);
  });

  it("keeps a spent entry the landing's merge added as watcher in the record after a later copy of the branch", async () => {
    // The landing's merge records usage of its own, as the runner's does, and then stops; the session, fired again,
    // pushed a tip with an entry of its own: the copy keeps the watcher's after the branch's.
    const { result: r } = await replayAsync(SCENES, "keepsSpent");
    const watcher = { id: "watcher-1", ...OPTIMIZE };
    assert.equal(r.stopped.code, 3);
    assert.deepEqual(r.stopped.spent, [...BRANCH_SPENT, watcher]);
    // The merge begun before stopped: main does not hold the tip it began with, so this landing merges.
    assert.equal(r.landed.code, 0);
    assert.deepEqual(r.landed.merged, [[...BRANCH_SPENT, RUNNER_3, watcher]]);
    assert.deepEqual(r.landed.spent, [...BRANCH_SPENT, RUNNER_3, watcher]);
  });

  it("bug H: lands once when a hand --land and a watcher land at once: the second refuses on the landing lock", async () => {
    const { result: r } = await replayAsync(SCENES, "racing");
    assert.equal(r.code, 0, r.hand.lines.join("\n"));
    assert.equal(r.watched, 2);
    assert.deepEqual([r.hand.merged.length, r.watcher.merged.length, r.watcher.worktrees], [1, 0, []]);
    assert.ok(r.watcher.lines.some((l) => l.includes(`w not landed: a landing of it is under way, pid ${process.pid} since 2026-12-07T12:00:00.000Z`)), r.watcher.lines.join("\n"));
    assert.equal(r.cloud, null);
    assert.equal(r.live, false, "the lock is released");
  });

  it("bug H: takes over a landing lock whose pid is dead, and releases the lock after a failed landing", async () => {
    const { result: r } = await replayAsync(SCENES, "pushRefused");
    assert.equal(r.refused.code, 3);
    assert.equal(r.refused.w.merged.length, 1);
    assert.ok(r.refused.w.lines.some((l) => l.includes(`took over the landing lock of pid ${DEAD_PID}, which is not alive`)), r.refused.w.lines.join("\n"));
    assert.equal(r.refused.locked, false);
  });

  it("bug I: goes on after the merge when a landing's push of main was refused or main already holds the merge", async () => {
    const { result: r } = await replayAsync(SCENES, "pushRefused");
    assert.deepEqual([r.refused.cloud?.landing, r.refused.cloud?.landingBegun?.step], ["merged", "pushed"]);
    // The push begun before was refused: origin's main does not hold main, so this landing pushes again.
    assert.equal(r.again.code, 0, r.again.w.lines.join("\n"));
    assert.deepEqual([r.again.w.merged, r.again.w.worktrees], [[], []]);
    assert.deepEqual(pushes(r.again.w), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual(r.again.events, [
      ["watcher", "cloud-landing-begun", "pushed"],
      ["watcher", "cloud-landing", "pushed"],
      ["watcher", "cloud-landing-begun", "branch-deleted"],
      ["watcher", "cloud-landing", "branch-deleted"],
      ["watcher", "cloud-ended", null],
    ]);
    assert.equal(r.again.cloud, null);
    // A landing that died between the merge and its record: no step recorded, but the store says done. The branch's
    // tip, one the record has not copied, is not copied over it: its `finishing` would undo the `done`.
    assert.equal(r.died.code, 0, r.died.w.lines.join("\n"));
    assert.deepEqual([r.died.w.merged, r.died.w.worktrees], [[], []]);
    // Only `main` and the tip are read for the steps begun; nothing is fetched or shown.
    assert.deepEqual(r.died.w.gitCalls.filter((a) => a[0] !== "rev-parse").map((a) => a.join(" ")), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual([r.died.status, r.died.cloud], ["done", null]);
    // Pushed before: only the branch is deleted.
    assert.equal(r.pushed.code, 0);
    assert.deepEqual(pushes(r.pushed.w), ["push origin --delete run/w"]);
    assert.equal(r.pushed.cloud, null);
  });

  it("a landing stopped after the merge resumes without merging again: the record holds the begun step's ids", async () => {
    // The merge lands on main, and the landing dies before it records the step done.
    const { result: r } = await replayAsync(SCENES, "resumes");
    assert.equal(r.killed.code, 3);
    assert.equal(r.killed.w.merged.length, 1);
    assert.equal(r.killed.cloud?.landing, undefined);
    assert.deepEqual(r.killed.cloud?.landingBegun, { step: "merged", main: r.main, tip: r.tips["aaa"], at: "2026-12-07T12:00:00.000Z" });
    // Main holds the tip the merge began with: the step is done, and the landing goes on after it.
    assert.equal(r.again.code, 0, r.again.w.lines.join("\n"));
    assert.deepEqual([r.again.w.merged, r.again.w.worktrees], [[], []]);
    assert.ok(r.again.w.gitCalls.some((a) => a.join(" ") === `merge-base --is-ancestor ${r.tips["aaa"]} main`));
    assert.deepEqual(pushes(r.again.w), ["push origin main", "push origin --delete run/w"]);
    assert.deepEqual(r.again.events.slice(0, 2), [["watcher", "cloud-landing", "merged"], ["watcher", "cloud-landing-begun", "pushed"]]);
    assert.equal(r.again.cloud, null);
  });

  it("a landing whose push of main or delete of the branch was begun confirms it from origin, and does not run it again", async () => {
    const { result: r } = await replayAsync(SCENES, "confirms");
    assert.equal(r.pushed.code, 0, r.pushed.w.lines.join("\n"));
    assert.deepEqual(pushes(r.pushed.w), ["push origin --delete run/w"]);
    assert.equal(r.deleted.code, 0, r.deleted.w.lines.join("\n"));
    assert.deepEqual(pushes(r.deleted.w), []);
    assert.equal(r.deleted.cloud, null);
  });

  it("bug O: gives the landing's merge settings the store's schema takes, one story as their limit", () => {
    assert.deepEqual(parseSettingsValue(LANDING_SETTINGS), LANDING_SETTINGS);
  });

  it("lands a branch that holds the run's record file and log: the merged tree holds neither", async () => {
    const { result: r } = await replayAsync(SCENES, "lands");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.deepEqual(r.merged, [["finishing", RETRO.spent]], "the run copied from the branch's record file");
    assert.deepEqual(r.mainFiles.filter((f) => !f.startsWith("docs/backlog/")), ["a.txt", "b.txt"]);
    assert.deepEqual(r.shown, ["2", "2"]);
    assert.ok(r.lines.includes(`watch: w removed ${RUN_STATE_DIR} from run/w`), r.lines.join("\n"));
    assert.deepEqual([r.originMain, r.originRun, r.cloud], [r.main, false, null], "main pushed, the branch deleted on origin, the story out of the cloud");
  });

  it("removes the run-state folder from the branch in one commit of it alone, commits nothing when none is tracked, and gives a held index as busy", () => {
    const { result: r } = replay(SCENES, "removeRunState");
    const dir = RUN_STATE_DIR;
    const message = "w: the run's record and log removed before the merge";
    assert.deepEqual(r.tracked, {
      result: { ok: true, out: `removed ${dir} from run/w` },
      calls: [`ls-files -z -- ${dir}`, `rm -r -q -- ${dir}`, `commit -q -m ${message} -- ${dir}`],
      committed: `${message}\n\nD\t${dir}/cloud.log\nD\t${dir}/record.json`,
      left: "",
    });
    assert.deepEqual(r.none, { result: { ok: true, out: "run/w holds no run-state folder" }, calls: [`ls-files -z -- ${dir}`] });
    assert.ok(!r.busy.ok);
    assert.equal(r.busy.reason, "busy");
    assert.match(r.busy.out, new RegExp(`^git rm of ${dir} on run/w refused: fatal: Unable to create '.*/index\\.lock': File exists\\.`));
  });

  describe("--land of a story a session build claimed", () => {
    it("lands a claim: its cost once, the merge as session from the journal's rebase, main pushed, the claim dropped, backed up", async () => {
      const { result: r } = await replayAsync(SCENES, "claim");
      const { w } = r;
      assert.equal(r.code, 0, w.lines.join("\n"));
      assert.deepEqual(r.events, [
        "session session-spent",
        "session finishing",
        "session step-begun rebase",
        "session session-landing-begun merged",
        "session step-begun cleanup",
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
      assert.deepEqual([r.status, r.claim], ["done", null]);
      assert.ok(w.lines.some((l) => l.includes("retro skipped by the retro gate (done in one phase, no incident)")));
      assert.deepEqual(w.packs, [], "the gate skips the retro: no pack");
    });

    it("deletes run/w on origin only when origin has it", async () => {
      const { result: r } = await replayAsync(SCENES, "claimOnOrigin");
      assert.equal(r.code, 0, r.w.lines.join("\n"));
      assert.deepEqual(pushes(r.w), ["push origin main", "push origin --delete run/w"]);
    });

    it("--no-push lands a claim with no push, no delete on origin and no backup, and drops the claim", async () => {
      const { result: r } = await replayAsync(SCENES, "claimNoPush");
      assert.equal(r.code, 0, r.w.lines.join("\n"));
      assert.deepEqual([pushes(r.w), r.w.backups, r.claim], [[], 0, null]);
      assert.deepEqual(r.events.slice(-3), ["session done", "session session-landing merged", "session session-ended"]);
      assert.match(r.w.lines.at(-1) ?? "", /landed: merged into main, main not pushed, the claim dropped$/);
    });

    it("records a failed landing as the claim's stop, keeps the claim, and a landing run again pushes without merging twice", async () => {
      const { result: r } = await replayAsync(SCENES, "claimPushRefused");
      assert.equal(r.refused.code, 3);
      assert.match(r.refused.claim?.stop ?? "", REFUSED);
      assert.deepEqual([r.refused.claim?.landing, r.refused.claim?.landingBegun?.step, r.refused.status], ["merged", "pushed", "done"]);
      assert.equal(r.again.code, 0, r.again.w.lines.join("\n"));
      assert.deepEqual([r.again.w.merged, r.again.w.costs], [[], 0]);
      assert.deepEqual(pushes(r.again.w), ["push origin main"]);
      assert.equal(r.again.claim, null);
    });

    it("records a merge that fails as the claim's stop, and a landing run again merges once more without a second cost", async () => {
      const { result: r } = await replayAsync(SCENES, "claimMergeFails");
      assert.equal(r.failed.code, 3);
      assert.equal(r.failed.claim?.stop, "the merge failed: the verify failed");
      assert.deepEqual([r.failed.status, r.failed.costs], ["finishing", 1]);
      assert.equal(r.again.code, 0, r.again.w.lines.join("\n"));
      assert.deepEqual([r.again.w.merged.length, r.again.w.costs], [1, 0]);
      assert.equal((r.again.spent ?? []).filter((e) => e.sessionBuild === true).length, 1, "one spent entry for the build");
      assert.equal(r.again.claim, null);
    });

    it("writes the retro pack when the retro gate runs the retro, and names it once main holds it", async () => {
      // A build stopped once (`--session --stop` recorded its entry) and landed now: two session-build entries.
      const { result: r, root } = await replayAsync(SCENES, "claimRetro");
      assert.equal(r.code, 0, r.w.lines.join("\n"));
      assert.deepEqual(r.w.packs, ["w"]);
      assert.ok(r.w.lines.some((l) => l.includes("the retro gate runs the retro (the session build was stopped and resumed)")));
      assert.ok(r.w.lines.some((l) => l.endsWith(`retro pack: ${join(root, PACK)}`)), r.w.lines.join("\n"));
    });
  });
});
