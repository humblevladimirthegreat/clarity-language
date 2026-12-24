import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { loadBacklog } from "./backlog.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { forgetStore, stateOf } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud, seedSessionBuild } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import { replayAsync } from "./git-replay.ts";
import { args, fakes, inEpic, lone, noGit, put, putEpic, SCENES, type StorySpec } from "./git-scenes/run-story-session.ts";
import { storyId } from "./plan-paths.ts";
import { makeWorktree, worktreePath } from "./run-queue-procs.ts";
import { claimOf } from "./run-story-claim.ts";
import { sessionBuild, sessionId } from "./run-story-session.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("run-story --session", () => {
  let root: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("run-story-session-");
    putEpic(root);
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  it("claims a ready story: the worktree, the reading, the part with the session, and the story at its phase", async () => {
    put(root, [lone("a", { priority: null })]);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("a"), w.deps), 0, w.lines.join("\n"));
    assert.deepEqual(w.made, ["a"]);
    const claim = claimOf(root, "a")!;
    assert.deepEqual([claim.sessions, claim.worktree, claim.reading, claim.forced], [["s1"], ".claude/worktrees/a", { used: 40, resets_at: null }, undefined]);
    assert.equal(loadBacklog(root, new Date()).stories.find((s) => s.id === "a")!.status, "running");
    assert.equal(stateOf(root, storyId("a")).phase, "1");
    assert.match(w.lines.at(-1)!, /a claimed by session s1; run worktree .*\.claude\/worktrees\/a$/);
  });

  it("refuses a story that is not ready, one claimed already, and one the doctor stops on, making nothing", async () => {
    put(root, [lone("a", { after: ["b"] }), lone("b"), lone("c"), lone("d")]);
    seedSessionBuild(root, "c");
    const doctorStop = { check: "worktree" as const, subject: "d", problem: "d's worktree is missing", fix: "git worktree add", severity: "stop" as const };
    const w = fakes(root, { doctor: () => [doctorStop] });
    for (const id of ["a", "c", "d"]) assert.equal(await sessionBuild(root, args(id), w.deps), 2, id);
    assert.match(w.lines[0]!, /^run-story: a not claimed: .*after b/);
    assert.equal(w.lines[1], "run-story: c not claimed: c is claimed by a session build already");
    assert.match(w.lines[2]!, /^run-story: d not claimed: the doctor: d's worktree is missing \(git worktree add\)$/);
    assert.deepEqual([w.made, claimOf(root, "a"), claimOf(root, "d")], [[], null, null]);
  });

  it("refuses a claim and --again with no session id, with the reason, making nothing", async () => {
    put(root, [lone("a")]);
    const w = fakes(root, { session: () => ({ why: "RUN_STORY_SESSION is unset: test" }) });
    assert.equal(await sessionBuild(root, args("a"), w.deps), 2);
    assert.equal(await sessionBuild(root, args("a", { action: "again" }), w.deps), 2);
    assert.deepEqual([w.made, claimOf(root, "a")], [[], null]);
    assert.deepEqual(w.lines, ["run-story: a not claimed: RUN_STORY_SESSION is unset: test", "run-story: a not claimed: RUN_STORY_SESSION is unset: test"]);
  });

  it("keeps a run worktree already at the path, and its work: no second worktree add", async () => {
    put(root, [lone("k")]);
    const wt = worktreePath("k", root);
    // The folder git's worktree add leaves, with the `.git` file pointing at the main checkout's entry for it.
    mkdirSync(wt, { recursive: true });
    writeFileSync(join(wt, ".git"), `gitdir: ${root}/.git/worktrees/k\n`);
    writeFileSync(join(wt, "work.txt"), "kept\n");
    const w = fakes(root, { makeWorktree: (id) => makeWorktree(id, root, "run/k", "main", noGit) });
    assert.equal(await sessionBuild(root, args("k"), w.deps), 0, w.lines.join("\n"));
    assert.ok(existsSync(join(wt, "work.txt")));
  });

  /** Stories of each kind under way beside `c`, of epic `e.md`: `a` fired in the cloud, `b` stopped, `d` a held launch, and `r` a refill of `e.md` when `refill`. */
  const blockers = (refill: boolean): void => {
    const stop = { reason: "tests failed\nmore", at: "2026-12-09T12:00:00Z" };
    const list = [inEpic("c"), inEpic("a", { status: "running" }), inEpic("b", { status: "running" }), inEpic("d")];
    if (refill) list.push(lone("r", { status: "running", kind: REFILL_KIND, standing: "e.md" } as StorySpec));
    put(root, list, { b: { phases: ["1"], phase: "3", stop } });
    seedCloud(root, "a");
    seedCloud(root, "d", { held: { by: ["a"], why: "same epic as a", since: SEED_AT, ceiling: null } });
  };

  it("refuses a claim the slot checks block, exit 2, each blocking story grouped by kind with its state and what clears it", async () => {
    blockers(true);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("c"), w.deps), 2);
    assert.equal(w.lines[0], "run-story: claim refused for c");
    const rows = w.lines.slice(1).map((l) => l.trim().replace(/\s{2,}/, " | "));
    assert.equal(rows.length, 4, w.lines.join("\n"));
    assert.match(rows[0]!, /^same epic as a: in the cloud, fired .* ago \| \(wait, or build another story\)$/);
    assert.equal(rows[1], 'same epic as b: stopped 2 days ago (tests failed) | (--force "<reason>" if it is idle)');
    assert.equal(rows[2], 'refill r of its epic under way: idle at phase 1 | (--force "<reason>" if it is idle)');
    assert.equal(rows[3], 'same epic as d: held cloud launch, waiting on a | (--force "<reason>", or cancel the launch)');
    assert.deepEqual([w.made, claimOf(root, "c")], [[], null]);
  });

  // With nothing beside it, a claim prints no such line: the first test's last line is the claim's own.
  it("says in one line when a claim leaves no room beside the stories under way, which run on", async () => {
    put(root, [lone("a"), lone("b", { status: "running" })]);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("a"), w.deps), 0, w.lines.join("\n"));
    assert.equal(w.lines.at(-1), "run-story: a's claim leaves no room under parallel 1, so the runner starts no story until there is room again; the stories under way run on: b");
    assert.equal(loadBacklog(root, new Date()).stories.find((s) => s.id === "b")!.status, "running");
  });

  it("claims by force past every block, a refill's included, recording forced", async () => {
    blockers(true);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("c", { force: "the user says b is idle" }), w.deps), 0, w.lines.join("\n"));
    assert.deepEqual(claimOf(root, "c")!.forced, { by: ["a", "b", "r", "d"], why: "the user says b is idle" });
    assert.match(w.lines[0]!, /c claimed by force beside a, b, r, d \(the user says b is idle\)/);
  });

  it("claims a global story by force beside a story under way, and a story by force beside a global one", async () => {
    put(root, [lone("g", { global: true } as StorySpec), lone("o", { status: "running" })]);
    const refused = fakes(root);
    assert.equal(await sessionBuild(root, args("g"), refused.deps), 2);
    assert.match(refused.lines[1]!, /global story g, beside o under way .*\(--force "<reason>" if it may run beside it\)/);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("g", { force: "o is idle" }), w.deps), 0, w.lines.join("\n"));
    assert.deepEqual(claimOf(root, "g")!.forced, { by: ["o"], why: "o is idle" });
    forgetStore(root);
    put(root, [lone("k"), lone("h", { status: "running", global: true } as StorySpec)]);
    const beside = fakes(root);
    assert.equal(await sessionBuild(root, args("k", { force: "the user's call" }), beside.deps), 0, beside.lines.join("\n"));
    assert.deepEqual(claimOf(root, "k")!.forced, { by: ["h"], why: "the user's call" });
  });

  it("--stop keeps the claim and records the cost, --again adds a session, --release drops the claim at its phase", async () => {
    put(root, [lone("a", { status: "running" })], { a: { phases: ["1"], phase: "1", rest: true } });
    seedSessionBuild(root, "a", { sessions: ["s1"] });
    const other = fakes(root, { session: () => "s2" });
    assert.equal(await sessionBuild(root, args("a", { action: "again" }), other.deps), 2, "a live claim of another session");
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("a", { action: "stop" }), w.deps), 0);
    assert.ok(claimOf(root, "a")!.stopped);
    assert.equal(await sessionBuild(root, args("a", { action: "again" }), other.deps), 0, other.lines.join("\n"));
    assert.deepEqual([claimOf(root, "a")!.sessions, claimOf(root, "a")!.stopped], [["s1", "s2"], undefined]);
    assert.equal(await sessionBuild(root, args("a", { action: "release" }), w.deps), 0);
    assert.equal(claimOf(root, "a"), null);
    assert.deepEqual([loadBacklog(root, new Date()).stories[0]!.status, stateOf(root, storyId("a")).phase], ["running", "1"]);
    assert.deepEqual(w.costs, ["a", "a"]);
    assert.equal(await sessionBuild(root, args("a", { action: "stop" }), w.deps), 2, "no claim to stop");
  });

  it("--release of a claim with no commits removes its run and puts the story back to todo; commits with no handoff, or uncommitted work with no commits, are refused", async () => {
    put(root, [lone("a", { status: "running" })], { a: { phases: ["1"], phase: "1", rest: true } });
    seedSessionBuild(root, "a", { sessions: ["s1"] });
    const refusals = [
      { commits: ["a: work"], uncommitted: [], handoff: false },
      { commits: [], uncommitted: ["x.txt"], handoff: false },
    ].map((work) => {
      const w = fakes(root, { runWork: () => work });
      return sessionBuild(root, args("a", { action: "release" }), w.deps).then((code) => [code, w.lines[0], w.removed, w.costs]);
    });
    assert.deepEqual(await Promise.all(refusals), [
      [2, "run-story: a not released: run/a has 1 commit(s) and no handoff (docs/plans/active/a.md): write and commit it (session-builds.md#stopping), then release again", [], []],
      [2, "run-story: a not released: run/a has no commits, and its worktree has uncommitted work (x.txt): commit it with a handoff, or discard it, then release again", [], []],
    ]);
    assert.ok(claimOf(root, "a"), "a refused release keeps the claim");
    const w = fakes(root, { runWork: () => ({ commits: [], uncommitted: [], handoff: false }) });
    assert.equal(await sessionBuild(root, args("a", { action: "release" }), w.deps), 0);
    assert.deepEqual([w.lines, w.removed, w.costs, claimOf(root, "a")], [["run-story: a released with no commits: back to todo, its worktree and run/a removed"], ["a"], ["a"], null]);
    assert.deepEqual([loadBacklog(root, new Date()).stories[0]!.status, stateOf(root, storyId("a")).phase], ["todo", undefined]);
  });

  it("reads a build's work on real git (recorded): commits less a refill's take-up, uncommitted paths, the handoff", async () => {
    const { result } = await replayAsync(SCENES, "releaseWork");
    const none = { commits: [], uncommitted: [], handoff: false };
    assert.deepEqual(result, { e: none, d: { ...none, uncommitted: ["a.txt", "x.txt"] }, r: none, h: { commits: ["h: the handoff"], uncommitted: [], handoff: true }, n: none });
  });

  it("removes an empty run's worktree, when git lists it, and its branch (recorded)", async () => {
    const { result } = await replayAsync(SCENES, "releaseRemove");
    assert.deepEqual(result, { removed: [null, null], left: ["main", "run/d", "run/h"] });
  });
});

describe("run-story --session's session id", () => {
  it("is RUN_STORY_SESSION alone, when it names a transcript of the repo's main checkout or one of its worktrees; never guesses: unset or naming no transcript is a reason, not an id", () => {
    const projects = mkdtempSync(join(tmpdir(), "session-projects-"));
    try {
      const main = "/work/repo";
      mkdirSync(join(projects, "-work-repo"));
      mkdirSync(join(projects, "-work-repo--claude-worktrees-a"));
      writeFileSync(join(projects, "-work-repo", "newest.jsonl"), "");
      writeFileSync(join(projects, "-work-repo--claude-worktrees-a", "in-worktree.jsonl"), "");
      assert.equal(sessionId(main, { RUN_STORY_SESSION: "newest" }, projects), "newest");
      assert.equal(sessionId(main, { RUN_STORY_SESSION: " in-worktree " }, projects), "in-worktree");
      assert.match((sessionId(main, {}, projects) as { why: string }).why, /^RUN_STORY_SESSION is unset/);
      assert.match((sessionId(main, { RUN_STORY_SESSION: "  " }, projects) as { why: string }).why, /is unset/);
      assert.match((sessionId(main, { RUN_STORY_SESSION: "gone" }, projects) as { why: string }).why, /names no session of this repo: there is no gone\.jsonl/);
    } finally {
      rmSync(projects, { recursive: true, force: true });
    }
  });

});

describe("run-story --session --footprint", () => {
  it("prints each overlap with a story under way, from its run worktree or else origin/run/<id>, and exits 0 with or without one", async () => {
    const { result } = await replayAsync(SCENES, "footprint");
    const show = ["show run/p:docs/plans/active/p.md", "show origin/run/p:docs/plans/active/p.md"];
    assert.deepEqual(result, {
      codes: [0, 0],
      lines: ["run-story: a footprint overlaps o: scripts/x.ts", "run-story: a footprint overlaps p: scripts/w.ts", "run-story: a footprint overlaps no story under way"],
      calls: [...show, ...show],
    });
  });
});
