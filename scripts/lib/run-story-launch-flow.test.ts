// The launch of a story into the cloud (`launch`, `fireStory`, `cancel`): what it refuses, holds, pushes, fires and
// records in the story's record of the backlog's store.
import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { Story, StoryState } from "./backlog.ts";
import { recordOfBranchFile } from "./backlog-store-branch.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedDump, seedState } from "./backlog-store-seed.ts";
import type { Checkout, MainCheckout } from "./checkouts.ts";
import { phaseOf, stopOf } from "./run-queue-life.ts";
import type { GitResult } from "./git-run.ts";
import { cloudOf } from "./run-story-cloud.ts";
import { type FireResult, fireRoutine, type Routine } from "./run-story-fire.ts";
import { cancel, fireStory, launch, type LaunchDeps } from "./run-story-launch.ts";
import { cloudLogPath, removeWatcherPid, watcherPid, writeWatcherPid } from "./run-story-record.ts";
import { inEpic, type Known, lone, put, putEpic, ROUTINE } from "./run-story-watch-fakes.ts";
import { writeLock } from "./runner-lock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { storyId } from "./plan-paths.ts";

type World = {
  deps: LaunchDeps;
  fires: string[];
  gitCalls: string[][];
  /** Each fake git call with the folder it ran in. */
  gitIn: { cwd: string; args: string[] }[];
  /** What each `git push` named after `origin`, in order. */
  pushes: () => string[];
  /** Each file a commit for `run/<id>` held: the commit's parent, the file's path and its text. */
  seeds: { base: string; path: string; text: string }[];
  spawns: { command: string; args: string[]; options: Record<string, unknown> }[];
  unrefs: () => number;
  lines: string[];
};

/**
 * Fakes for the launch: `ahead` commits of `main` past `origin/main`, a push of `main` or of the run branch that fails
 * (`pushFails`), `fire`, and `branch`, the tip of `run/<id>` on `origin` with whether it holds a record file (none:
 * `origin` has no such branch). The fake git plays the commit `pushBranchFiles` builds: the local `main` is `sha-main`,
 * each commit made is `commit_1`, and the throwaway worktree's folder is removed with it.
 */
function fakes(o: { ahead?: number; pushFails?: "main" | "branch"; fire?: (payload: string, routine: Routine) => Promise<FireResult>; branch?: { tip: string; file?: boolean } } = {}): World {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const gitIn: World["gitIn"] = [];
  const seeds: World["seeds"] = [];
  const staged: { path: string; text: string }[] = [];
  const spawns: World["spawns"] = [];
  const lines: string[] = [];
  let unrefs = 0;
  const ok = (out = ""): GitResult => ({ ok: true, out });
  const git = (cwd: string, ...args: string[]): GitResult => {
    gitCalls.push(args);
    gitIn.push({ cwd, args });
    const [cmd, ...rest] = args;
    if (cmd === "rev-list") return ok(String(o.ahead ?? 0));
    if (cmd === "fetch" && rest[1] !== "main") return o.branch ? ok() : { ok: false, out: `fatal: couldn't find remote ref ${rest[1]}`, reason: "no-such-ref" };
    if (cmd === "rev-parse") {
      const rev = rest.at(-1)!.replace("^{commit}", "");
      return ok(rev.startsWith("origin/run/") ? o.branch!.tip : rev === "main" ? "sha-main" : rev);
    }
    if (cmd === "show") return o.branch?.file === false ? { ok: false, out: `fatal: path '${rest[0]}' does not exist in '${o.branch.tip}'`, reason: "other" } : ok("{}");
    if (cmd === "add") staged.push(...rest.slice(rest.indexOf("--") + 1).map((path) => ({ path, text: readFileSync(join(cwd, path), "utf8") })));
    if (cmd === "commit-tree") {
      seeds.push(...staged.splice(0).map((file) => ({ base: rest[rest.indexOf("-p") + 1]!, ...file })));
      return ok("commit_1");
    }
    if (cmd === "worktree" && rest[0] === "remove") rmSync(rest.at(-1)!, { recursive: true, force: true });
    if (cmd === "push" && o.pushFails === (rest[1] === "main" ? "main" : "branch")) {
      return { ok: false, out: rest[1] === "main" ? "! [rejected] main -> main (fetch first)" : "! [remote rejected] run (hook declined)", reason: "other" };
    }
    return ok();
  };
  const fakeSpawn = (command: string, args: string[], options: Record<string, unknown>) => {
    spawns.push({ command, args, options });
    return { pid: 4242, unref: () => void unrefs++ };
  };
  const fire = async (payload: string, routine: Routine): Promise<FireResult> => {
    fires.push(payload);
    return o.fire ? o.fire(payload, routine) : { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
  };
  const deps: LaunchDeps = {
    fire,
    git,
    // A clean story file, read apart from `git` so the launch's call lists hold only the pushes'.
    status: () => ({ ok: true, out: "" }),
    spawn: fakeSpawn as unknown as typeof spawn,
    now: () => new Date("2026-12-07T10:00:00Z"),
    log: (line) => void lines.push(line),
    routine: () => ROUTINE,
  };
  const pushes = (): string[] => gitCalls.filter((c) => c[0] === "push").map((c) => c.slice(2).join(" "));
  return { deps, fires, gitCalls, gitIn, pushes, seeds, spawns, unrefs: () => unrefs, lines };
}

const launchArgs = (id: string, extra: { again?: boolean; ceiling?: number | null } = {}) =>
  ({ mode: "launch", id, again: extra.again ?? false, ceiling: extra.ceiling ?? null }) as const;

/** A launch that fired: the `cloud` part `cloud-fired` leaves with the fakes' session and clock. */
const FIRED = { session: "session_new", url: "https://claude.ai/code/session_new", fired: "2026-12-07T10:00:00.000Z" };

/** Opens a park of one decision on story `id`'s record in the store seeded for `root`, keeping the rest of it. */
function seedPark(root: Checkout, id: string, phase: string): void {
  const dumped = storeFor(root).dump();
  const life = (dumped.stories[id] as { life: Record<string, unknown> }).life;
  const park = { at: "2026-12-07T10:30:00.000Z", by: "phase", phase, decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
  seedDump(root, { stories: { ...dumped.stories, [id]: { ...(dumped.stories[id] as object), life: { ...life, park } } }, epics: dumped.epics });
}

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

  const held = (by: string[], ceiling: number | null = null) => ({ by, why: `same epic as ${by[0]}`, since: "2026-12-06T09:00:00.000Z", ceiling });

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
      const w = fakes();
      assert.equal(await launch(root, launchArgs(id), w.deps), 2, id);
      assert.match(w.lines.join("\n"), line);
      assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []], id);
    }
  });

  it("launches a story with no priority when nothing else blocks it, lone or in an epic", async () => {
    stories(lone("unranked", { priority: null }), inEpic("loose", { priority: null }));
    for (const id of ["unranked", "loose"]) {
      const w = fakes();
      assert.equal(await launch(root, launchArgs(id), w.deps), 0, id);
      assert.equal(w.fires.length, 1, id);
    }
  });

  it("holds a story slotBlockers keeps back beside a story in the cloud or the running runner's, pushing and firing nothing", async () => {
    stories(inEpic("a"), inEpic("b"), inEpic("c", { status: "running" }), lone("d"));
    seedCloud(root, "b");
    const w = fakes({ ahead: 1 });
    assert.equal(await launch(root, launchArgs("a", { ceiling: 30 }), w.deps), 0);
    assert.match(w.lines.join("\n"), /run-story: a held for b, c \(same epic as b\); the watcher fires it once b, c lands/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing pushed or fired");
    assert.deepEqual(cloudOf(root, "a"), { session: null, url: null, fired: null, held: { by: ["b", "c"], why: "same epic as b", since: "2026-12-07T10:00:00.000Z", ceiling: 30 } });
    assert.equal(watcherPid(root, "a"), 4242);
    assert.equal(w.spawns.length, 1, "a watcher started");
    assert.deepEqual(w.spawns[0]!.args, ["scripts/run-story.ts", "--watch", "a"]);
    assert.match(w.lines.join("\n"), /tmp\/logs\/queue\/a-cloud\.log/);

    rmSync(join(root, "tmp"), { recursive: true, force: true });
    stories(inEpic("c"));
    // `put` carries each story's cloud part through its re-seed, so the first half's two leave the cloud here.
    for (const id of ["a", "b"]) seedCloud(root, id, null);
    writeLock(root, { pid: process.pid, started: null, merged: [], stories: ["c"] });
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a"), v.deps), 0);
    assert.match(v.lines.join("\n"), /a held for c \(same epic as c\)/);
    assert.deepEqual(v.fires, []);
    assert.equal(await launch(root, launchArgs("d"), v.deps), 0, "a lone story runs beside them");
    assert.deepEqual(v.fires, ["d"]);
  });

  it("does not hold a story back for a held launch that waits for it", async () => {
    stories(inEpic("a"), inEpic("b"));
    seedCloud(root, "b", { held: held(["a"]) });
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.fires, ["a"]);
  });

  it("still refuses every other block with exit 2 beside a hold, and a missing .env key", async () => {
    stories(inEpic("a"), inEpic("b"), inEpic("n", { after: ["ghost"] }));
    seedCloud(root, "b");
    const w = fakes();
    w.deps.routine = () => "ROUTINE_TOKEN is missing from .env";
    assert.equal(await launch(root, launchArgs("a"), w.deps), 2);
    assert.match(w.lines.join("\n"), /a not launched: ROUTINE_TOKEN is missing from \.env$/);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [null, null], "no held launch");
    assert.deepEqual([w.fires, w.gitCalls, w.spawns], [[], [], []]);

    const v = fakes();
    assert.equal(await launch(root, launchArgs("n"), v.deps), 2);
    assert.match(v.lines.join("\n"), /n not launched: after ghost \(no such story\)$/);
    assert.equal(cloudOf(root, "n"), null);
    assert.deepEqual([v.fires, v.spawns], [[], []]);
  });

  it("holds beside a sibling the stopped runner would carry on, and fires once that sibling is parked", async () => {
    stories(inEpic("a"), inEpic("s", { status: "running" }));
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.match(w.lines.join("\n"), /a held for s \(same epic as s\)/);
    assert.deepEqual(w.fires, []);

    rmSync(join(root, "tmp"), { recursive: true, force: true });
    seedCloud(root, "a", null);
    seedState(root, "s", { phases: ["1"], phase: "1" });
    seedPark(root, "s", "1");
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a"), v.deps), 0);
    assert.deepEqual(v.fires, ["a"]);
    assert.equal(cloudOf(root, "a")!.fired, "2026-12-07T10:00:00.000Z");
  });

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

  it("refuses --again on a held launch with no stop, and launches a stopped held one afresh", async () => {
    stories(lone("a"), inEpic("e"), inEpic("o"));
    seedCloud(root, "a", { held: held(["x"], 20) });
    const w = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), w.deps), 2);
    assert.match(w.lines.join("\n"), /a not launched: a is still held$/);
    assert.deepEqual(w.fires, []);

    seedCloud(root, "a", { held: held(["x"], 20), stop: "the fire failed: HTTP 500" });
    const v = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), v.deps), 0);
    assert.deepEqual(v.fires, ["a"]);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [FIRED, 4242]);

    seedCloud(root, "o");
    seedCloud(root, "e", { held: held(["x"], 20), stop: "the fire failed: HTTP 500" });
    const u = fakes();
    assert.equal(await launch(root, launchArgs("e", { again: true }), u.deps), 0, "the fresh launch holds again");
    assert.deepEqual(u.fires, []);
    const again = cloudOf(root, "e")!;
    assert.deepEqual([again.held?.by, again.stop], [["o"], undefined]);
  });

  it("pushes main when it is ahead of origin/main, then the run branch, and never pulls or rebases", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 2 });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(w.gitCalls.slice(0, 3), [
      ["fetch", "origin", "main"],
      ["rev-list", "--count", "origin/main..main"],
      ["push", "origin", "main"],
    ]);
    assert.deepEqual(w.pushes(), ["main", "commit_1:refs/heads/run/a"]);
    assert.ok(!w.gitCalls.some((c) => ["pull", "rebase", "merge", "checkout", "reset"].includes(c[0]!)));
    const even = fakes({ ahead: 0 });
    rmSync(join(root, "tmp"), { recursive: true, force: true });
    seedCloud(root, "a", null);
    assert.equal(await launch(root, launchArgs("a"), even.deps), 0);
    assert.deepEqual(even.pushes(), ["commit_1:refs/heads/run/a"], "main has nothing to push");
  });

  it("marks the story before anything leaves the machine, then pushes main, seeds the branch from main, fires, and records the session", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 1 });
    const steps: string[] = [];
    const { git, fire } = w.deps;
    w.deps.git = (cwd, ...args) => {
      if (steps.length === 0) steps.push(`first git call: ${JSON.stringify(cloudOf(root, "a"))}, watcher ${watcherPid(root, "a") === process.pid ? "the launch" : "none"}`);
      if (args[0] === "push") steps.push(`push ${args[2]}`);
      return git(cwd, ...args);
    };
    w.deps.fire = (payload, routine) => {
      steps.push(`fire: ${JSON.stringify(cloudOf(root, "a"))}`);
      return fire(payload, routine);
    };
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    const marked = JSON.stringify({ session: null, url: null, fired: null });
    assert.deepEqual(steps, [`first git call: ${marked}, watcher the launch`, "push main", "push commit_1:refs/heads/run/a", `fire: ${marked}`]);
    assert.deepEqual(cloudOf(root, "a"), FIRED);
    assert.deepEqual(w.seeds.map((s) => [s.base, s.path]), [["sha-main", "docs/plans/run-state/a/record.json"]]);
    const seeded = recordOfBranchFile(w.seeds[0]!.text, "a");
    assert.ok(seeded.ok, "the branch file parses as the story's record");
    const { cloud: _cloud, ...record } = storeFor(root).story(storyId("a"))!;
    assert.deepEqual(seeded.record, record, "the store's record, without its cloud part");
  });

  it("pushes no ref but main and run/<id>: a launch, a held launch released, and --again", async () => {
    stories(lone("a"), lone("h"), lone("g"));
    const first = fakes({ ahead: 1 });
    assert.equal(await launch(root, launchArgs("a"), first.deps), 0);

    seedCloud(root, "h", { held: held(["x"], 20) });
    const released = fakes({ ahead: 1 });
    assert.deepEqual(await fireStory(root, "h", 20, released.deps), { ok: true, url: FIRED.url });
    assert.deepEqual(released.fires, ["h --ceiling 20"]);
    assert.deepEqual(cloudOf(root, "h"), FIRED, "the hold is gone");
    assert.equal(watcherPid(root, "h"), null, "the watcher's pid file is its own to write");

    seedCloud(root, "g", { stop: "the session was lost" });
    const again = fakes({ ahead: 1, branch: { tip: "tip9" } });
    assert.equal(await launch(root, launchArgs("g", { again: true }), again.deps), 0);

    for (const [id, w] of [["a", first], ["h", released], ["g", again]] as const) {
      assert.deepEqual(w.gitCalls.filter((c) => c[0] === "push"), [["push", "origin", "main"], ["push", "origin", `commit_1:refs/heads/run/${id}`]], id);
      assert.deepEqual(w.gitCalls.filter((c) => c[0] === "fetch"), [["fetch", "origin", "main"], ["fetch", "origin", `run/${id}`]], id);
    }
    assert.deepEqual([first.seeds[0]!.base, released.seeds[0]!.base, again.seeds[0]!.base], ["sha-main", "sha-main", "tip9"]);
  });

  it("--again puts the record as the store holds it now onto the branch's tip: a stop cleared since is gone from the branch file", async () => {
    put(root, known, [lone("a")], { a: { stop: { reason: "the usage window", at: "2026-12-06T09:30:00.000Z" } } });
    seedCloud(root, "a", { tip: "tip9", copied: "2026-12-06T09:31:00.000Z" });
    assert.equal(stopOf(storeFor(root).story(storyId("a"))!.life)?.reason, "the usage window", "the stop as the last copy left it");
    seedState(root, "a", {});
    const w = fakes({ branch: { tip: "tip9" } });
    assert.equal(await launch(root, launchArgs("a", { again: true }), w.deps), 0, w.lines.join("\n"));
    assert.deepEqual(w.seeds.map((s) => [s.base, s.path]), [["tip9", "docs/plans/run-state/a/record.json"]]);
    const seeded = recordOfBranchFile(w.seeds[0]!.text, "a");
    assert.ok(seeded.ok);
    assert.deepEqual(seeded.record.life, { status: "todo" }, "no stop");
    assert.ok(!w.seeds[0]!.text.includes("the usage window"));
    assert.deepEqual(cloudOf(root, "a"), { ...FIRED, tip: "tip9", copied: "2026-12-06T09:31:00.000Z" });
    assert.deepEqual(w.fires, ["a"], "fired after the push");

    // The record goes whole, whatever its run has reached: a fire of a story the last copy left in its second phase.
    const plan: StoryState = { phases: ["P1", "P2"], phase: "P2" };
    seedState(root, "a", plan, "running");
    const bare = fakes({ branch: { tip: "tip10", file: false } });
    assert.equal((await fireStory(root, "a", null, bare.deps)).ok, true);
    assert.equal(bare.seeds[0]!.base, "tip10", "a branch whose tip holds no record file is built on all the same");
    const later = recordOfBranchFile(bare.seeds[0]!.text, "a");
    assert.ok(later.ok);
    assert.deepEqual([later.record.life.status, phaseOf(later.record.life)], ["running", "2"]);
    assert.deepEqual(later.record.life, storeFor(root).story(storyId("a"))!.life);
  });

  it("refuses the launch with git's message when a push fails, before any fire, and leaves the story out of the cloud", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 1, pushFails: "main" });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 2);
    assert.match(w.lines.join("\n"), /git push origin main refused: ! \[rejected\] main -> main \(fetch first\)/);
    assert.deepEqual(w.fires, []);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a"), w.spawns], [null, null, []]);

    const v = fakes({ ahead: 1, pushFails: "branch" });
    assert.equal(await launch(root, launchArgs("a"), v.deps), 2);
    assert.match(v.lines.join("\n"), /a not launched: git push origin run\/a refused: ! \[remote rejected\] run \(hook declined\)/);
    assert.deepEqual(v.fires, []);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a"), v.spawns], [null, null, []]);
  });

  it("reports a fire error once, never retries it, and exits 1", async () => {
    stories(lone("a"));
    const w = fakes({ fire: async () => ({ ok: false, message: "routine fire refused: HTTP 500; reason api_error" }) });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 1);
    assert.equal(w.fires.length, 1);
    assert.equal(w.lines.filter((l) => l.includes("HTTP 500")).length, 1);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [null, null]);
    assert.deepEqual(w.spawns, []);
  });

  it("leaves a story already in the cloud as it was when the push or the fire fails: its hold, its stop, its old session", async () => {
    stories(lone("h"), lone("g"));
    const hold = { session: null, url: null, fired: null, held: held(["x"], 20) };
    seedCloud(root, "h", hold);
    const w = fakes({ ahead: 1, pushFails: "branch" });
    const failed = await fireStory(root, "h", 20, w.deps);
    assert.deepEqual([failed.ok, !failed.ok && failed.code], [false, 2]);
    assert.deepEqual(cloudOf(root, "h"), hold);

    seedCloud(root, "g", { stop: "the session was lost" });
    const before = cloudOf(root, "g");
    const v = fakes({ fire: async () => ({ ok: false, message: "routine fire refused: HTTP 500" }) });
    assert.equal(await launch(root, launchArgs("g", { again: true }), v.deps), 1);
    assert.deepEqual(cloudOf(root, "g"), before);
    assert.equal(before?.session, "session_g");
  });

  it("records the session of a launch that was cancelled while its fire was out", async () => {
    stories(lone("a"));
    const quiet = { kill: () => undefined, log: () => undefined };
    const w = fakes({
      fire: async () => {
        assert.equal(cancel(root, "a", quiet), 0);
        return { ok: true, session: "session_new", url: FIRED.url };
      },
    });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 0);
    assert.deepEqual(cloudOf(root, "a"), FIRED, "the session runs, so the story is in the cloud");
  });

  it("prints the hint for routine_paused", async () => {
    stories(lone("a"));
    const paused = async () => new Response(JSON.stringify({ error: { type: "routine_paused", message: "paused" } }), { status: 409 });
    const w = fakes({ fire: (payload, routine) => fireRoutine(payload, routine, paused as unknown as typeof fetch) });
    assert.equal(await launch(root, launchArgs("a"), w.deps), 1);
    const out = w.lines.join("\n");
    assert.match(out, /reason routine_paused/);
    assert.match(out, /the routine is paused: resume it on claude\.ai, then launch again/);
    assert.ok(!out.includes(ROUTINE.token));
  });

  it("records the session and starts a watcher on a successful fire, with no git add or commit in the checkout", async () => {
    stories(lone("a"));
    const w = fakes({ ahead: 1 });
    assert.equal(await launch(root, launchArgs("a", { ceiling: 40 }), w.deps), 0);
    assert.deepEqual(w.fires, ["a --ceiling 40"]);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [FIRED, 4242]);
    assert.equal(w.spawns.length, 1);
    const [call] = w.spawns;
    assert.equal(call!.command, join(root, "node_modules", ".bin", "tsx"));
    assert.deepEqual(call!.args, ["scripts/run-story.ts", "--watch", "a"]);
    assert.equal(call!.options["detached"], true);
    assert.equal(call!.options["cwd"], root);
    assert.equal(w.unrefs(), 1);
    assert.ok(existsSync(cloudLogPath(root, "a")), "the watcher's log is opened");
    assert.ok(!w.gitIn.some((c) => c.cwd === root && ["add", "commit", "read-tree", "write-tree", "commit-tree"].includes(c.args[0]!)), "the commit is built outside the checkout");
    assert.ok(!existsSync(join(root, "docs/plans/run-state")), "no record file in the checkout");
    const out = w.lines.join("\n");
    assert.match(out, /https:\/\/claude\.ai\/code\/session_new/);
    assert.match(out, /tmp\/logs\/queue\/a-cloud\.log/);
  });

  it("refuses --again on a story not in the cloud, and replaces the session of one that is, keeping a live watcher", async () => {
    stories(lone("a"));
    const none = fakes();
    assert.equal(await launch(root, launchArgs("a", { again: true }), none.deps), 2);
    assert.match(none.lines.join("\n"), /a has no cloud entry in the store: launch without --again$/);
    assert.deepEqual(none.fires, []);

    const copied = { tip: "abc", copied: "2026-12-06T10:00:00.000Z" };
    seedCloud(root, "a", { ...copied, stop: "session ended", landing: "merged" });
    writeWatcherPid(root, "a", process.pid);
    const w = fakes({ branch: { tip: "abc" } });
    assert.equal(await launch(root, launchArgs("a", { again: true }), w.deps), 0);
    assert.deepEqual([cloudOf(root, "a"), watcherPid(root, "a")], [{ ...FIRED, ...copied }, process.pid]);
    assert.deepEqual(w.spawns, [], "the live watcher is kept");

    removeWatcherPid(root, "a");
    seedCloud(root, "a");
    const dead = fakes({ branch: { tip: "abc" } });
    assert.equal(await launch(root, launchArgs("a", { again: true }), dead.deps), 0);
    assert.equal(dead.spawns.length, 1);
    assert.equal(watcherPid(root, "a"), 4242);
  });
});
