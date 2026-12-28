// The launch of a story into the cloud (`launch`, `fireStory`, `cancel`): what it refuses, holds, pushes, fires and
// records in the story's record of the backlog's store. A launch that reaches git replays a scene of
// `git-scenes/run-story-launch-flow.ts`, whose run gives what the store and the fakes saw.
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Story } from "./backlog.ts";
import { recordOfBranchFile } from "./backlog-store-branch.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { SEED_VERSION, seedCloud } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { GitRun } from "./git-run.ts";
import { replayAsync } from "./git-replay.ts";
import { args, FIRED, flowFakes, held, recordPath, SCENES } from "./git-scenes/run-story-launch-flow.ts";
import { phaseOf } from "./run-queue-life.ts";
import { cloudOf } from "./run-story-cloud.ts";
import { cancel, launch } from "./run-story-launch.ts";
import { watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { type Known, lone, put, putEpic } from "./run-story-watch-fakes.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { storyId } from "./plan-paths.ts";
import { runnerFile } from "./tsx-child.ts";

/** Git for a launch refused before it reads anything: a call is a bug. */
const noGit: GitRun = (_cwd, ...a) => {
  throw new Error(`no git expected, got git ${a.join(" ")}`);
};

/** Replays `name`, hands its result and root to `check`, and drops the root's store. */
async function scene<K extends keyof typeof SCENES.scenes>(name: K, check: (result: Awaited<ReturnType<(typeof SCENES.scenes)[K]["run"]>>, root: MainCheckout) => void): Promise<void> {
  const { result, root } = await replayAsync(SCENES, name);
  try {
    check(result, root as MainCheckout);
  } finally {
    forgetStore(root);
  }
}

/** The calls of one launch's `git` that ran `cmd`. */
const callsOf = (calls: string[][], cmd: string) => calls.filter((c) => c[0] === cmd);

describe("run-story launch", () => {
  let root: MainCheckout;
  let known: Known = new Map();

  beforeEach(() => {
    root = tempCheckout("run-story-");
    known = new Map();
    putEpic(root);
    put(root, known, []);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  /** Puts stories under the root; the store is seeded again, so no story is in the cloud afterwards. */
  const stories = (...list: Story[]): void => put(root, known, list);

  it("refuses a story that is blocked, done, missing, not cloud-safe or already in the cloud, and fires nothing", async () => {
    stories(lone("blocked", { priority: null, after: ["ghost"] }), lone("finished", { status: "done" }), lone("away"), lone("local", { cloud: false }), lone("unmarked", { cloud: undefined }));
    seedCloud(root, "away");
    const cases: [string, RegExp][] = [
      ["blocked", /blocked not launched: after ghost \(no such story\)$/],
      ["finished", /finished is done$/],
      ["away", /away is already in the cloud$/],
      ["local", /local is not marked cloud-safe \("cloud": true in its frontmatter\)$/],
      ["unmarked", /unmarked is not marked cloud-safe/],
      ["ghost", /no story ghost$/],
    ];
    for (const [id, line] of cases) {
      const w = flowFakes(noGit);
      assert.equal(await launch(root, args(id), w.deps), 2, id);
      assert.match(w.lines.join("\n"), line);
      assert.deepEqual([w.fires, w.spawns], [[], []], id);
    }
  });

  it("launches a story with no priority when nothing else blocks it, lone or in an epic", () =>
    scene("unranked", (result) => {
      assert.deepEqual(result, { unranked: { code: 0, fires: ["unranked"] }, loose: { code: 0, fires: ["loose"] } });
    }));

  it("holds a story slotBlockers keeps back beside a story in the cloud or the running runner's, pushing and firing nothing", () =>
    scene("held", ({ first, then }) => {
      assert.equal(first.code, 0);
      assert.match(first.lines.join("\n"), /run-story: a held for b, c \(same epic as b\); the watcher fires it once b, c lands/);
      assert.deepEqual([first.fires, first.gitCalls], [[], []], "nothing pushed or fired");
      assert.deepEqual(first.cloud, { session: null, url: null, fired: null, held: { by: ["b", "c"], why: "same epic as b", since: "2026-12-07T10:00:00.000Z", ceiling: 30 } });
      assert.equal(first.watcher, 4242);
      assert.deepEqual(first.spawns.map((s) => s.args), [["--import", "tsx", runnerFile("run-story.ts"), "--watch", "a"]], "a watcher started");
      assert.match(first.lines.join("\n"), /tmp\/logs\/queue\/a-cloud\.log/);

      assert.equal(then.a, 0);
      assert.match(then.afterA.lines.join("\n"), /a held for c \(same epic as c\)/);
      assert.deepEqual(then.afterA.fires, []);
      assert.equal(then.d, 0, "a lone story runs beside them");
      assert.deepEqual(then.fires, ["d"]);
    }));

  it("does not hold a story back for a held launch that waits for it", () =>
    scene("waiting", (result) => assert.deepEqual(result, { code: 0, fires: ["a"] })));

  it("still refuses every other block with exit 2 beside a hold, and a missing .env key", () =>
    scene("noKey", ({ a, n }) => {
      assert.equal(a.code, 2);
      assert.match(a.lines.join("\n"), /a not launched: ROUTINE_TOKEN is missing from \.env$/);
      assert.deepEqual([a.cloud, a.watcher], [null, null], "no held launch");
      assert.deepEqual([a.fires, a.gitCalls, a.spawns], [[], [], []]);
      assert.equal(n.code, 2);
      assert.match(n.lines.join("\n"), /n not launched: after ghost \(no such story\)$/);
      assert.equal(n.cloud, null);
      assert.deepEqual([n.fires, n.spawns], [[], []]);
    }));

  it("cancels a launch that never fired, ending its watcher's process group, and refuses a fired one or none", () => {
    stories(lone("a"), lone("f"));
    const kills: [number, string][] = [];
    const lines: string[] = [];
    const deps = { kill: (pid: number, signal: NodeJS.Signals) => void kills.push([pid, signal]), log: (line: string) => void lines.push(line) };
    seedCloud(root, "a", { held: held(["x"]) });
    writeWatcherPid(root, "a", process.pid);
    assert.equal(cancel(root, "a", deps), 0);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [null, null], "out of the cloud, with no pid file");
    assert.deepEqual(kills, [[-process.pid, "SIGTERM"]]);
    assert.match(lines.join("\n"), /a cancelled/);

    kills.length = 0;
    seedCloud(root, "f");
    writeWatcherPid(root, "f", process.pid);
    assert.equal(cancel(root, "f", deps), 2);
    assert.match(lines.join("\n"), /f not cancelled: .*a session is running/);
    assert.deepEqual([cloudOf(root, "f")?.session, watcherPid(root, "f")], ["session_f", process.pid], "the fired story stays in the cloud");
    assert.equal(cancel(root, "ghost", deps), 2);
    assert.match(lines.join("\n"), /ghost not cancelled: ghost has no cloud entry in the store/);
    assert.deepEqual(kills, []);
  });

  it("refuses --again on a held launch with no stop, and launches a stopped held one afresh", () =>
    scene("againHeld", ({ still, stopped, holdsAgain }) => {
      assert.equal(still.code, 2);
      assert.match(still.lines.join("\n"), /a not launched: a is still held$/);
      assert.deepEqual(still.fires, []);
      assert.deepEqual([stopped.code, stopped.fires, stopped.cloud, stopped.watcher], [0, ["a"], FIRED, 4242]);
      assert.deepEqual([holdsAgain.code, holdsAgain.fires], [0, []], "the fresh launch holds again");
      assert.deepEqual([holdsAgain.cloud?.held?.by, holdsAgain.cloud?.stop], [["o"], undefined]);
    }));

  it("pushes no ref but main, when it is ahead of origin/main, and run/<id>: a launch, a held launch released, and --again; never pulls or rebases", () =>
    scene("pushes", ({ codes, outcome, h, bases, first, released, again, even }) => {
      assert.deepEqual(codes, [0, 0, 0]);
      assert.deepEqual(outcome, { ok: true, url: FIRED.url });
      assert.deepEqual(released.fires, ["h --ceiling 20"]);
      assert.deepEqual(h.cloud, FIRED, "the hold is gone");
      assert.equal(h.watcher, null, "the watcher's pid file is its own to write");
      for (const [id, w] of [["a", first], ["h", released], ["g", again]] as const) {
        assert.deepEqual(callsOf(w.gitCalls, "push"), [["push", "origin", "main"], ["push", "origin", `${w.made[0]}:refs/heads/run/${id}`]], id);
        assert.deepEqual(callsOf(w.gitCalls, "fetch"), [["fetch", "origin", "main"], ["fetch", "origin", `run/${id}`]], id);
      }
      assert.deepEqual([first.seeds[0]!.base, released.seeds[0]!.base, again.seeds[0]!.base], [bases.a, bases.h, bases.g]);
      assert.deepEqual(first.gitCalls[1], ["rev-list", "--count", "origin/main..main"]);
      assert.deepEqual(callsOf(even.gitCalls, "push"), [["push", "origin", `${even.made[0]}:refs/heads/run/e`]], "main has nothing to push");
      for (const w of [first, released, again, even]) assert.ok(!w.gitCalls.some((c) => ["pull", "rebase", "merge", "checkout", "reset"].includes(c[0]!)));
    }));

  it("--again puts the record as the store holds it now onto the branch's tip: a stop cleared since is gone from the branch file", () =>
    scene("againTip", ({ first, bare }, root) => {
      assert.equal(first.stopBefore, "the usage window", "the stop as the last copy left it");
      assert.equal(first.code, 0, first.lines.join("\n"));
      assert.deepEqual(first.seeds.map((s) => [s.base, s.path]), [[first.copied.tip, recordPath("a")]]);
      const seeded = recordOfBranchFile(first.seeds[0]!.text, "a", SEED_VERSION);
      assert.ok(seeded.ok);
      assert.deepEqual(seeded.record.life, { status: "todo" }, "no stop");
      assert.ok(!first.seeds[0]!.text.includes("the usage window"));
      assert.deepEqual(first.cloud, { ...FIRED, ...first.copied });
      assert.deepEqual(first.fires, ["a"], "fired after the push");

      // The record goes whole, whatever its run has reached: a fire of a story the last copy left in its second phase.
      assert.equal(bare.outcome.ok, true);
      assert.equal(bare.seeds[0]!.base, bare.tip, "a branch whose tip holds no record file is built on all the same");
      const later = recordOfBranchFile(bare.seeds[0]!.text, "a", SEED_VERSION);
      assert.ok(later.ok);
      assert.deepEqual([later.record.life.status, phaseOf(later.record.life)], ["running", "2"]);
      assert.deepEqual(later.record.life, storeFor(root).story(storyId("a"))!.life);
    }));

  it("refuses the launch with git's message when a push fails, before any fire, and leaves the story out of the cloud", async () => {
    await scene("mainRefused", (w) => {
      assert.equal(w.code, 2);
      assert.match(w.lines.join("\n"), /git push origin main refused: To \S+\n ! \[rejected\] +main -> main \(non-fast-forward\)/);
      assert.deepEqual([w.fires, w.cloud, w.watcher, w.spawns], [[], null, null, []]);
    });
    await scene("branchRefused", ({ a }) => {
      assert.equal(a.code, 2);
      assert.match(a.lines.join("\n"), /a not launched: git push origin run\/a refused: .*\n.*\n ! \[remote rejected\] \w+ -> run\/a \(pre-receive hook declined\)/);
      assert.deepEqual([a.fires, a.cloud, a.watcher, a.spawns], [[], null, null, []]);
    });
  });

  it("reports a fire error once, never retries it, and exits 1", () =>
    scene("fireFails", (w) => {
      assert.equal(w.code, 1);
      assert.equal(w.fires.length, 1);
      assert.equal(w.lines.filter((l) => l.includes("HTTP 500")).length, 1);
      assert.deepEqual([w.cloud, w.watcher, w.spawns], [null, null, []]);
    }));

  it("leaves a story already in the cloud as it was when the push or the fire fails: its hold, its stop, its old session", () =>
    scene("branchRefused", ({ h, g }) => {
      assert.deepEqual([h.outcome.ok, !h.outcome.ok && h.outcome.code], [false, 2]);
      assert.deepEqual(h.cloud, h.before);
      assert.equal(g.code, 1);
      assert.deepEqual(g.cloud, g.before);
      assert.equal(g.before?.session, "session_g");
    }));

  it("records the session of a launch that was cancelled while its fire was out", () =>
    scene("cancelled", (result) => assert.deepEqual(result, { code: 0, cancelled: 0, cloud: FIRED }, "the session runs, so the story is in the cloud")));

  it("marks the story before anything leaves the machine, pushes, seeds the branch from main, fires, records the session and starts a watcher, with no git add or commit in the checkout", () =>
    scene("order", (w, root) => {
      assert.equal(w.code, 0);
      const marked = JSON.stringify({ session: null, url: null, fired: null });
      assert.deepEqual(w.steps, [`first git call: ${marked}, watcher the launch`, "push main", `push ${w.made[0]}:refs/heads/run/a`, `fire: ${marked}`]);
      assert.deepEqual(w.seeds.map((s) => [s.base, s.path]), [[w.main, recordPath("a")]]);
      const seeded = recordOfBranchFile(w.seeds[0]!.text, "a", SEED_VERSION);
      assert.ok(seeded.ok, "the branch file parses as the story's record");
      const { cloud: _cloud, ...record } = storeFor(root).story(storyId("a"))!;
      assert.deepEqual(seeded.record, record, "the store's record, without its cloud part");
      assert.deepEqual(w.fires, ["a --ceiling 40"]);
      assert.deepEqual([w.cloud, w.watcher], [FIRED, 4242]);
      assert.deepEqual(
        w.spawns.map((c) => [c.command, c.args, c.options["detached"], c.options["cwd"]]),
        [[process.execPath, ["--import", "tsx", runnerFile("run-story.ts"), "--watch", "a"], true, root]],
      );
      assert.equal(w.unrefs, 1);
      assert.ok(w.logOpened, "the watcher's log is opened");
      assert.ok(!w.gitIn.some((c) => c.cwd === root && ["add", "commit", "read-tree", "write-tree", "commit-tree"].includes(c.args[0]!)), "the commit is built outside the checkout");
      assert.ok(!w.recordInCheckout, "no record file in the checkout");
      const out = w.lines.join("\n");
      assert.match(out, /https:\/\/claude\.ai\/code\/session_new/);
      assert.match(out, /tmp\/logs\/queue\/a-cloud\.log/);
    }));

  it("refuses --again on a story not in the cloud, and replaces the session of one that is, keeping a live watcher", () =>
    scene("againCloud", ({ none, copied, live, dead }) => {
      assert.equal(none.code, 2);
      assert.match(none.lines.join("\n"), /a has no cloud entry in the store: launch without --again$/);
      assert.deepEqual(none.fires, []);
      assert.deepEqual([live.code, live.cloud, live.watcher], [0, { ...FIRED, ...copied }, process.pid]);
      assert.deepEqual(live.spawns, [], "the live watcher is kept");
      assert.deepEqual(dead, { code: 0, spawns: 1, watcher: 4242 });
    }));
});
