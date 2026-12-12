// Resolves a synthetic story run (a main checkout and project folders built here, no real transcripts) and prints
// its Steps and Phases sections.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import type { Story } from "./backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import {
  checkoutRoot,
  mainCheckoutRoot,
  phaseLines,
  priceTranscript,
  readHeavyRuns,
  repoProjectDirs,
  resolveStory,
  sessionGapLines,
  sessionRoles,
  sessionSteps,
  stepLines,
  storyAnalyses,
  subagentTypes,
  windowTranscripts,
  type HeavyRun,
  type StoryAnalysis,
  type StoryRun,
} from "./token-report-story.ts";
import type { Reading } from "./usage-window-deltas.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

const ID = "demo";
const at = (hhmm: string) => `2026-01-01T${hhmm}:00.000Z`;
/** Session ids: a revise planner, a trim planner, phase 1's phase owner and its crashed first launch, a merger, a retro, an applier. */
const S = { plan: "p0000000-1", trim: "t0000000-1", c1: "c1000000-1", crashed: "x0000000-1", merger: "m0000000-1", retro: "r0000000-1", applier: "a0000000-1" };

/** A transcript from `from` to `to`: one API call at each end, `input` input tokens each, on `model`. */
function transcript(from: string, to: string, input = 1000, model = "claude-opus-5-5"): string {
  return (
    [from, to]
      .map((t, i) => JSON.stringify({ type: "assistant", timestamp: at(t), message: { id: `msg_${i}`, model, usage: { input_tokens: input }, content: [{ type: "text", text: "ok" }] } }))
      .join("\n") + "\n"
  );
}

const jsonl = (rows: object[]) => rows.map((r) => JSON.stringify(r)).join("\n") + "\n";

/** A story for `seedRoot`, which reads its id, its status and its priority. */
function story(id: string, front: Partial<Story> = {}): Story {
  return { id: storyId(id), status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: "Body.\n", ...front };
}

/** Writes story `id`'s file in `folder` (`stories` or `done`) of `at`'s backlog, with `epic`, and returns the folder's path. */
function storyFileIn(at: string, folder: "stories" | "done", id: string, epic: string | null): string {
  const dir = join(at, "docs", "backlog", folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${id}.md`), `---\n${JSON.stringify({ epic }, null, 2)}\n---\n\nBody.\n`);
  return dir;
}

let root: MainCheckout;
let projects: string;
let run: StoryRun;

before(() => {
  root = tempCheckout("story-root-");
  projects = mkdtempSync(join(tmpdir(), "story-projects-"));
  const slug = root.replace(/[^A-Za-z0-9]/g, "-");
  const mainDir = join(projects, slug);
  const runDir = join(projects, `${slug}--claude-worktrees-${ID}`);
  const otherDir = join(projects, "-elsewhere-repo");
  for (const d of [mainDir, runDir, otherDir]) mkdirSync(d, { recursive: true });

  storyFileIn(root, "done", ID, "big.md");
  const spent = (["planning", "trim", "rebase before phase 1", "phase 1", "rebase", "retro", "optimize"] as const).map((step) => ({ step, points: step === "phase 1" ? 2 : 0 }));
  seedRoot(root, [story(ID, { status: "done", epic: "big.md", priority: 1 })], { [ID]: { phases: ["1"], spent, sessions: [S.plan, S.trim, S.crashed, S.c1] } });

  const state = join(root, "tmp", "state");
  mkdirSync(join(state, "full-runs"), { recursive: true });
  writeFileSync(join(state, "full-runs", `${ID}-phase-1.md`), "# Phase 1\n");
  writeFileSync(
    join(state, "full-runs.jsonl"),
    jsonl([
      { proposal: `${ID}.md`, role: "planner", tag: "revise", session: S.plan, start: at("10:00"), end: at("10:10"), exit: 0, cost_usd: 1 },
      { proposal: `${ID}.md`, role: "planner", tag: "trim", session: S.trim, start: at("10:10"), end: at("10:15"), exit: 0 },
      { proposal: `${ID}.md`, phase: "1", rest: false, session: S.crashed, start: at("10:16") },
      { proposal: `${ID}.md`, phase: "1", rest: false, session: S.c1, start: at("10:20"), end: at("10:50"), exit: 0, report: `tmp/state/full-runs/${ID}-phase-1.md` },
      { proposal: `${ID}.md`, role: "run-merger", session: S.merger, start: at("10:51"), end: at("10:52"), exit: 0 },
      { proposal: `${ID}.md`, role: "retro", session: S.retro, start: at("10:53"), end: at("11:00"), exit: 0 },
      { proposal: `opt-${ID}.md`, role: "optimization-applier", session: S.applier, start: at("11:01"), end: at("11:05"), exit: 0 },
      { proposal: "other.md", role: "planner", session: "o0000000-1", start: at("10:00"), end: at("10:05"), exit: 0 },
    ]),
  );

  writeFileSync(join(mainDir, `${S.plan}.jsonl`), transcript("10:00", "10:10", 125000));
  writeFileSync(join(otherDir, `${S.crashed}.jsonl`), transcript("10:16", "10:18"));
  writeFileSync(join(runDir, `${S.trim}.jsonl`), transcript("10:10", "10:15"));
  writeFileSync(join(runDir, `${S.c1}.jsonl`), transcript("10:20", "10:50"));
  writeFileSync(join(runDir, `${S.merger}.jsonl`), transcript("10:51", "10:52"));
  writeFileSync(join(runDir, `${S.retro}.jsonl`), transcript("10:53", "11:00", 1000, "claude-fable-5-2"));
  writeFileSync(join(runDir, `${S.applier}.jsonl`), transcript("11:01", "11:05"));
  const subs = join(runDir, S.c1, "subagents");
  mkdirSync(subs, { recursive: true });
  for (const [name, from, to] of [["u1", "10:25", "10:35"], ["u2", "10:30", "10:45"]] as const) {
    writeFileSync(join(subs, `agent-${name}.jsonl`), transcript(from, to));
    writeFileSync(join(subs, `agent-${name}.meta.json`), JSON.stringify({ agentType: "worker", description: `unit ${name}` }));
  }
  process.env["TOKEN_REPORT_PROJECTS"] = projects;
  run = resolveStory(root, ID);
});

after(() => {
  delete process.env["TOKEN_REPORT_PROJECTS"];
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
  rmSync(projects, { recursive: true, force: true });
});

describe("finding the checkouts", () => {
  it("takes the main checkout's root from the common git folder, a checkout's from its top level, and throws on a git failure", () => {
    const run = mockGit({ "rev-parse --path-format=absolute --git-common-dir": "/repo/.git", "rev-parse --show-toplevel": "/repo/.claude/worktrees/run" });
    assert.deepEqual([mainCheckoutRoot("/repo/.claude/worktrees/run", run), checkoutRoot("/repo/.claude/worktrees/run/src", run)], ["/repo", "/repo/.claude/worktrees/run"]);
    assert.deepEqual(gitCalls(run), ["rev-parse --path-format=absolute --git-common-dir", "rev-parse --show-toplevel"]);
    assert.throws(() => checkoutRoot("/nowhere", mockGit({ "rev-parse": gitFail("fatal: not a git repository") })), /^Error: git rev-parse --show-toplevel in \/nowhere: fatal: not a git repository$/);
  });
});

describe("resolveStory", () => {
  it("lists the main checkout's project folder first, then its worktrees', and no other repo's", () => {
    const dirs = repoProjectDirs(root).map((d) => d.slice(projects.length + 1));
    const slug = root.replace(/[^A-Za-z0-9]/g, "-");
    assert.deepEqual(dirs, [slug, `${slug}--claude-worktrees-${ID}`]);
  });

  it("finds sessions across the main folder and a worktree folder", () => {
    const file = (id: string) => run.sessions.find((s) => s.id === id)?.file ?? null;
    assert.match(file(S.plan)!, new RegExp(`${root.replace(/[^A-Za-z0-9]/g, "-")}/${S.plan}\\.jsonl$`));
    assert.match(file(S.c1)!, /--claude-worktrees-demo\/c1000000-1\.jsonl$/);
  });

  it("reads a done story's file and epic from done/, and its state from the store", () => {
    assert.equal(run.epic, "big.md");
    assert.match(run.storyFile, /docs\/backlog\/done\/demo\.md$/);
    assert.deepEqual(run.state.phases, ["1"]);
  });

  it("lists a session with no transcript in this repo's folders as missing", () => {
    assert.deepEqual(run.missing, [S.crashed]);
    assert.equal(run.sessions.find((s) => s.id === S.crashed)?.file, null);
  });

  it("takes the retro's and the applier's sessions from session records the state does not name", () => {
    const roles = Object.fromEntries(run.sessions.map((s) => [s.id, s.role]));
    assert.equal(roles[S.retro], "retro");
    assert.equal(roles[S.applier], "optimization-applier");
    assert.equal(roles[S.c1], "phase-owner");
    assert.ok(!run.sessions.some((s) => s.id === "o0000000-1"));
    assert.equal(run.fullRuns.length, 7);
    assert.deepEqual(run.reports, [join(root, "tmp", "state", "full-runs", `${ID}-phase-1.md`)]);
  });

  it("reads a run worktree's own records and phase reports, which the fold has not yet carried to main, and puts its P1 owner in step phase 1", () => {
    const root4 = tempCheckout("story-root-");
    const wt = mkdtempSync(join(tmpdir(), "story-worktree-"));
    try {
      storyFileIn(root4, "stories", "four", null);
      seedRoot(root4, [story("four", { status: "running", priority: 1 })], { four: { phases: ["1"], phase: "1", spent: [{ step: phaseStep(phaseName("1")), points: 1 }], sessions: [] } });
      mkdirSync(join(wt, "tmp", "state", "full-runs"), { recursive: true });
      writeFileSync(join(wt, "tmp", "state", "full-runs", "four-phase-1.md"), "DONE\n");
      writeFileSync(
        join(wt, "tmp", "state", "full-runs.jsonl"),
        jsonl([{ schema: 2, role: "phase", story: "four", proposal: "four.md", phase: "P1", session: "d0000000-4", start: at("10:00"), end: at("10:20"), exit: 0, report: "tmp/state/full-runs/four-phase-1.md" }]),
      );
      const before = resolveStory(root4, "four", projects);
      assert.deepEqual(before.sessions, []);
      assert.deepEqual(before.reports, []);
      const four = resolveStory(root4, "four", projects, wt);
      assert.equal(four.sessions[0]?.role, "phase-owner");
      assert.equal(four.sessions[0]?.phase, "P1");
      assert.deepEqual(four.reports, [join(wt, "tmp", "state", "full-runs", "four-phase-1.md")]);
      assert.equal(sessionSteps(four).get("d0000000-4"), 0);
    } finally {
      forgetStore(root4);
      rmSync(root4, { recursive: true, force: true });
      rmSync(wt, { recursive: true, force: true });
    }
  });

  it("shows a schema 2 phase line as the phase owner, joins it with the schema 1 lines of its phase, and takes a line by its story", () => {
    const root2 = tempCheckout("story-root-");
    try {
      storyFileIn(root2, "stories", "two", null);
      seedRoot(root2, [story("two", { priority: 1 })]);
      const state = join(root2, "tmp", "state");
      mkdirSync(state, { recursive: true });
      writeFileSync(
        join(state, "full-runs.jsonl"),
        jsonl([
          { proposal: "two.md", phase: "1", rest: false, session: "a0000000-2", start: at("10:00"), end: at("10:10"), exit: 0 },
          { proposal: "two.md", phase: 1, rest: true, session: "b0000000-2", start: at("10:20"), end: at("10:30"), exit: 0 },
          { schema: 2, role: "phase", story: "two", epic: null, proposal: "two.md", phase: "P1", rest: true, session: "c0000000-2", start: at("10:40"), end: at("10:50"), exit: 0 },
          { schema: 2, role: "phase", story: "two", proposal: "two.md", phase: "P2", rest: false, session: "d0000000-2", start: at("11:00"), end: at("11:10"), exit: 0 },
          { schema: 2, role: "optimization-applier", story: "two", proposal: "opt-two.md", session: "e0000000-2", start: at("11:20"), end: at("11:25"), exit: 0 },
          { schema: 2, role: "planner", story: "other", proposal: "two.md", session: "f0000000-2", start: at("09:00"), end: at("09:05"), exit: 0 },
        ]),
      );
      const two = resolveStory(root2, "two", projects);
      const roles = Object.fromEntries(two.sessions.map((s) => [s.id, s.role]));
      assert.deepEqual(roles, { "a0000000-2": "phase-owner", "b0000000-2": "phase-owner", "c0000000-2": "phase-owner", "d0000000-2": "phase-owner", "e0000000-2": "optimization-applier" });
      // sessionRoles reads the same lines for every story: a schema 2 `phase` line is the phase owner there too.
      assert.equal(sessionRoles(root2).get("c0000000-2"), "phase-owner");
      assert.equal(sessionRoles(root2).get("f0000000-2"), "planner");
      const phases = phaseLines(two, [], []).filter((l) => l.startsWith("phase "));
      assert.equal(phases.length, 2);
      assert.match(phases[0]!, /^phase 1: 30 min · 3 launches · /);
      assert.match(phases[1]!, /^phase P2: 10 min · /);
    } finally {
      forgetStore(root2);
      rmSync(root2, { recursive: true, force: true });
    }
  });
});

describe("resolveStory's state", () => {
  /** What a state file left in the folder says, which no store here agrees with. */
  const FILED = { phases: ["1", "2"], spent: [{ step: phaseStep(phaseName("1")), points: 3 }], sessions: ["f0000000-3"] };
  let root3: MainCheckout;

  /** A folder with the story `three`, in `stories/`, and no store. */
  const makeRoot = (): string => {
    root3 = tempCheckout("story-root-");
    return storyFileIn(root3, "stories", "three", null);
  };
  const removeRoot = (): void => {
    forgetStore(root3);
    rmSync(root3, { recursive: true, force: true });
  };
  /** Runs `act` with `BACKLOG_STORE_DEFAULT=none`, under which a folder nothing was seeded for has no store at all. */
  const withNoStore = <T>(act: () => T): T => {
    const had = process.env["BACKLOG_STORE_DEFAULT"];
    process.env["BACKLOG_STORE_DEFAULT"] = "none";
    try {
      return act();
    } finally {
      if (had === undefined) delete process.env["BACKLOG_STORE_DEFAULT"];
      else process.env["BACKLOG_STORE_DEFAULT"] = had;
    }
  };

  it("takes the sessions and the spent steps from the store, over a state file left in the folder", () => {
    const dir = makeRoot();
    try {
      writeFileSync(join(dir, "three.state.json"), JSON.stringify(FILED));
      seedRoot(root3, [story("three", { status: "running" })], { three: { phases: ["1"], phase: "1", spent: [{ step: "planning", points: 1 }], sessions: ["s0000000-3"] } });
      const three = resolveStory(root3, "three", projects);
      assert.deepEqual(three.state.sessions, ["s0000000-3"]);
      assert.deepEqual(three.state.spent, [{ step: "planning", points: 1 }]);
      assert.deepEqual(three.sessions.map((s) => s.id), ["s0000000-3"]);
    } finally {
      removeRoot();
    }
  });

  it("gives a story the store has no record of an empty state, and reads no state file for it", () => {
    const dir = makeRoot();
    try {
      writeFileSync(join(dir, "three.state.json"), JSON.stringify(FILED));
      seedRoot(root3, []);
      assert.deepEqual(resolveStory(root3, "three", projects).state, {});
    } finally {
      removeRoot();
    }
  });

  it("falls back to the story's state file in a folder with no store", () => {
    const dir = makeRoot();
    try {
      writeFileSync(join(dir, "three.state.json"), JSON.stringify(FILED));
      // Git finds no clone's store in a folder outside any repository: its message, from a real run in one.
      const run = mockGit({ "rev-parse --git-common-dir": gitFail("fatal: not a git repository (or any of the parent directories): .git") });
      for (const three of [resolveStory(root3, "three", projects, undefined, run), withNoStore(() => (forgetStore(root3), resolveStory(root3, "three", projects)))]) {
        assert.deepEqual(three.state, FILED);
        assert.deepEqual(three.sessions.map((s) => s.id), ["f0000000-3"]);
      }
      assert.deepEqual(gitCalls(run), ["rev-parse --git-common-dir"]);
    } finally {
      removeRoot();
    }
  });

  it("throws the store's own line with neither a store nor a state file", () => {
    makeRoot();
    try {
      assert.throws(() => withNoStore(() => resolveStory(root3, "three", projects)), /^Error: no backlog store was provided for .*story-root-/);
    } finally {
      removeRoot();
    }
  });
});

describe("sessionRoles", () => {
  it("gives each session of a run line its role, of any story, and a phase line as the phase owner", () => {
    const roles = sessionRoles(root);
    assert.equal(roles.get(S.plan), "planner");
    assert.equal(roles.get(S.merger), "run-merger");
    assert.equal(roles.get(S.applier), "optimization-applier");
    assert.equal(roles.get("o0000000-1"), "planner");
    assert.equal(roles.get(S.c1), "phase-owner");
    assert.equal(roles.get(S.crashed), "phase-owner");
    assert.equal(roles.size, 8);
  });

  it("names no session that no run line names, and none when the file is missing", () => {
    assert.equal(sessionRoles(root).get("u0000000-1"), undefined);
    assert.equal(sessionRoles(join(root, "nowhere")).size, 0);
  });
});

describe("windowTranscripts", () => {
  const all = { since: new Date("2026-01-01T00:00:00Z"), until: null, skip: [] };

  it("returns the sessions of the main folder and of a worktree folder, each with its subagents, and no other repo's", () => {
    const found = windowTranscripts(root, all, projects);
    const mains = found.filter((x) => !x.sub).map((x) => x.session);
    assert.deepEqual([...mains].sort(), [S.applier, S.c1, S.merger, S.plan, S.retro, S.trim].sort());
    assert.equal(mains[0], S.plan);
    assert.deepEqual(found.filter((x) => x.sub).map((x) => `${x.session} ${x.type} ${x.id}`).sort(), [`${S.c1} worker u1`, `${S.c1} worker u2`]);
  });

  it("reads TOKEN_REPORT_PROJECTS when no projects folder is given, and keeps the window and the skip list", () => {
    assert.equal(windowTranscripts(root, all).length, 8);
    assert.deepEqual(windowTranscripts(root, { ...all, since: new Date(at("10:52")) }).map((x) => x.session).sort(), [S.retro, S.applier].sort());
    assert.equal(windowTranscripts(root, { ...all, until: new Date(at("10:05")) }).length, 1);
    assert.ok(!windowTranscripts(root, { ...all, skip: [S.c1] }).some((x) => x.session === S.c1));
  });

  it("skips unread a session whose file was last written before since", () => {
    const slug = root.replace(/[^A-Za-z0-9]/g, "-");
    const old = join(projects, slug, "old00000-1.jsonl");
    // Its first timestamp is inside the window, so a read would return it: only its file's date leaves it out.
    writeFileSync(old, transcript("10:00", "10:10"));
    utimesSync(old, new Date("2025-12-01T00:00:00Z"), new Date("2025-12-01T00:00:00Z"));
    try {
      const sessions = (since: Date | null) => windowTranscripts(root, { since, until: null, skip: [] }, projects).map((x) => x.session);
      assert.ok(!sessions(new Date("2025-12-31T00:00:00Z")).includes("old00000-1"));
      assert.ok(sessions(new Date("2025-12-31T00:00:00Z")).includes(S.plan));
      assert.ok(sessions(new Date("2025-11-30T00:00:00Z")).includes("old00000-1"));
      assert.ok(sessions(null).includes("old00000-1"));
    } finally {
      rmSync(old);
    }
  });
});

describe("steps", () => {
  it("maps a trim planner to trim, a revise planner to planning, and a merger to the rebase step after the phase", () => {
    const spent = run.state.spent!.map((e) => e.step);
    const step = (id: string) => spent[sessionSteps(run).get(id) ?? -1];
    assert.equal(step(S.plan), "planning");
    assert.equal(step(S.trim), "trim");
    assert.equal(step(S.c1), "phase 1");
    assert.equal(step(S.merger), "rebase");
    assert.equal(step(S.retro), "retro");
    assert.equal(step(S.applier), "optimize");
  });

  it("prints each step's sessions with dollars, the recorded cost, the tag and the window share", () => {
    const window = (label: string, used: number, t: string): Reading => ({ captured_at: Date.parse(at(t)) / 1000, source: "probe", session_id: null, label, rate_limits: { seven_day: { used_percentage: used, resets_at: 2e9 } } });
    const readings = [window(`before ${ID}.md phase 1`, 10, "10:16"), window(`after ${ID}.md phase 1`, 12, "10:50")];
    const lines = stepLines(run, storyAnalyses(run), readings);
    assert.equal(lines[0], "## Steps");
    const planner = lines.find((l) => l.includes(S.plan.slice(0, 8)))!;
    assert.match(planner, /planner: \$1\.00 \(recorded \$1\.00\) · 250k weighted · 10 min · exit 0 · claude-opus-5-5 · tag revise/);
    assert.ok(lines.indexOf(planner) === lines.indexOf("planning: 0 pts") + 1);
    assert.ok(lines.some((l) => /^phase 1: 2 pts · window 7d \+2, 5h –, 34 min$/.test(l)));
    assert.ok(lines.some((l) => /x0000000 phase-owner 1: \$\? · no transcript/.test(l)));
    assert.ok(lines.includes(`No transcript: ${S.crashed}`));
  });

  it("derives a step's points from its readings when the entry keeps no points", () => {
    const resets = "2033-05-18T03:33:20.000Z";
    const spent = [
      { step: "planning" as const, before: { used: 10, resets_at: resets }, after: { used: 11.5, resets_at: resets } },
      { step: phaseStep(phaseName("1")), before: { used: 90, resets_at: resets }, after: { used: 2, resets_at: "2033-05-25T03:33:20.000Z" } },
    ];
    const lines = stepLines({ ...run, state: { ...run.state, spent } }, storyAnalyses(run));
    assert.ok(lines.includes("planning: 1.5 pts"));
    assert.ok(lines.includes("phase 1: – pts"));
  });
});

describe("phaseLines", () => {
  it("gives a phase's critical path and the minutes its checkouts waited on the heavy lock", () => {
    const heavy = (checkout: string, asked: string, waitedMs: number): HeavyRun => ({ checkout, command: "scripts/build.mjs", asked: at(asked), waitedMs, ranMs: 60000, exit: 0, slotsHeld: 1, slots: 2 });
    const rows = [
      heavy(join(root, ".claude", "worktrees", ID), "10:30", 120000),
      heavy(join(root, "tmp", "worktrees", `${ID}.U1`), "10:40", 60000),
      heavy(join(root, ".claude", "worktrees", `${ID}x`), "10:40", 600000),
      heavy(join(root, ".claude", "worktrees", ID), "11:30", 600000),
    ];
    const lines = phaseLines(run, storyAnalyses(run), rows);
    assert.deepEqual(lines, [
      "## Phases",
      "",
      'phase 1: 30 min · 2 launches · critical path 25 min (owner 10 min + slowest subagent 15 min, worker "unit u2") · heavy lock: waited 3.0 min over 2 runs (ran 2 min)',
    ]);
  });
});

describe("sessionGapLines", () => {
  it("lists each stretch over the threshold in which none of the run's sessions ran, and none under it", () => {
    const lines = sessionGapLines(run, storyAnalyses(run), 2);
    assert.match(lines[0]!, /^  Between the run's sessions, in no transcript \(a hold, the queue, a relaunch\), over 2 min \(1\): /);
    assert.deepEqual(lines.slice(1), ["  5.0 min  2026-01-01 10:15  after t0000000 planner, before c1000000 phase-owner 1"]);
    assert.deepEqual(sessionGapLines(run, storyAnalyses(run), 10).slice(1), ["  none"]);
  });

  it("lists a phase owner's subagents by type, with their count and dollars, the costliest first", () => {
    const owner = { id: "o0000000-1", file: null, role: "phase-owner", phase: "1", tag: null, start: null, end: null, costUsd: null, exit: null };
    const sub = (type: string, usd: number | null) => ({ session: owner.id, sub: true, type, usd }) as unknown as StoryAnalysis;
    const analyses = [sub("worker", 1), sub("Explore", 0.1), sub("worker", 0.2), sub("style-editor", 0.5), { ...sub("", 0), sub: false } as StoryAnalysis];
    assert.equal(subagentTypes(owner, analyses), "worker ×2 $1.20 · style-editor $0.50 · Explore $0.10");
    assert.equal(subagentTypes(owner, [...analyses, sub("Explore", null)]), "Explore ×2 $? · worker ×2 $1.20 · style-editor $0.50");
    assert.equal(subagentTypes(owner, []), "");
  });

  it("ends a launch with no recorded end at its transcripts' last call, a worker's included", () => {
    const session = (id: string, start: string, end: string | null) => ({ id, file: `${id}.jsonl`, role: "phase-owner", phase: "1", tag: null, start: at(start), end: end && at(end), costUsd: null, exit: end ? 0 : null });
    const analysis = (sessionId: string, sub: boolean, start: string, lastAt: string) =>
      ({ session: sessionId, sub, depth: sub ? 1 : 0, type: sub ? "worker" : "", desc: sub ? "unit" : "", start: at(start), lastAt: at(lastAt), cost: 0, usd: 0, model: "claude-opus-5-5" }) as unknown as StoryAnalysis;
    const killed: StoryRun = { ...run, state: { phases: ["1"], spent: [{ step: phaseStep(phaseName("1")), points: 1 }] }, sessions: [session("k0000000-1", "10:00", null), session("c2000000-1", "10:20", "10:30")], missing: [] };
    const analyses = [analysis("k0000000-1", false, "10:00", "10:04"), analysis("k0000000-1", true, "10:01", "10:12"), analysis("c2000000-1", false, "10:20", "10:30")];
    assert.deepEqual(sessionGapLines(killed, analyses, 2).slice(1), ["  8.0 min  2026-01-01 10:12  after k0000000 phase-owner 1, before c2000000 phase-owner 1"]);
    const steps = stepLines(killed, analyses);
    const owner = steps.findIndex((l) => /^  k0000000 phase-owner 1: \$0\.00 · 0 weighted · 12 min · exit \?/.test(l));
    assert.ok(owner >= 0);
    // A phase owner's subagents are listed under it by type; a launch with none gets no such line.
    assert.equal(steps[owner + 1], "    under it: worker $0.00");
    assert.match(steps[owner + 2]!, /^  c2000000 phase-owner 1:/);
    assert.match(phaseLines(killed, analyses, [])[2]!, /^phase 1: 22 min · 2 launches · /);
  });
});

describe("reading what must be read", () => {
  it("reads a missing projects folder as none, and throws on one it cannot list", () => {
    const dir = mkdtempSync(join(tmpdir(), "story-unreadable-"));
    try {
      assert.deepEqual(repoProjectDirs(dir, join(dir, "no-projects")), []);
      writeFileSync(join(dir, "a-file"), "");
      assert.throws(() => repoProjectDirs(dir, join(dir, "a-file")), /cannot list .*a-file/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("throws on a heavy-runs line mid-file that is not JSON, or is not a heavy-lock row", () => {
    const dir = mkdtempSync(join(tmpdir(), "story-heavy-"));
    try {
      mkdirSync(join(dir, "tmp", "state"), { recursive: true });
      const row = JSON.stringify({ checkout: "/c", command: "npm run build", asked: "2026-01-01T10:00:00.000Z", waitedMs: 0, ranMs: 1, exit: 0, slotsHeld: 1, slots: 1 });
      const file = join(dir, "tmp", "state", "heavy-runs.jsonl");
      writeFileSync(file, `${row}\nnot json\n${row}\n`);
      assert.throws(() => readHeavyRuns(dir), /heavy-runs\.jsonl:2: not a JSON line/);
      writeFileSync(file, `${row}\n{"command":"x"}\n`);
      assert.throws(() => readHeavyRuns(dir), /heavy-runs\.jsonl:2: not a heavy-lock row/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prices only the calls whose usage it can read: an unpriced call adds no dollars", () => {
    const line = (id: string, usage?: object) => JSON.stringify({ type: "assistant", timestamp: "2026-01-01T10:00:00.000Z", message: { id, model: "claude-opus-5-5", ...(usage ? { usage } : {}), content: [] } });
    const t = { session: "s", sub: false, lines: [line("m1", { input_tokens: 1e6 }), line("m2"), line("m3", { inputTokens: 1e6 })], start: "2026-01-01T10:00:00.000Z", id: "", desc: "", type: "", parent: null, depth: 0 };
    assert.equal(priceTranscript(t).usd, 4);
  });
});
