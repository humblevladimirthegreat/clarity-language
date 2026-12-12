import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { forgetStore, stateOf } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud, seedSessionBuild, seedRoot } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { makeWorktree, worktreePath } from "./run-queue-procs.ts";
import { claimOf } from "./run-story-claim.ts";
import { sessionBuild, type SessionBuildArgs, type SessionBuildDeps, sessionId } from "./run-story-session.ts";
import { tempCheckout } from "./temp-checkout.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story of epic `e.md`, ready (todo, priority 1). */
function inEpic(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" } as Story;
}

const lone = (id: string, spec: StorySpec = {}): Story => inEpic(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** Writes each story's file and seeds the store of `root` with a record per story, in its state of `states` (else one phase). */
function put(root: MainCheckout, list: Story[], states: Record<string, StoryState> = {}): void {
  for (const story of list) {
    const done = story.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...story, done } as unknown as StoryFile));
  }
  const fill = (s: Story): StoryState => states[s.id] ?? (s.status === "running" ? { phases: ["1"], phase: "1" } : {});
  seedRoot(root, list, Object.fromEntries(list.map((s) => [s.id, fill(s)])), Object.fromEntries(readdirSync(join(root, EPICS_DIR)).map((n) => [n, 1])));
}

type World = { deps: SessionBuildDeps; lines: string[]; made: string[]; costs: string[] };

/** Fakes: a worktree made by making its folder, packages in step, no doctor line, a reading of 40, session `s1`. */
function fakes(root: MainCheckout, over: Partial<SessionBuildDeps> = {}): World {
  const lines: string[] = [];
  const made: string[] = [];
  const costs: string[] = [];
  const deps: SessionBuildDeps = {
    // No local run branch and no handoff on one, for the launch checks and the footprint.
    git: mockGit({ "for-each-ref": "", show: gitFail("fatal: invalid object name", "no-such-ref") }),
    makeWorktree: (id) => {
      made.push(id);
      mkdirSync(worktreePath(id, root), { recursive: true });
      writeFileSync(join(worktreePath(id, root), ".git"), "gitdir: elsewhere\n");
      return { ok: true, out: "" };
    },
    sync: async () => null,
    doctor: () => [],
    reading: () => ({ used: 40, resets_at: null }),
    session: () => "s1",
    cost: (id) => void costs.push(id),
    now: () => new Date("2026-12-11T12:00:00Z"),
    log: (line) => void lines.push(line),
    claimRead: { projects: join(root, "no-projects") },
    ...over,
  };
  return { deps, lines, made, costs };
}

const args = (id: string, spec: Partial<SessionBuildArgs> = {}): SessionBuildArgs => ({ mode: "session", id, action: "claim", force: null, paths: [], ...spec });

describe("run-story --session", () => {
  let root: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("run-story-session-");
    mkdirSync(join(root, EPICS_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_DIR, "e.md"), "# e.md\n\n**Status:** READY\n\n## Problem\n");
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
    // git's worktree add: it makes the folder, with the `.git` file pointing at the main checkout's entry for it.
    const run = mockGit({
      "worktree add": () => {
        mkdirSync(wt, { recursive: true });
        writeFileSync(join(wt, ".git"), `gitdir: ${root}/.git/worktrees/k\n`);
        return "HEAD is now at 1a76eef base";
      },
    });
    assert.ok(makeWorktree("k", root, "run/k", "main", run).ok);
    writeFileSync(join(wt, "work.txt"), "kept\n");
    const w = fakes(root, { makeWorktree: (id) => makeWorktree(id, root, "run/k", "main", run) });
    assert.equal(await sessionBuild(root, args("k"), w.deps), 0, w.lines.join("\n"));
    assert.ok(existsSync(join(wt, "work.txt")));
    assert.deepEqual(gitCalls(run), [`worktree add --no-track -b run/k ${wt} main`]);
  });

  /** Stories of each kind under way beside `c`, of epic `e.md`: `a` fired in the cloud, `b` stopped, `d` a held launch, and `r` a refill when `refill`. */
  const blockers = (refill: boolean): void => {
    const stop = { reason: "tests failed\nmore", at: "2026-12-09T12:00:00Z" };
    const list = [inEpic("c"), inEpic("a", { status: "running" }), inEpic("b", { status: "running" }), inEpic("d")];
    if (refill) list.push(lone("r", { status: "running", kind: REFILL_KIND } as StorySpec));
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
    assert.equal(rows[2], 'same epic as d: held cloud launch, waiting on a | (--force "<reason>", or cancel the launch)');
    assert.equal(rows[3], "refill r under way | (wait: a forced claim refuses here too)");
    assert.deepEqual([w.made, claimOf(root, "c")], [[], null]);
  });

  it("claims by force past every block but a refill, recording forced", async () => {
    blockers(true);
    const refused = fakes(root);
    assert.equal(await sessionBuild(root, args("c", { force: "the user says b is idle" }), refused.deps), 2);
    assert.equal(refused.lines[0], "run-story: claim refused for c");
    assert.equal(claimOf(root, "c"), null);
    forgetStore(root);
    rmSync(join(root, STORIES_DIR, "r.md"));
    blockers(false);
    const w = fakes(root);
    assert.equal(await sessionBuild(root, args("c", { force: "the user says b is idle" }), w.deps), 0, w.lines.join("\n"));
    assert.deepEqual(claimOf(root, "c")!.forced, { by: ["a", "b", "d"], why: "the user says b is idle" });
    assert.match(w.lines[0]!, /c claimed by force beside a, b, d \(the user says b is idle\)/);
  });

  it("--footprint prints each overlap with a story under way, and exits 0 with or without one", async () => {
    put(root, [lone("a"), lone("o", { status: "running" }), lone("p", { status: "running" })]);
    const handoff = join(worktreePath("o", root), "docs", "plans", "active", "o.md");
    mkdirSync(join(handoff, ".."), { recursive: true });
    writeFileSync(handoff, "# o\n\n## Work map\n\n- `scripts/x.ts`\n\n## Clusters left\n\n1. `docs/meta/y.md`\n");
    // `p` has no run worktree: its handoff is read from `origin/run/p`, as its local branch has none.
    const pHandoff = "show origin/run/p:docs/plans/active/p.md";
    const git = mockGit({ [pHandoff]: "# p\n\n## Work map\n\n- `scripts/w.ts`\n", show: gitFail("fatal: invalid object name", "no-such-ref") });
    const w = fakes(root, { git });
    assert.equal(await sessionBuild(root, args("a", { action: "footprint", paths: ["scripts/x.ts", "scripts/w.ts", "scripts/z.ts"] }), w.deps), 0);
    assert.equal(await sessionBuild(root, args("a", { action: "footprint", paths: ["scripts/z.ts"] }), w.deps), 0);
    assert.deepEqual(w.lines, ["run-story: a footprint overlaps o: scripts/x.ts", "run-story: a footprint overlaps p: scripts/w.ts", "run-story: a footprint overlaps no story under way"]);
    assert.deepEqual(gitCalls(git), Array(2).fill(["show run/p:docs/plans/active/p.md", pHandoff]).flat());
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
});

describe("run-story --session's session id", () => {
  it("is RUN_STORY_SESSION alone, when it names a transcript of the repo's main checkout or one of its worktrees", () => {
    const projects = mkdtempSync(join(tmpdir(), "session-projects-"));
    try {
      const main = "/work/repo";
      mkdirSync(join(projects, "-work-repo"));
      mkdirSync(join(projects, "-work-repo--claude-worktrees-a"));
      writeFileSync(join(projects, "-work-repo", "newest.jsonl"), "");
      writeFileSync(join(projects, "-work-repo--claude-worktrees-a", "in-worktree.jsonl"), "");
      assert.equal(sessionId(main, { RUN_STORY_SESSION: "newest" }, projects), "newest");
      assert.equal(sessionId(main, { RUN_STORY_SESSION: " in-worktree " }, projects), "in-worktree");
    } finally {
      rmSync(projects, { recursive: true, force: true });
    }
  });

  it("never guesses: unset or naming no transcript is a reason, not an id", () => {
    const projects = mkdtempSync(join(tmpdir(), "session-projects-"));
    try {
      mkdirSync(join(projects, "-work-repo"));
      writeFileSync(join(projects, "-work-repo", "newest.jsonl"), "");
      const unset = sessionId("/work/repo", {}, projects);
      assert.match((unset as { why: string }).why, /^RUN_STORY_SESSION is unset/);
      assert.match((sessionId("/work/repo", { RUN_STORY_SESSION: "  " }, projects) as { why: string }).why, /is unset/);
      assert.match((sessionId("/work/repo", { RUN_STORY_SESSION: "gone" }, projects) as { why: string }).why, /names no session of this repo: there is no gone\.jsonl/);
    } finally {
      rmSync(projects, { recursive: true, force: true });
    }
  });

});
