import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import { loadBacklog, next, type Story } from "./lib/backlog.ts";
import { parseStoryFile, writeStoryFile, type StoryFile } from "./lib/backlog-files.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, newPlanFile, planFile, runStateDir, STORIES_DIR, storyFile } from "./lib/plan-paths.ts";
import { agentArgs, type AgentLaunch } from "./lib/run-queue-procs.ts";
import { plannerPrompt } from "./lib/run-queue-prompts.ts";
import {
  backlogSpentLine,
  blockingDirtyPaths,
  buildReads,
  defaultCeiling,
  phaseForecast,
  planPhases,
  plannerBudget,
  reportOutcome,
  reportUnits,
  planBudgetCheck,
  remainingLine,
  storySpentLine,
} from "./lib/run-queue-state.ts";
import { writeCarryover } from "./lib/run-queue-planning.ts";
import { ledgerFile } from "./lib/run-queue-standing.ts";
import { refillFront } from "./lib/backlog-standing.ts";
import { MERGE_REBASES } from "./lib/run-queue-phases.ts";
import { NO_STANDING, parseSettings, settingsPath, type RunLimits } from "./lib/run-queue-settings.ts";
import { askReload, askStop, launchRefusal, lockPath, readLock, takeLock, USAGE, writeLock } from "./lib/runner-lock.ts";
import { INDEX_LOCK_PAUSE_MS, QueueRun, statusLines } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { parseArgs } from "./lib/run-queue-args.ts";
import { forgetStore, storeFor } from "./lib/backlog-store-for.ts";
import { seedPriority, seedRoot, seedState } from "./lib/backlog-store-seed.ts";
import { RunError } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { planWith, storyOf, backlogRoot, world, limitsOf, settingsOf, addLone, smallRun, type World, type WorldOptions, putStory, writeStoryFileOf } from "./lib/run-queue-world.ts";

/** Story `id`'s file in the checkout at `root`, which holds none of its record. */
function fileOf(root: string, id: string): StoryFile {
  const path = storyFile(root, id);
  return parseStoryFile(id, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
}

/** As the user does in an editor: rewrites the body of story `id`'s file in the checkout at `root`. */
function editBody(root: string, id: string, edit: (body: string) => string): void {
  writeStoryFile(root, { ...fileOf(root, id), body: edit(fileOf(root, id).body) });
}

/** Each commit a run branch gets from here on, as its message and the paths it carries, through the world's git hook. */
function branchCommits(w: World): { message: string; paths: string[] }[] {
  const commits: { message: string; paths: string[] }[] = [];
  w.gitHook = (cwd, args) => {
    if (cwd !== w.root && args[0] === "commit") commits.push({ message: args[2]!, paths: args.slice(args.indexOf("--") + 1) });
    return null;
  };
  return commits;
}

/** As the user does once each decision is settled: deletes story `id`'s `parked` flag on main. */
function unpark(root: string, id: string): void {
  const { parked: _parked, ...file } = fileOf(root, id);
  writeStoryFile(root, file);
}

describe("run-queue state", () => {
  it("says what is left: the current plan's phases, then the stories the runner would take after it", () => {
    assert.equal(remainingLine([{ phases: ["P1", "P2", "P3"], phase: "P2" }, {}], "b", 1), "left: 1 phase(s) of b; 2 stories after it (1 planned with 2 phase(s), 1 not planned yet)");
    assert.equal(remainingLine([{}], "b", 0, "; x"), "left: 0 phase(s) of b; 1 story after it (1 not planned yet); x");
    assert.equal(remainingLine([], "a", 2), "left: 2 phase(s) of a; no story after it");
  });

  it("budgets the planner to the room under the ceiling, or a fresh window when not one phase fits", () => {
    assert.deepEqual(plannerBudget(50, { phasePrice: 1, ceiling: 98 }), { maxPhases: 48, fresh: false });
    assert.deepEqual(plannerBudget(97.5, { phasePrice: 1, ceiling: 98 }), { maxPhases: 98, fresh: true });
    assert.deepEqual(plannerBudget(40, { phasePrice: 1, ceiling: 45 }), { maxPhases: 5, fresh: false });
  });

  it("checks a whole plan's budget as phases times the phase price", () => {
    assert.deepEqual(planBudgetCheck(80, 18, { phasePrice: 1, ceiling: 98 }), { fits: true, forecast: 18 });
    assert.deepEqual(planBudgetCheck(80, 19, { phasePrice: 1, ceiling: 98 }), { fits: false, forecast: 19, room: 18 });
  });

  it("forecasts a phase from this run's unit costs first, then earlier stories', else 1 point", () => {
    assert.equal(phaseForecast(4, [], []), 1);
    assert.equal(phaseForecast(4, [], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
    assert.equal(phaseForecast(2, [{ phase: "P1", units: 4, delta: 4 }], [{ phase: "P1", units: 2, delta: 1 }]), 2.5);
  });

  it("pools whole-point deltas over units, and passes over a pool that reads 0", () => {
    // 1 point over 4 + 4 units, not the median of 0 and 0.25.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }, { phase: "P2", units: 4, delta: 1 }], []), 0.625);
    // This run's phases read 0: the earlier stories' pool stands in.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 1 }, { phase: "P2", units: 2, delta: 0 }]), 1.25);
    // Every pool reads 0: 1 point, as with no history.
    assert.equal(phaseForecast(4, [{ phase: "P1", units: 4, delta: 0 }], [{ phase: "P1", units: 2, delta: 0 }]), 1);
  });

  it("sums a story's and the backlog's cost, counting steps with no cost recorded apart", () => {
    const alpha = { id: "alpha", spent: [{ step: "planning", points: 2, usd: 1.5 }, { step: "phase P1", points: 3.25, usd: 4.25 }] };
    const beta = { id: "beta", spent: [{ step: "planning", points: 1, usd: 0.75 }, { step: "phase P1", points: null }] };
    assert.equal(storySpentLine(alpha), "alpha cost $5.75: planning $1.50, phase P1 $4.25");
    assert.equal(storySpentLine(beta), "beta cost $0.75 (1 step(s) with no cost recorded, so at least that): planning $0.75, phase P1 ?");
    assert.equal(storySpentLine({ id: "gamma" }), "gamma has no cost recorded");
    assert.equal(backlogSpentLine([alpha, beta, {}]), "$6.50 (1 step(s) with no cost recorded, so at least that) over 2 stories");
    assert.equal(backlogSpentLine([alpha]), "$5.75 over 1 story");
  });

  it("names phases as conduct takes them", () => {
    assert.deepEqual(planPhases(planWith(2)), [
      { name: "P1", kind: "units", units: 2, wave: 2 },
      { name: "P2", kind: "units", units: 2, wave: 2 },
    ]);
    assert.deepEqual(
      planPhases(planWith(1, "Phase ")).map((p) => p.name),
      ["1"],
    );
  });

  it("reads a report's outcome and units in either style", () => {
    assert.equal(reportOutcome("- Outcome: DONE\n- Units: 4 (A, B)"), "DONE");
    assert.equal(reportOutcome("- **Outcome:** `PARTIAL` after U2"), "PARTIAL");
    assert.equal(reportOutcome("- Outcome: BLOCKED on U3"), "BLOCKED");
    assert.equal(reportOutcome("no outcome"), null);
    assert.equal(reportUnits("- Units: 4 (A, B)"), 4);
  });

  it("reads no outcome but DONE, PARTIAL and BLOCKED", () => {
    assert.equal(reportOutcome("- **Outcome:** `SPLIT` after U2"), null);
    assert.equal(reportOutcome("- Outcome: STOPPED"), null);
  });

  /** The status entries of `git status --porcelain=v1` lines, as `statusEntries` reads them. */
  const entries = (...lines: string[]) => lines.map((l) => ({ code: l.slice(0, 2), path: l.slice(3) }));

  it("keeps going past another session's notes only", () => {
    const status = entries(" M docs/meta/notes.md", "?? docs/backlog/ideas/x.md", " M docs/backlog/epics/ready/p.md", " M src/a.ts", " M docs/meta/named.md");
    assert.deepEqual(blockingDirtyPaths(status, "p", "edits `docs/meta/named.md`"), ["docs/backlog/epics/ready/p.md", "src/a.ts", "docs/meta/named.md"]);
  });

  it("keeps going past the story's own record and log files, which a cloud run writes in its run tree", () => {
    const status = entries(" M docs/plans/run-state/p/record.json", "?? docs/plans/run-state/p/cloud.log", " M docs/plans/run-state/q/record.json", " M docs/backlog/stories/p.state.json", "R  src/c.ts");
    assert.deepEqual(blockingDirtyPaths(status, "p", ""), ["docs/plans/run-state/q/record.json", "docs/backlog/stories/p.state.json", "src/c.ts"]);
  });

  it("knows which changes reach the build", () => {
    assert.equal(buildReads(["docs/meta/a.md", "README.md", "docs/backlog/x.md"]), false);
    assert.equal(buildReads(["docs/grammar/a.md"]), true);
  });

  it("writes a carryover story after its parent, in the parent's epic and priority, with a fresh id", () => {
    const parent = storyOf("a", { epic: "e.md", priority: 2 });
    const root = backlogRoot([parent, storyOf("b")]);
    const { story, change } = writeCarryover(root, parent, { id: "b", part: "the rest" });
    assert.deepEqual([story.id, story.status, story.priority], ["b-2", "todo", 2], "the parent's priority is the story's, and no file's");
    const path = `${STORIES_DIR}/b-2.md`;
    assert.deepEqual(change, { kind: "write", path, content: readFileSync(join(root, path), "utf8") }, "a carryover writes its story file alone");
    const written = fileOf(root, "b-2");
    assert.deepEqual([written.epic, written.after, written.from, written.body], ["e.md", ["a"], "a", "the rest\n"]);
    assert.equal(storeFor(root).story("b-2"), null, "no record for a file main does not have");
  });

  it("carries the parent's reload and global marks to its carryover, and adds neither to a parent without them", () => {
    const marked = storyOf("a", { epic: "e.md", priority: 1, reload: true, global: true });
    const plain = storyOf("c", { epic: "e.md", priority: 2 });
    const root = backlogRoot([marked, plain]);
    writeCarryover(root, marked, { id: "a-rest", part: "the switch" });
    writeCarryover(root, plain, { id: "c-rest", part: "the rest" });
    const [fromMarked, fromPlain] = [fileOf(root, "a-rest"), fileOf(root, "c-rest")];
    assert.deepEqual([fromMarked.reload, fromMarked.global], [true, true]);
    assert.deepEqual(["reload" in fromPlain, "global" in fromPlain], [false, false]);
  });

  it("gives a lone parent's carryover no epic, and its Design authority line", () => {
    const parent = storyOf("solo", { epic: null, priority: 1.5, body: "Fix the brief's cite messages.\n\n**Design authority:** `brief.ts`\n" });
    const root = backlogRoot([parent]);
    const { story } = writeCarryover(root, parent, { id: "solo-rest", part: "the second half" });
    assert.deepEqual([story.epic, story.priority], [null, 1.5]);
    assert.equal(fileOf(root, "solo-rest").body, "the second half\n\n**Design authority:** `brief.ts`\n");
  });
});

describe("run-queue arguments", () => {
  it("takes --resume and --ceiling, or --stop / --reload / --status, and no queue name", () => {
    assert.deepEqual(parseArgs([]), { mode: "run", resume: false });
    assert.deepEqual(parseArgs(["--resume", "--ceiling", "80"]), { mode: "run", resume: true, ceiling: 80 });
    assert.deepEqual(parseArgs(["--stop"]), { mode: "stop", resume: false });
    assert.deepEqual(parseArgs(["--stop", "after-story"]), { mode: "stop", resume: false, when: "after-story" });
    assert.deepEqual(parseArgs(["--reload"]), { mode: "reload", resume: false });
    assert.deepEqual(parseArgs(["--status"]), { mode: "status", resume: false });
    assert.throws(() => parseArgs(["g"]), /the runner takes no queue name \(there is one queue, the product backlog\): g/);
    assert.throws(() => parseArgs(["--target", "80"]), /unknown option --target/);
    assert.throws(() => parseArgs(["--ceiling", "0"]), /--ceiling needs a percentage/);
    assert.deepEqual(parseArgs(["--stories", "2"]), { mode: "run", resume: false, stories: 2 });
    assert.throws(() => parseArgs(["--stories", "0"]), /--stories needs a whole number/);
    assert.throws(() => parseArgs(["--stories", "1.5"]), /--stories needs a whole number/);
    assert.throws(() => parseArgs(["--plans", "2"]), /unknown option --plans/);
    assert.throws(() => parseArgs(["--fast"]), /unknown option/);
  });

  it("takes the standing settings' flags", () => {
    assert.deepEqual(parseArgs(["--phase-price", "2", "--planner", "fable/high", "--checker", "opus/medium"]), {
      mode: "run",
      resume: false,
      phasePrice: 2,
      planner: { model: "fable", effort: "high" },
      checker: { model: "opus", effort: "medium" },
    });
    assert.throws(() => parseArgs(["--phase-price", "0"]), /--phase-price needs a positive number/);
    assert.throws(() => parseArgs(["--planner", "fable"]), /--planner needs MODEL\/EFFORT/);
  });
});

describe("run-queue loop", () => {
  it("plans, checks the plan budget, runs each phase and merges, then starts the retro", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.match(w.agents[0]!.prompt, /at most 88 phases/);
    assert.match(w.agents[1]!.prompt, /Each step's cost: alpha cost .*planning/, "the retro sees what planning cost");
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"));
  });

  it("records each step's usage and cost, logs the story's total after the retro and the backlog's at the end", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // Each session records its cost as it ends: the planner $1.50, each phase's conductor $2, the retro $0.25.
    const record = (id: string, session: string, usd: number) => w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [session, usd]]));
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      const run = await agent(launch);
      record(launch.id, launch.role, launch.role === "planner" ? 1.5 : 0.25);
      return run;
    };
    const phase = w.deps.phase;
    w.deps.phase = async (cwd, id, name, rest, model, fableOverride) => {
      const run = await phase(cwd, id, name, rest, model, fableOverride);
      record(id, `phase ${name}`, 2);
      return run;
    };
    // Readings: planning before/after, run, P1 before/after, P2 before/after, retro before/after, optimize before/after.
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.story("alpha");
    assert.deepEqual(alpha.spent, [
      { id: "runner-1", step: "planning", points: 2, usd: 1.5 },
      { id: "runner-2", step: "phase P1", points: 3, usd: 2, model: "opus" },
      { id: "runner-3", step: "phase P2", points: 5, usd: 2, model: "opus" },
      { id: "runner-4", step: "retro", points: 1, usd: 0.25, exit: 0 },
      { id: "runner-5", step: "optimize", points: 0, usd: 0 },
    ]);
    assert.ok(lines.some((l) => /^run-queue: alpha phase P2 cost \$2\.00 in \S+; 7d 20%$/.test(l)), lines.join("\n"));
    assert.ok(lines.includes("run-queue: alpha cost $5.75: planning $1.50, phase P1 $2.00, phase P2 $2.00, retro $0.25"));
    assert.ok(lines.includes("run-queue: alpha cost $5.75: planning $1.50, phase P1 $2.00, phase P2 $2.00, retro $0.25, optimize $0.00"));
    assert.equal(lines.at(-1), "run-queue: the backlog used $5.75 over 1 story in all");
  });

  it("records the step a stop ends, and logs the backlog's usage so far", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // main moved after the last phase, the rebase conflicts, and the merger (no result) hands it to the user: a stop
    // inside the rebase step.
    w.gitHook = (_cwd, args) =>
      w.phases.length === 2 && args[0] === "merge-base" && args[1] === "--is-ancestor"
        ? { ok: false, out: "", reason: "other" }
        : w.phases.length === 2 && args[0] === "rebase"
          ? { ok: false, out: "CONFLICT (content): Merge conflict in X", reason: "conflict" }
          : null;
    w.usage = [10, 12, 12, 12, 15, 15, 20, 20, 21, 21, 21, 21, 23];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const alpha = w.story("alpha");
    assert.match(alpha.stop!.reason, /rebase onto main needs the user/);
    assert.deepEqual(alpha.spent, [
      { id: "runner-1", step: "planning", points: 2, usd: 0 },
      { id: "runner-2", step: "phase P1", points: 3, usd: 0, model: "opus" },
      { id: "runner-3", step: "phase P2", points: 5, usd: 0, model: "opus" },
      { id: "runner-4", step: "retro", points: 1, usd: 0, exit: 0 },
      { id: "runner-5", step: "optimize", points: 0, usd: 0 },
      { id: "runner-6", step: "rebase", points: 2, usd: 0 },
    ]);
    assert.equal(lines.at(-1), "run-queue: the backlog has used $0.00 over 1 story so far");
  });

  it("rebases onto main before a phase when main moved, with no verify, and records the step", async () => {
    const w = world(["alpha"]);
    const calls: string[] = [];
    let verifies = 0;
    w.deps.npm = async (_cwd, script) => {
      if (script === "verify") verifies++;
      return true;
    };
    // main moves while P1 runs; the rebase before P2 catches the branch up.
    let moved = false;
    w.afterPhase = (n) => {
      if (n === 1) moved = true;
    };
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rebase") {
        calls.push(`rebase after ${w.phases.length}`);
        moved = false;
      }
      return args[0] === "merge-base" && args[1] === "--is-ancestor" && moved ? { ok: false, out: "", reason: "other" } : null;
    };
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(calls, ["rebase after 1"]);
    assert.equal(verifies, 0, "the next conductor's baseline takes main in");
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "rebase before phase P2"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("rebases the merge again while main moves during it, and stops after MERGE_REBASES rounds", async () => {
    for (const landings of [1, MERGE_REBASES]) {
      const w = world(["alpha"]);
      const lines: string[] = [];
      w.deps.log = (line) => lines.push(line);
      // After the last phase main is ahead; during each of the first `landings` rebases another commit lands on it.
      let behind = true;
      let left = landings;
      w.gitHook = (_cwd, args) => {
        if (w.phases.length !== 2) return null;
        if (args[0] === "rebase") {
          if (left > 0) left--;
          else behind = false;
        }
        return args[0] === "merge-base" && args[1] === "--is-ancestor" && behind ? { ok: false, out: "", reason: "other" } : null;
      };
      w.usage = [10];
      const code = await new QueueRun(w.deps, { resume: false }).run();
      const rounds = lines.filter((l) => /alpha rebasing run\/alpha onto main \(rebase\)$/.test(l)).length;
      if (landings < MERGE_REBASES) {
        assert.equal(code, 0);
        assert.equal(rounds, landings + 1);
        assert.ok(lines.includes("run-queue: alpha main moved during the rebase or the verify; rebasing again (round 2 of 3)"));
        assert.equal(w.story("alpha").status, "done");
        assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"));
      } else {
        assert.equal(code, 3);
        assert.equal(rounds, MERGE_REBASES);
        assert.match(w.story("alpha").stop!.reason, /main moved past run\/alpha during each of 3 rebases; resume to rebase again/);
        assert.ok(!w.commits.some((c) => c.startsWith("merge --no-ff")));
      }
    }
  });

  it("a conflict between phases goes to the run merger, which settles it or stops the runner", async () => {
    for (const outcome of ["rebased", "stopped"] as const) {
      const w = world(["alpha"]);
      // main moved during P1, and the plain rebase before P2 conflicts.
      w.gitHook = (_cwd, args) =>
        w.phases.length === 1 && args[0] === "merge-base" && args[1] === "--is-ancestor"
          ? { ok: false, out: "", reason: "other" }
          : w.phases.length === 1 && args[0] === "rebase" && args[1] === "main"
            ? { ok: false, out: "CONFLICT (content): Merge conflict in X", reason: "conflict" }
            : null;
      const agent = w.deps.agent;
      w.deps.agent = async (launch) => (launch.role === "run-merger" ? { session: "m", exit: 0, result: { outcome, note: "both sides changed X" }, log: "log" } : agent(launch));
      w.usage = [10];
      const code = await new QueueRun(w.deps, { resume: false }).run();
      if (outcome === "rebased") {
        assert.equal(code, 0);
        assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
      } else {
        assert.equal(code, 3);
        assert.deepEqual(w.phases, ["alpha:P1"]);
        assert.match(w.story("alpha").stop!.reason, /rebase onto main needs the user: both sides changed X/);
      }
    }
  });

  it("never rebases before a partial phase's rest, and waits while the worktree has uncommitted changes", async () => {
    const w = world(["alpha"]);
    const rebases: number[] = [];
    // main moved from the start; P1 is partial, so its rest runs on the old base; a dirty tree defers the next one.
    w.outcomes = ["PARTIAL"];
    let dirtyOnce = true;
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rebase") rebases.push(w.phases.length);
      if (args[0] === "status" && args[1] === "--porcelain=v1" && w.phases.length === 0 && dirtyOnce) {
        dirtyOnce = false;
        return { ok: true, out: " M docs/meta/doc-style.md\0" };
      }
      return args[0] === "merge-base" && args[1] === "--is-ancestor" ? { ok: false, out: "", reason: "other" } : null;
    };
    w.usage = [10];
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases.slice(0, 3), ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    // Deferred before P1, none before P1's rest, then before P2, and the end-of-run rebase, whose rounds main (never
    // caught up here) uses up.
    assert.deepEqual(rebases, [2, ...Array<number>(MERGE_REBASES).fill(3)]);
  });

  it("writes the planner's carryover story after its story and runs it next", async () => {
    const w = world(["alpha", "beta"], { carryover: true });
    w.usage = [10];
    w.limits = limitsOf({ stories: 2 });
    const branch = branchCommits(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.stories().map((e) => `${e.id}:${e.status}`),
      ["alpha-rest:done", "alpha:done", "beta:todo"],
      "the carryover is in alpha's epic, so it ranks above beta's",
    );
    const rest = w.story("alpha-rest");
    assert.deepEqual([rest.epic, rest.priority, rest.after, rest.from, rest.body], ["alpha-epic.md", 1, ["alpha"], "alpha", "the rest\n"]);
    // The carryover's file is committed on its parent's run branch and its priority staged there: main gets the merges alone.
    assert.deepEqual(branch[0], { message: "alpha: carryover story alpha-rest", paths: [`${STORIES_DIR}/alpha-rest.md`] });
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit"), []);
    const sent = w.store.events().flatMap((e) => (e.command.kind === "planned" || e.command.kind === "priority-staged" ? [[e.by, e.command]] : []));
    assert.deepEqual(sent.slice(0, 2), [
      ["runner", { kind: "planned", id: "alpha", phases: ["P1", "P2"], small: false, carryover: "alpha-rest" }],
      ["runner-carryover", { kind: "priority-staged", id: "alpha", story: "alpha-rest", value: 1 }],
    ]);
    const restPrompt = w.agents.find((a) => a.role === "planner" && a.id === "alpha-rest")!.prompt;
    assert.match(restPrompt, /Story `[^`]*stories\/alpha-rest\.md`, of the epic `[^`]*ready\/alpha-epic\.md`/);
  });

  it("trims a plan that does not fit once, then runs the part that does", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    // Planning sees 10%; by the plan budget check other work has taken the window to 96%: room for 2 phases, not 3.
    // Readings: planning before/after, run, trim before/after, run, phase before, then 97.5 after it.
    w.usage = [10, 96, 96, 96, 96, 96, 96, 97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const [alpha, rest] = [w.story("alpha"), w.story("alpha-rest")];
    assert.match(w.agents.find((a) => a.tag === "trim")!.prompt, /at most 2 phases/);
    // The trimmed plan has one phase, which ran; the carryover story then plans for a fresh window and stops at the check.
    assert.equal(alpha.status, "done");
    assert.match(rest.stop!.reason, /^window:/);
  });

  it("stops at the window after planning, keeps the plan, and runs it on --resume", async () => {
    const w = world(["alpha"]);
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    let story = w.story("alpha");
    assert.equal(story.status, "planned");
    assert.match(story.stop!.reason, /^window: 2 phase\(s\) forecast at 2 points/);
    assert.match(w.agents[0]!.prompt, /plan for a fresh window/);
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a stopped story waits for --resume");
    w.usage = [5];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    story = w.story("alpha");
    assert.equal(story.status, "done");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
  });

  it("tells the planner and checker the unit cap, and sends a plan over it back to the planner without a checker", async () => {
    const ok = world(["alpha"]);
    ok.usage = [10];
    assert.equal(await new QueueRun(ok.deps, { resume: false }).run(), 0);
    for (const a of ok.agents.filter((a) => a.role !== "retro")) assert.match(a.prompt, /wave may hold at most 4 units, the machine's `MAX_WORKERS`/);
    const w = world(["alpha"], { unitCap: 1 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "planner"],
    );
    assert.match(w.agents[1]!.prompt, /- phase P1 runs 2 units at once, over this machine's unit cap of 1/);
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: phase P1 runs 2 units/);
  });

  it("the planner revises by going on with the session that wrote the plan, recorded once", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.checkHook = (count) => (count === 0 ? { issues: ["unit B1 (phase 1): cite x.md#gone: no such section"], notes: ["`src/gone.ts` is not in the worktree"] } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.agents.filter((a) => a.id === "alpha" && a.role !== "retro");
    assert.deepEqual(
      alpha.map((a) => `${a.role}:${a.tag ?? ""}:${a.resume ?? ""}`),
      ["planner::", "planner:revise:s-1"],
    );
    assert.equal(w.checks, 2, "the revised plan is checked again");
    const revise = alpha[1]!.prompt;
    assert.match(revise, /The queue's plan check, a script .*found issues in your plan/);
    assert.match(revise, /- unit B1 \(phase 1\): cite x\.md#gone/);
    assert.match(revise, /- `src\/gone\.ts` is not in the worktree/, "a note goes to the planner beside an issue");
    assert.match(revise, /alpha-planner-revise\.json/);
    assert.doesNotMatch(revise, /Standing request/, "the resumed session has the story already");
    const sessions = w.story("alpha").sessions ?? [];
    assert.equal(sessions.filter((s) => s === "s-1").length, 1);
  });

  it("a resumed agent launch passes --resume in place of a new session id", () => {
    const launch: AgentLaunch = { role: "planner", id: "p", model: "opus", effort: "high", prompt: "go", cwd: "/wt" };
    const fresh = agentArgs(launch, "new-id");
    assert.deepEqual(fresh.slice(-2), ["--session-id", "new-id"]);
    const resumed = agentArgs({ ...launch, resume: "old-id" }, "old-id");
    assert.deepEqual(resumed.slice(-2), ["--resume", "old-id"]);
    assert.ok(!resumed.includes("--session-id"));
  });

  it("refuses to run a planned phase over this machine's unit cap", async () => {
    const w = world(["alpha"]);
    w.usage = [97.5];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").status, "planned");
    w.usage = [5];
    assert.equal(await new QueueRun({ ...w.deps, unitCap: 1 }, { resume: true }).run(), 3);
    assert.deepEqual(w.phases, []);
    assert.match(w.story("alpha").stop!.reason, /^phase P1 runs 2 units at once, over this machine's unit cap of 1 .*; run it where MAX_WORKERS is at least 2/);
  });

  it("with no standing keys in the settings file the defaults apply, and no settings file in the backlog is needed", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98 }, NO_STANDING);
    assert.deepEqual(readdirSync(join(w.root, "docs", "backlog")).filter((f) => f.endsWith(".json")), [], "the backlog holds no settings");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    const by = (role: string) => w.agents.find((a) => a.role === role)!;
    assert.deepEqual([by("planner").model, by("planner").effort], ["opus", "high"]);
    assert.deepEqual([by("retro").model, by("retro").effort], ["opus", "high"]);
    assert.match(by("planner").prompt, /each forecast at 1 points/);
  });

  it("a standing setting edited mid-run takes effect at its next use", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98 }, { checker: { model: "opus", effort: "max" } });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const retro = w.agents.find((a) => a.role === "retro")!;
    assert.deepEqual([retro.model, retro.effort], ["opus", "max"]);
    assert.ok(w.lines.includes("run-queue: settings: planner opus/high, checker opus/max, phase price 1, parallel 1"), w.lines.join("\n"));
  });

  it("the settings file's ceiling is the run's ceiling", async () => {
    const w = world(["alpha"]);
    w.usage = [49.5];
    w.limits = limitsOf({ ceiling: 50 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 50%/);
  });

  it("the settings file's stories stops after that many merges without recording a stop", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    let [alpha, beta] = [w.story("alpha"), w.story("beta")];
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal((parseSettings(w.limits!) as RunLimits).stories, 0, "the merge is counted off the file");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "with no story left the run ends at once");
    assert.equal(w.story("beta").status, "todo");
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "the next run takes the next story");
    beta = w.story("beta");
    assert.equal(beta!.status, "done");
  });

  it("the plan budget check wins over stories", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [97.5];
    w.limits = limitsOf({ stories: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^window:/);
    assert.deepEqual(w.phases, []);
  });

  it("a signal finishes the running phase, starts no new one, records no stop, and the next plain launch finishes", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(story.phase, "P2");
    assert.equal(story.rest, false);
    assert.equal(story.stop, undefined);
    assert.ok(lines.includes("run-queue: the run was stopped on request (a signal), 0 stories merged; alpha goes on at phase P2"));
    // No stop, so no stopping-early move: the phase's report stays where the conductor wrote it.
    assert.ok(existsSync(join(w.root, "wt", "alpha", "tmp", "state", "full-runs", "alpha-phase-P1.md")));
    w.signalAfterPhase = null;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("logs what is left of the backlog after each phase, a partial phase counting as left, and the stories limit", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.limits = limitsOf({ stories: 1 });
    w.outcomes = ["PARTIAL", "DONE", "DONE"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      lines.filter((l) => l.startsWith("run-queue: left:")),
      [
        "run-queue: left: 2 phase(s) of alpha; 1 story after it (1 not planned yet); the stories limit ends this run after alpha",
        "run-queue: left: 1 phase(s) of alpha; 1 story after it (1 not planned yet); the stories limit ends this run after alpha",
        "run-queue: left: 0 phase(s) of alpha; 1 story after it (1 not planned yet); the stories limit ends this run after alpha",
      ],
    );
  });

  it("words the note of a signal's 0 as a stop on request, not as the stories limit", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const left = lines.filter((l) => l.startsWith("run-queue: left:"));
    assert.deepEqual(left, ["run-queue: left: 1 phase(s) of alpha; 1 story after it (1 not planned yet); a stop on request ends this run after alpha"]);
  });

  it("a graceful stop lets a partial phase finish its rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.story("alpha").phase, "P2");
    assert.equal(w.story("alpha").stop, undefined);
  });

  it("a reload ends the run before the next phase with no stop recorded, and the next run starts that phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    let story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.equal(story.status, "running");
    assert.equal(story.phase, "P2");
    assert.equal(story.stop, undefined);
    assert.ok(!w.commits.some((c) => c.includes("stopped")), "a reload commits no stop");
    w.afterPhase = null;
    w.limits = limitsOf({ ceiling: 98 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(story.status, "done");
  });

  it("a reload lets a partial phase finish its rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    assert.equal(w.story("alpha").phase, "P2");
  });

  it("a reload between stories starts nothing, and a stopped story still waits for --resume", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual(w.agents, []);
    assert.equal(w.story("alpha").status, "todo");
    const s = world(["alpha"]);
    seedState(s.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00Z" } });
    s.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), 3);
  });

  it("a story's reload flag reloads after its merge, before the next story", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    putStory(w.root, storyOf("alpha", { priority: 1, reload: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(!w.phases.some((p) => p.startsWith("beta")));
    assert.ok(w.lines.includes("run-queue: reload after alpha: story flag"));
  });

  it("a merge that changes the runner's code does not reload: it logs the skip and notes the code as stale", async () => {
    const hook = (files: string) => (_cwd: string, args: string[]) =>
      args[0] === "rev-parse" && args[1] === "HEAD" ? { ok: true as const, out: "abc123\n" } : args[0] === "diff" && args[1] === "--name-only" ? { ok: true as const, out: files } : null;
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.gitHook = hook("scripts/lib/runner-lock.ts\0docs/meta/procedures/queues.md\0");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.merges, ["alpha", "beta"]);
    assert.ok(!w.lines.some((l) => l.includes("reload after")));
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha changed the runner's code (scripts/lib/runner-lock.ts); no reload without")), w.lines.join("\n"));
    assert.deepEqual(w.staleMarks, ["alpha scripts/lib/runner-lock.ts", "beta scripts/lib/runner-lock.ts"]);
  });

  it("stories 1 ends the run after a flagged story's merge with no reload", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    putStory(w.root, storyOf("alpha", { priority: 1, reload: true }));
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 98, stories: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.ok(!w.lines.some((l) => l.includes("reload after")));
  });

  it("each merge counts down the file's stories, keeping the user's other limits, so a reload carries the count", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 95, stories: 2 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 90, stories: 2 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false, merged: 1 }).run(), 0);
    assert.deepEqual(
      w.stories().map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.deepEqual(w.merges, ["alpha", "beta"], "each merge reports its story's id");
    assert.deepEqual(parseSettings(w.limits!), { ...settingsOf(), ceiling: 90, stories: 0, reload: false, skipRetro: false, stopAt: null, stopAfter: null }, "the standing settings stand too");
    assert.ok(lines.includes("run-queue: stories limit: 1 more story may merge in this run"));
    assert.ok(lines.includes("run-queue: 3 stories merged, no story left in the stories limit; gamma is next"));
  });

  it("a BLOCKED phase lands its run state and open decisions on main and parks its story; the next launch takes it up, with no --resume, once the story body on main settles each one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    // Like the conductor: the decisions go in the phase report only.
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n   - **Recommendation:** (a).\n2. **Which page.**\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    const alpha = w.story("alpha");
    assert.equal(alpha.stop!.reason, "phase P1 BLOCKED; read its report in docs/plans/run-state/alpha/ and its Open decisions in docs/backlog/stories/alpha.md");
    assert.equal(alpha.stop!.parked, true);
    assert.equal(alpha.status, "running");
    assert.equal(w.story("beta").status, "done");
    const blocker = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: phase P1 BLOCKED, its open decisions and run state");
    assert.ok(blocker, "one commit on main holds the blocker");
    assert.deepEqual(blocker!.slice(blocker!.indexOf("--") + 1), [`docs/plans/run-state/alpha/alpha-phase-P1.md`, `${STORIES_DIR}/alpha.md`]);
    assert.match(alpha.body, /## Open decisions\n\n1\. \*\*Which spelling\.\*\*\n[^]*\*\*Recommendation:\*\* \(a\)\.\n2\. \*\*Which page\.\*\*/);
    assert.ok(existsSync(join(runStateDir(w.root, "alpha"), "alpha-phase-P1.md")));
    assert.ok(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), "the epic stays in ready/");
    assert.ok(!existsSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md")));
    assert.ok(w.store.events().some((e) => e.command.kind === "stopped" && e.command.id === "alpha" && e.command.parked === true && /^phase P1 BLOCKED/.test(e.command.reason)), "the park is a stopped command in the store");
    assert.ok(!w.commits.some((c) => /^alpha: parked/.test(c)), "and the park commits no status of its own");
    assert.equal(w.story("alpha").parked, true, "the blocker commit sets the story's `parked` flag");
    assert.ok(lines.includes("run-queue: going on with the next story; add a **User decision (date):** line under each decision in docs/backlog/stories/alpha.md on main, then delete its `parked` flag, and the runner takes it up again at its next pick (no --resume needed)"));
    assert.ok(lines.some((l) => /^run-queue: alpha is parked \(running\): phase P1 BLOCKED/.test(l)));
    // With a decision still open and the flag set, a launch leaves it parked, --resume or not.
    const decide = (after: RegExp) => {
      assert.match(fileOf(w.root, "alpha").body, after);
      editBody(w.root, "alpha", (body) => body.replace(after, "$&\n   **User decision (2026-12-05):** settled."));
    };
    decide(/^2\. \*\*Which page\.\*\*$/m);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    // Each decision has its line on main, but the flag is still set: the story still waits.
    decide(/^ {3}- \*\*Recommendation:\*\* \(a\)\.$/m);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "the flag, not the decision lines, releases the story");
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    unpark(w.root, "alpha");
    const wt = w.deps.worktree("alpha");
    const inRun: string[] = [];
    let status = "";
    w.gitHook = (cwd, args) => {
      if (cwd !== wt) return null;
      inRun.push(args.join(" "));
      if (args[0] === "commit" && args.includes("--") && args[2]?.startsWith("alpha.md: the user's decisions")) status = readFileSync(join(wt, args[args.length - 1]!), "utf8");
      return null;
    };
    const start = w.phases.length;
    w.afterPhase = (count) => {
      if (count === start + 1) inRun.push("phase");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "a settled parked story needs no --resume");
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2", "alpha:P1:rest", "alpha:P2"]);
    assert.equal(w.story("alpha").parked, undefined);
    const rebase = inRun.indexOf("rebase main");
    const restart = inRun.findIndex((c) => c.startsWith("commit -m alpha.md: the user's decisions are recorded, phase P1 restarts -- docs/plans/"));
    assert.ok(rebase >= 0 && restart > rebase && inRun.indexOf("phase") > restart, inRun.join("\n"));
    assert.match(status, /^\*\*Status:\*\* READY; 2026-12-05: the user's decisions are recorded under Open decisions in `alpha\.md` on main, and phase P1 restarts with --rest/m);
    assert.equal(w.story("alpha").status, "done");
  });

  it("with haltOnPark on, a park starts no new story and the runner exits 3; the next launch runs as usual", async () => {
    const w = world(["alpha", "beta"], { settings: { haltOnPark: true } });
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1"], "beta never starts");
    assert.equal(w.story("alpha").stop!.parked, true);
    assert.equal(w.story("beta").status, "todo");
    assert.ok(lines.includes("run-queue: alpha parked and haltOnPark is on; no new story starts"), lines.join("\n"));
    assert.equal((parseSettings(w.limits!) as { haltOnPark: boolean | null }).haltOnPark, true, "the key stays set");
    // A park writes no stop, so the next launch goes on with beta, then exits 3 with alpha still parked.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    assert.equal(w.story("beta").status, "done");
  });

  it("takes up a story parked mid-run in the same launch once the user deletes its `parked` flag", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
      // While beta runs, the user settles alpha on main.
      if (count === 2) {
        editBody(w.root, "alpha", (body) => body.replace(/\(a\)\.$/m, "$&\n   **User decision (2026-12-05):** settled."));
        unpark(w.root, "alpha");
      }
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2", "alpha:P1:rest", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("does not take up a story parked mid-run in the same launch while its `parked` flag stays", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
      // Decision lines alone, flag left: the story keeps waiting.
      if (count === 2) {
        editBody(w.root, "alpha", (body) => body.replace(/Which spelling\.\*\*$/m, "$&\n   **User decision (2026-12-05):** settled."));
      }
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1", "beta:P1", "beta:P2"]);
    assert.equal(w.story("alpha").stop!.parked, true);
  });

  it("a parked story whose --resume rebase stops stays parked, and the next --resume rebases, notes and reruns the phase with --rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    editBody(w.root, "alpha", (body) => body.replace(/\(a\)\.$/m, "$&\n   **User decision (2026-12-05):** settled."));
    unpark(w.root, "alpha");
    const wt = w.deps.worktree("alpha");
    let refuse = true;
    const inRun: string[] = [];
    w.gitHook = (cwd, args) => {
      if (cwd !== wt) return null;
      if (args.join(" ") === "rebase main" && refuse) return { ok: false, out: "cannot rebase: You have unstaged changes.", reason: "other" };
      inRun.push(args.join(" "));
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    const stopped = w.story("alpha");
    assert.equal(stopped.stop!.parked, true, "the refused rebase keeps the park");
    assert.match(stopped.stop!.reason, /^git rebase main failed \(other\)/);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    refuse = false;
    const start = w.phases.length;
    w.afterPhase = (count) => {
      if (count === start + 1) inRun.push("phase");
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    const rebase = inRun.indexOf("rebase main");
    const restart = inRun.findIndex((c) => c.startsWith("commit -m alpha.md: the user's decisions are recorded, phase P1 restarts -- docs/plans/"));
    assert.ok(rebase >= 0 && restart > rebase && inRun.indexOf("phase") > restart, inRun.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("never runs a finished phase again, when consolidation folds it into a Done bullet", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    // Like the feelings-topic conductor after P2: P1 and P2 folded into one bullet, which reads as a phase P1 with no units.
    w.afterPhase = (count) => {
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 2) writeFileSync(file, planWith(3).replace(/^- \*\*P1,.*\n- \*\*P2,.*\n/m, "- **P1 Surveys** and **P2 The four row files.** Done 2026-12-05.\n"));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("a parked phase the plan no longer lists resumes at the next phase, fresh", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    // Like a conductor that folded its parked phase away.
    w.afterPhase = (count) => {
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 1) writeFileSync(file, readFileSync(file, "utf8").replace(/^- \*\*P1,.*\n/m, ""));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    editBody(w.root, "alpha", (body) => body.replace(/\(a\)\.$/m, "$&\n   **User decision (2026-12-05):** settled."));
    unpark(w.root, "alpha");
    let status = "";
    w.gitHook = (cwd, args) => {
      if (cwd === w.deps.worktree("alpha") && args[0] === "commit" && args.includes("--")) status ||= readFileSync(join(cwd, args[args.length - 1]!), "utf8");
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.ok(w.commits.includes("alpha.md: the user's decisions are recorded, phase P2 starts"));
    assert.match(status, /and phase P2 starts, since the plan no longer lists P1/);
  });

  it("with one epic in refining/, exits 3 with no stop, saying why its story waits, and plans it once the epic is ready", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    mkdirSync(join(w.root, EPICS_REFINING_DIR), { recursive: true });
    renameSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md"), join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop, undefined);
    assert.deepEqual(w.agents, []);
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
    assert.ok(lines.includes("run-queue:   epic alpha-epic.md (p1): 1 open, passed over"));
    assert.ok(lines.some((l) => /^run-queue: {3} {2}alpha +blocked epic in refining\/$/.test(l)));
    renameSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), join(w.root, EPICS_READY_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
  });

  it("passes over an epic whose stories are blocked, logging each block, runs the next item, then exits 3 on the blocked one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    mkdirSync(join(w.root, EPICS_REFINING_DIR), { recursive: true });
    renameSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md"), join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.stories().map((s) => `${s.id}:${s.status}:${s.stop ? "stopped" : "-"}`),
      ["alpha:todo:-", "beta:done:-"],
    );
    const passed = lines.indexOf("run-queue: epic alpha-epic.md (p1): 1 open, passed over");
    assert.ok(passed >= 0, "logged when beta is chosen");
    assert.match(lines[passed + 1]!, /^run-queue: {3}alpha +blocked epic in refining\/$/);
    assert.ok(passed < lines.findIndex((l) => l.startsWith("run-queue: beta planner starts")));
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
  });

  it("takes the items in priority order across two epics and a lone story, and plans a lone story from its body", async () => {
    const w = world(["alpha", "beta"]);
    addLone(w, "solo", 1.5);
    w.usage = [10];
    const order = next(loadBacklog(w.root));
    assert.equal(order.story?.id, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "planner").map((a) => a.id),
      ["alpha", "solo", "beta"],
    );
    const solo = w.agents.find((a) => a.role === "planner" && a.id === "solo")!.prompt;
    assert.match(solo, /Story `[^`]*stories\/solo\.md`, a lone story: its body is the whole spec\./);
    assert.match(solo, /write it into the story's body under \*\*Open decisions\*\* in `[^`]*stories\/solo\.md`/);
    assert.deepEqual(
      w.stories().map((s) => s.status),
      ["done", "done", "done"],
    );
  });

  it("ranks lone stories with epics, runs an epic's stories together whatever their own priorities, and never takes a story with no priority", async () => {
    const w = world(["alpha"]);
    addLone(w, "solo", 0.5);
    addLone(w, "mid", 1.5);
    addLone(w, "later", null);
    putStory(w.root, storyOf("alpha-2", { epic: "alpha-epic.md", priority: 5 }));
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "planner").map((a) => a.id),
      ["solo", "alpha", "alpha-2", "mid"],
    );
    assert.equal(w.story("later").status, "todo");
  });

  it("commits no status change on main: the store takes each, and the run branch carries the story file's move and its finished epic's deletion into the merge", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const branch = branchCommits(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit" || a[0] === "add"), [], "main gets the merge alone");
    const statuses = ["planned", "run-started", "finishing", "done"];
    assert.deepEqual(w.store.events().flatMap((e) => (statuses.includes(e.command.kind) ? [`${e.by} ${e.command.kind}`] : [])), statuses.map((kind) => `runner ${kind}`));
    const done = "alpha: done, its story file moved to docs/backlog/done/";
    assert.deepEqual(branch, [{ message: done, paths: [`${STORIES_DIR}/alpha.md`, `${DONE_STORIES_DIR}/alpha.md`, `${EPICS_READY_DIR}/alpha-epic.md`] }]);
    assert.deepEqual(w.commits.slice(-2), [done, "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"], "committed before the merge");
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.state.json")), "the store holds the state, in no file");
    assert.equal(storyFile(w.root, "alpha"), join(w.root, DONE_STORIES_DIR, "alpha.md"));
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.md")));
    assert.equal(w.story("alpha").status, "done");
  });
  it("with no ceiling the run's ceiling is its default: 98 when not given", async () => {
    const w = world(["alpha"]);
    w.usage = [97.5];
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 98%/);
  });

  it("the default ceiling fixed at launch binds while the settings file sets none", async () => {
    const w = world(["alpha"]);
    w.usage = [45];
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false, defaultCeiling: 40 }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 40%/);
  });

  it("the default ceiling is the use at launch plus 20, at most 98, and 98 with no reading", () => {
    assert.equal(defaultCeiling(30), 50);
    assert.equal(defaultCeiling(80), 98);
    assert.equal(defaultCeiling(null), 98);
  });

  it("a ceiling lowered mid-plan stops the run at its next phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10, 10, 10, 10, 20, 20];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 20 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.match(w.story("alpha").stop!.reason, /^phase budget check: .*phase P2.*; ceiling 20%$/);
  });

  it("stories 0 ends the run before the next phase, even of a partial one's rest, with no stop; the next launch goes on there", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARTIAL", "DONE"];
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, stories: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"]);
    const story = w.story("alpha");
    assert.equal(story.stop, undefined);
    assert.equal(story.phase, "P2");
    w.afterPhase = null;
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("stories 1 lets the running story merge, then exits 0 with no stop recorded", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 98, stories: 1 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const [alpha, beta] = [w.story("alpha"), w.story("beta")];
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
  });

  it("stories raised mid-run takes another story; a bad settings file is logged and the last good limits stand", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ stories: 1 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ stories: 2 });
      if (n === 3) w.limits = "{ stories: 3 ";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.stories().map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.ok(lines.includes("run-queue: limits: ceiling 98% (default), stories 2 left"));
    // alpha's merge wrote stories 1; the bad file is left as it is, and beta's merge counts off the last good limits.
    assert.ok(lines.some((l) => /^run-queue: the settings file is not usable \(not JSON .*\); keeping ceiling 98% \(default\), stories 1 left; planner opus\/high, checker opus\/high, phase price 1, parallel 1$/.test(l)));
    assert.equal(w.limits, "{ stories: 3 ");
  });

  it("a planner that meets a user decision moves the epic to refining/ on main and parks the story before the plan check", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      // The planner writes the decision into the epic in its worktree and moves nothing.
      mkdirSync(join(launch.cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(launch.cwd, EPICS_READY_DIR, "alpha-epic.md"), "# Epic\n\n**Priority:** 1\n\n## Open decisions\n\nwhich spelling\n");
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const reason = /blocking decision .*refining\/alpha-epic\.md` on main.*which spelling/;
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.story("alpha").stop!.parked, true);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      [],
    );
    // On main, the epic is in refining/ with the planner's Open decisions, in a commit of those two paths alone.
    assert.equal(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), false);
    assert.match(readFileSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), "utf8"), /Open decisions\n\nwhich spelling/);
    const moved = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: alpha-epic.md waits on a user decision, moved to refining")!;
    assert.deepEqual(moved.slice(moved.indexOf("--") + 1), [`${EPICS_READY_DIR}/alpha-epic.md`, `${EPICS_REFINING_DIR}/alpha-epic.md`]);
    // A resumed run leaves it parked until the user moves the epic back; then a plain launch plans it.
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.agents.length, 0);
    renameSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), join(w.root, EPICS_READY_DIR, "alpha-epic.md"));
    w.deps.agent = agent;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("alpha").stop, undefined);
  });

  it("a planner that meets a user decision on a lone story writes it into the story's body on main, which keeps it from being ready", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      writeStoryFile(launch.cwd, { ...fileOf(w.root, "solo"), body: `${fileOf(w.root, "solo").body}\n## Open decisions\n\nwhich spelling\n` });
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const solo = w.story("solo");
    assert.match(solo.stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.match(solo.body, /## Open decisions\n\nwhich spelling/);
    const written = w.mainGit.find((a) => a[0] === "commit" && a[2] === "solo: waits on a user decision, in its body")!;
    assert.deepEqual(written.slice(written.indexOf("--") + 1), [`${STORIES_DIR}/solo.md`]);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("solo").stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.equal(w.story("solo").stop!.parked, true);
  });

  it("issues that outlast the one revision stop the runner; a note alone holds nothing back", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.checkHook = () => ({ issues: ["unit B1 (phase 1): no May edit line"] });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.agents.map((a) => `${a.role}:${a.tag ?? ""}`),
      ["planner:", "planner:revise"],
    );
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: unit B1 \(phase 1\): no May edit line/);
    const noted = world(["alpha"]);
    noted.usage = [10];
    noted.checkHook = () => ({ notes: ["`src/new.ts` is not in the worktree"] });
    assert.equal(await new QueueRun(noted.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      noted.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.ok(noted.lines.includes("run-queue: alpha plan check note: `src/new.ts` is not in the worktree"));
  });

  it("a plan with more phases than its budget goes back to the planner", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    // 96% of a 98% ceiling leaves room for two phases; the fake planner writes three both times.
    w.usage = [96];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.agents[1]!.prompt, /- the plan has 3 phases, over the budget of 2/);
    assert.match(w.story("alpha").stop!.reason, /still fails the plan check after one revision: the plan has 3 phases/);
  });

  it("a small story's one phase runs with no plan budget check", async () => {
    const w = world(["alpha"], { planPhases: 1, small: true });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.ok(w.lines.includes("run-queue: planned alpha: 1 phase(s), a small story"));
    assert.ok(w.lines.some((l) => /alpha is a small story: its one phase runs with no plan budget check/.test(l)));
    assert.ok(!w.lines.some((l) => /alpha plan budget ok/.test(l)));
    assert.match(w.agents[0]!.prompt, /"small": true \| false/);
  });

  it("a plan called small that has two phases, or hands work back, gets the plan budget check", async () => {
    const two = world(["alpha"], { planPhases: 2, small: true });
    two.usage = [10];
    assert.equal(await new QueueRun(two.deps, { resume: false }).run(), 0);
    assert.ok(two.lines.some((l) => /alpha plan budget ok: 2 phase\(s\)/.test(l)));
    const carried = world(["alpha"], { planPhases: 1, small: true, carryover: true });
    carried.usage = [10];
    assert.equal(await new QueueRun(carried.deps, { resume: false }).run(), 0);
    assert.ok(carried.lines.some((l) => /alpha plan budget ok: 1 phase\(s\)/.test(l)));
    assert.ok(carried.lines.some((l) => /alpha-rest is a small story/.test(l)), "the carryover story hands nothing back, so it is small");
  });
});

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section. */
const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 1",
  "**Standing:** stories 5",
  "",
  "## Charter",
  "",
  "Make the tools faster.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
  "- **P1, the scout and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "",
].join("\n");

type StandingWorld = World & { refill: string; lines: string[]; auditorExit: number };

/** The refill story of `opt.md` the writer adds: a lone story with `standing`, kind `refill`, given priority 1. */
const REFILL_STORY: Story = { ...refillFront("opt.md"), id: "opt-refill-2026-12-05", priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" };

/**
 * A world whose backlog holds standing epic `opt.md` and its written refill story (`REFILL_STORY`). The run worktree
 * is made with the epic in it, as a checkout of main has; the refill's phase writes `added` there, and git answers the
 * run branch's added files with them; the auditor writes a log ending in its result line and exits `auditorExit`.
 * Runs one plan.
 */
function standingWorld(added: Story[], opts: WorldOptions = {}): StandingWorld {
  const w = world([], opts) as StandingWorld;
  mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
  seedPriority(w.root, { kind: "epic", id: "opt.md" }, 1, "user");
  putStory(w.root, REFILL_STORY);
  w.refill = REFILL_STORY.id;
  w.lines = [];
  w.auditorExit = 0;
  w.limits = limitsOf({ ceiling: 98, stories: 1 }, opts.settings);
  w.usage = [10];
  w.deps.log = (line) => w.lines.push(line);
  const { makeWorktree, phase, agent } = w.deps;
  w.deps.makeWorktree = (id) => {
    const made = makeWorktree(id);
    mkdirSync(join(w.deps.worktree(id), EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  w.deps.phase = async (cwd, id, name, rest, model, fableOverride) => {
    for (const s of added) writeStoryFileOf(cwd, s);
    return phase(cwd, id, name, rest, model, fableOverride);
  };
  w.gitHook = (cwd, args) => {
    if (cwd === w.root) return null;
    if (args[0] === "merge-base" && args[1] === "main") return { ok: true, out: "base\n" };
    if (args[0] === "diff" && args.includes("--diff-filter=A")) return { ok: true, out: [...added.map((s) => `${STORIES_DIR}/${s.id}.md`), `${STORIES_DIR}/${added[0]?.id ?? "x"}.state.json`, ""].join("\0") };
    return null;
  };
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role !== "auditor") return run;
    const log = join(w.root, "tmp", "logs", "queue", `auditor-${launch.id}.log`);
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, w.auditorExit === 0 ? "checked opt-a\naudit: passed 1, moved to review 0\n" : "error: the session ended\n");
    return { ...run, exit: w.auditorExit, log };
  };
  return w;
}

/** A story the refill writes: in `opt.md`, no priority, labelled `audit`. */
const written = (id: string, audit: "auto" | "review"): Story => storyOf(id, { epic: "opt.md", priority: null, kind: "dead-code", audit });

describe("run-queue standing epics", () => {
  it("a refill story with a priority is picked at the top level by it, planned from the epic's Refill section with no planner and no plan check, and audited", async () => {
    const w = standingWorld([written("opt-a", "auto"), written("opt-b", "review")], { settings: { checker: { model: "fable", effort: "medium" } } });
    const id = w.refill;
    assert.equal(next(loadBacklog(w.root)).story?.id, id, "next names the refill story at the top level");
    const plans: string[] = [];
    const hook = w.gitHook!;
    w.gitHook = (cwd, args) => {
      const plan = planFile(cwd, id);
      if (cwd !== w.root && args[0] === "commit" && plan !== null) plans.push(readFileSync(plan, "utf8"));
      return hook(cwd, args);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.mainGit.some((a) => a[0] === "commit" && a[2]?.startsWith(`refill ${id}: written`)), "the runner writes no refill story");
    assert.equal(fileOf(existsSync(storyFile(w.root, id)) ? w.root : w.deps.worktree(id), id).body, REFILL_STORY.body, "the story file is not rewritten");
    assert.ok(w.commits.includes(`${id}: plan written from the Refill section of opt.md`));
    assert.match(plans[0] ?? "", /^\*\*Epic:\*\* `opt\.md` \(refill\)$/m, "the plan names the standing epic");
    assert.ok(w.store.events().some((e) => e.command.kind === "planned" && e.command.id === id && e.command.phases.length === 1), "planned in the store, with no commit");
    assert.deepEqual(w.phases, [`${id}:P1`]);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
      "no planner and no plan checker; the audit before the retro",
    );
    const auditor = w.agents[0]!;
    assert.deepEqual([auditor.model, auditor.effort, auditor.cwd], ["fable", "medium", w.deps.worktree(id)]);
    assert.match(auditor.prompt, /standing epic `opt\.md`/);
    assert.match(auditor.prompt, /`opt-a`, `opt-b`$/);
    const story = w.story(id);
    assert.deepEqual([story.kind, story.status, story.refill], ["refill", "done", { at: "2026-12-05", written: 2, auto: 1 }]);
    assert.ok(story.spent?.some((e) => e.step === "audit"), "the audit is a measured step");
    assert.ok(w.lines.includes(`run-queue: auditor for ${id}: passed 1, moved to review 0`), w.lines.join("\n"));
    assert.ok(w.lines.includes(`run-queue: refill ${id}: 2 story(ies) written, 1 auto`));
  });

  it("removes from the epic's Source file each item a story quotes, in the refill plan's commit, and logs the count", async () => {
    const source = "docs/backlog/follow-ups.md";
    const epic = STANDING_EPIC.replace("**Standing:** stories 5\n", `**Standing:** stories 5\n**Source:** \`${source}\`\n`);
    const items = (...lines: string[]): string => ["# Follow-ups", "", "## Items", "", ...lines, ""].join("\n");
    const [quoted, open] = ["- 2026-12-01 (`a.md` P1): fix the dead link", "- 2026-12-02 (`b.md` P1): rename the field"];
    const quoting = storyOf("old", { status: "done", epic: null, body: `The part.\n\n**Items** (\`${source}\`):\n\n- 2026-12-01 (\`a.md\` P1): "fix the dead link"\n` });
    const w = standingWorld([written("opt-a", "auto")]);
    // A checkout's files: the done story's, the epic's and the source's, on main and in the run worktree.
    const seed = (root: string): void => {
      writeStoryFileOf(root, quoting);
      writeFileSync(join(root, EPICS_READY_DIR, "opt.md"), epic);
      writeFileSync(join(root, source), items(quoted, open));
    };
    putStory(w.root, quoting);
    seed(w.root);
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (id) => {
      const made = makeWorktree(id);
      seed(w.deps.worktree(id));
      return made;
    };
    const commits: string[][] = [];
    const hook = w.gitHook!;
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root && args[0] === "commit") commits.push(args);
      return hook(cwd, args);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    const id = w.refill;
    const plan = commits.find((args) => args[2] === `${id}: plan written from the Refill section of opt.md`);
    assert.ok(plan?.slice(plan.indexOf("--") + 1).includes(source), JSON.stringify(commits));
    assert.equal(readFileSync(join(w.deps.worktree(id), source), "utf8"), items(open), "the quoted item is gone, the other stays");
    assert.ok(w.lines.includes(`run-queue: ${id} refill: removed 1 follow-up item(s) a story already quotes`), w.lines.join("\n"));
  });

  it("an auditor that fails is logged, leaves the new stories with no priority, and the run goes on", async () => {
    const w = standingWorld([written("opt-a", "auto")]);
    w.auditorExit = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
    );
    assert.equal(storeFor(w.root).story("opt-a")?.priority?.value ?? null, null);
    assert.deepEqual([w.story(id).status, w.story(id).refill], ["done", { at: "2026-12-05", written: 1, auto: 1 }]);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: auditor for ${id} FAILED (exit 1`)), w.lines.join("\n"));
  });

  it("a refill that adds no story starts no auditor and records written 0", async () => {
    const w = standingWorld([]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.deepEqual(w.story(id).refill, { at: "2026-12-05", written: 0, auto: 0 });
    assert.ok(w.lines.includes(`run-queue: the refill ${id} added no story; no audit`));
  });

  it("--status shows a standing epic with its refill state", () => {
    const w = standingWorld([]);
    const epicLine = () => statusLines(loadBacklog(w.root), join(w.root, "missing.md")).find((l) => l.startsWith("epic opt.md"));
    assert.equal(epicLine(), `epic opt.md (p1, standing): 0 open, open refill ${w.refill}`);
    for (const id of ["opt-a", "opt-b"]) putStory(w.root, written(id, "review"));
    assert.equal(epicLine(), `epic opt.md (p1, standing): 2 open, open refill ${w.refill}`);
  });

  it("sets a done story's ledger opportunity to done in the commit that marks it done", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    putStory(w.root, storyOf("alpha", { opportunity: "slow-reads" }));
    const ledger = ledgerFile(w.root);
    const opportunity = (key: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", "- **Status:** open", ""].join("\n");
    mkdirSync(dirname(ledger), { recursive: true });
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads"), opportunity("other"), "## Entries", ""].join("\n"));
    const branch = branchCommits(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const statuses = [...readFileSync(ledger, "utf8").matchAll(/^### (\S+)[\s\S]*?- \*\*Status:\*\* (\S+)/gm)].map((m) => [m[1], m[2]]);
    assert.deepEqual(statuses, [
      ["slow-reads", "done"],
      ["other", "open"],
    ]);
    const done = branch.find((c) => c.message === "alpha: done, its story file moved to docs/backlog/done/, opportunity slow-reads done");
    assert.ok(done, w.commits.join("\n"));
    assert.ok(done.paths.includes(relative(w.root, ledger)), "the ledger rides in the run branch's done commit");
  });

  it("a ledger that refuses the change is logged and the story is still done", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    putStory(w.root, storyOf("alpha", { opportunity: "slow-reads" }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.ok(lines.some((l) => l.startsWith("run-queue: alpha: could not set ledger opportunity slow-reads to done")));
  });
});

describe("run-queue and the optimize launcher", () => {
  it("runs npm run optimize and waits for it after a retro that exits 0, and none after one that fails", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.detached, [`${join(w.root, "wt", "alpha")} ${join(w.root, "tmp", "logs", "queue", "optimize-alpha.log")} npm run -s optimize -- --model opus --in-place alpha`]);
    const failed = world(["alpha"]);
    failed.usage = [10];
    failed.retroExit = 1;
    assert.equal(await new QueueRun(failed.deps, { resume: false }).run(), 0);
    assert.deepEqual(failed.detached, []);
  });

  it("skips the retro and the optimize while the settings file's skipRetro is set, and still merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, skipRetro: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, []);
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro in the settings file)"));
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-4", step: "retro", points: 0, usd: 0, skipped: "skipRetro" }, "the skip is recorded");
  });

  it("skips the retro and the optimize of a small story with no incident, records the skip, and merges", async () => {
    const w = world(["alpha"], { small: true, planPhases: 1 });
    w.usage = [10];
    smallRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner"],
    );
    assert.deepEqual(w.detached, [], "no optimize");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(alpha.spent!.at(-1), { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "small story, no incident" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (small story, no incident)"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("runs the retro of a quiet story that is not small", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    smallRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["planner", "retro"],
    );
    assert.equal(w.detached.length, 1, "the optimize follows");
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (not a small story)"), w.lines.join("\n"));
    assert.ok(!w.story("alpha").spent!.some((e) => e.skipped !== undefined));
  });

  it("skips the retro and the optimize of a story with skipRetro that is not small, naming the gate's reason, and merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    smallRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    assert.deepEqual(w.captured, [], "no retro pack");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(alpha.spent!.at(-1), { id: "runner-4", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story; the gate would have run it: not a small story)"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("logs the short skip line for a story with skipRetro that the gate would skip too", async () => {
    const w = world(["alpha"], { small: true, planPhases: 1 });
    w.usage = [10];
    smallRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story)"), w.lines.join("\n"));
  });

  it("gates a story without skipRetro as before while another story carries it", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    smallRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "beta", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "retro").map((a) => a.id),
      ["alpha"],
    );
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (not a small story)"), w.lines.join("\n"));
    assert.equal(w.story("beta").spent!.find((e) => e.step === "retro")!.skipped, "skipRetro on the story");
    assert.deepEqual(w.merges, ["alpha", "beta"]);
  });

  it("counts skipRetro set on the main checkout's story file after the last phase and before the retro", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    smallRun(w);
    w.afterPhase = (count) => {
      if (count === 2) sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-4", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
  });

  it("writes the retro pack from the two commands, in order, and names it in the retro's prompt", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const cwd = join(w.root, "wt", "alpha");
    assert.deepEqual(w.captured, [`${cwd} npm run -s token-report -- --story alpha --retro`, `${cwd} npm run -s optimization-ledger -- --triage alpha`]);
    assert.equal(
      readFileSync(join(cwd, "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8"),
      "output of npm run -s token-report -- --story alpha --retro\noutput of npm run -s optimization-ledger -- --triage alpha\n",
    );
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
  });

  it("logs a failing retro pack command and lists the sessions in the retro's prompt", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.captureHook = (_cwd, _command, args) => (args.includes("token-report") ? { code: 1, stdout: "partial", stderr: "\ntoken-report: no story alpha\nat line 2\n" } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(w.lines.includes("run-queue: retro pack for alpha failed (npm run -s token-report -- --story alpha --retro: token-report: no story alpha); the retro measures on its own"), w.lines.join("\n"));
    assert.equal(w.captured.length, 1, "the triage does not run after a failure");
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.match(prompt, /Session ids \(planners, conductors, merger\): \S/);
    assert.ok(!prompt.includes("retro-pack"), prompt);
  });

  it("runs the retro of a small story that had a stop recorded and resumed", async () => {
    const w = world(["alpha"], { small: true, planPhases: 1 });
    w.usage = [97.5];
    smallRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.ok(w.story("alpha").stop, "the plan budget check stopped it");
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.agents.filter((a) => a.role === "retro").length, 1);
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (a stop was recorded)"), w.lines.join("\n"));
  });

  it("retries a main-checkout git write while another process holds index.lock", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    let locked = 1;
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root || args[0] !== "merge" || locked === 0) return null;
      locked--;
      return { ok: false, out: `fatal: Unable to create '${w.root}/.git/index.lock': File exists.`, reason: "busy" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.pauses, [INDEX_LOCK_PAUSE_MS]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("retries the merge while another process has changes staged in the main checkout", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    let staged = 2;
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root || args[0] !== "merge" || staged === 0) return null;
      staged--;
      return { ok: false, out: "error: Your local changes to the following files would be overwritten by merge:\n  docs/backlog/stories/beta.md", reason: "busy" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.pauses, [INDEX_LOCK_PAUSE_MS, INDEX_LOCK_PAUSE_MS]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("--status lists the backlog by top-level item in priority order, no-priority items last, then the ledger's open opportunities, or none", () => {
    const dir = mkdtempSync(join(tmpdir(), "run-queue-ledger-"));
    const ledger = join(dir, "optimization-ledger.md");
    const opportunity = (key: string, status: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", `- **Status:** ${status}`, ""].join("\n");
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads", "open"), opportunity("old-cause", "done"), "## Entries", ""].join("\n"));
    const w = world(["alpha"]);
    addLone(w, "later", null);
    const lines = statusLines(loadBacklog(w.root), ledger);
    assert.deepEqual(lines.slice(0, 3), ["epic alpha-epic.md (p1): 1 open", "  alpha: todo; ready", "story later (no priority): not ready yet"]);
    assert.ok(!lines.some((l) => /^planner\b/.test(l)), "the settings are main's to print, after these lines");
    assert.match(lines.at(-1)!, /^ {2}slow-reads: 2% per run; fix size: small; notified: none$/);
    assert.deepEqual(statusLines(loadBacklog(w.root), join(dir, "missing.md")).at(-1), "opportunities: none");
  });
});

describe("run-queue prompts", () => {
  const args = {
    previous: null,
    settings: { phasePrice: 1, ceiling: 98 },
    unitCap: 4,
    ask: { mode: "plan" as const, maxPhases: 3, fresh: false },
    cwd: "/wt",
    result: "/wt/r.json",
  };

  it("names the story file and its epic, and how to hand back a user decision", () => {
    const prompt = plannerPrompt({ ...args, story: { id: "pronouns", epic: "grammar-tables.md" } });
    assert.match(prompt, /Story `[^`]*stories\/pronouns\.md`, of the epic `[^`]*ready\/grammar-tables\.md`/);
    assert.match(prompt, /pronouns\.md/);
    assert.match(prompt, /Open decisions\*\* in `[^`]*ready\/`, leave the file uncommitted/);
    assert.match(prompt, /The runner moves the epic to `[^`]*refining\/` on `main`/);
    assert.match(prompt, /"outcome": "blocked"/);
    assert.match(prompt, /"carryover"/);
    const other = plannerPrompt({ ...args, story: { id: "p", epic: "x" } });
    assert.match(other, /of the epic `[^`]*ready\/x\.md`/);
  });

  it("gives a lone story its body as the whole spec, and the decision goes into that body", () => {
    const prompt = plannerPrompt({ ...args, story: { id: "solo", epic: null } });
    assert.match(prompt, /Story `[^`]*stories\/solo\.md`, a lone story: its body is the whole spec\./);
    assert.match(prompt, /write it into the story's body under \*\*Open decisions\*\* in `[^`]*stories\/solo\.md`/);
    assert.doesNotMatch(prompt, /refining/);
  });
});

describe("run-queue lock and launch checks", () => {
  /** A temp root with a lock held by `pid` (none when null) and the settings file's `text` (none when null). */
  function lockRoot(pid: number | null, text: string | null): { root: string; rel: string } {
    const root = mkdtempSync(join(tmpdir(), "run-queue-lock-"));
    if (pid !== null) writeLock(root, { pid, started: null, merged: [], stories: [] });
    if (text !== null) {
      mkdirSync(dirname(settingsPath(root)), { recursive: true });
      writeFileSync(settingsPath(root), text);
    }
    return { root, rel: relative(root, settingsPath(root)) };
  }

  it("the lock holds the run's start, the stories under way, and each merged id, through a reload", async () => {
    const w = world(["alpha", "beta"]);
    const held = takeLock(w.root, false, 4242, new Date("2026-12-05T01:00:00Z"), () => null);
    w.deps.merged = held.merged;
    w.deps.stories = held.stories;
    const steps: string[] = [];
    w.deps.step = (id, step) => {
      held.step(id, step);
      steps.push(`${id} ${readLock(w.root)!.steps?.[id] ?? "-"}`);
    };
    const seen: string[][] = [];
    w.afterPhase = () => seen.push(readLock(w.root)!.stories);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(seen, [["alpha"], ["alpha"], ["beta"], ["beta"]]);
    assert.deepEqual(steps, ["alpha retro", "alpha optimize", "alpha merge", "beta retro", "beta optimize", "beta merge"], "the retro, the optimize and the merge each show as their own step");
    assert.equal(readFileSync(lockPath(w.root), "utf8"), "4242\nstarted 2026-12-05T01:00:00.000Z\nmerged alpha beta\n", "the story and step lines are dropped once it finishes");
    held.stories(["gamma", "delta"]);
    assert.match(readFileSync(lockPath(w.root), "utf8"), /\nstory gamma delta\n$/, "one story line holds every slot's story");
    assert.deepEqual(readLock(w.root)!.stories, ["gamma", "delta"]);
    held.step("gamma", "retro");
    held.step("delta", "optimize");
    assert.match(readFileSync(lockPath(w.root), "utf8"), /\nstory gamma delta\nstep gamma retro \S+Z\nstep delta optimize \S+Z\n$/);
    assert.deepEqual(readLock(w.root)!.steps, { gamma: "retro", delta: "optimize" });
    held.step("delta", null);
    held.stories(["delta"]);
    assert.equal(readLock(w.root)!.steps, undefined, "a cleared step and a story no longer under way leave no step line");
    held.stories(["gamma", "delta"]);
    held.handOver(77);
    assert.deepEqual(readLock(w.root), { pid: 77, started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], stories: [] });
    const reloaded = takeLock(w.root, true, 88, new Date("2026-12-06T00:00:00Z"), () => null);
    assert.deepEqual(reloaded.lock, { pid: 88, started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], stories: [] }, "a reload's child keeps the start and the ids");
    const fresh = takeLock(w.root, false, 99, new Date("2026-12-06T00:00:00Z"), () => null);
    assert.deepEqual(fresh.lock, { pid: 99, started: "2026-12-06T00:00:00.000Z", merged: [], stories: [] });
  });

  it("reads a lock with a merged count and no ids, and none when there is no lock", () => {
    const { root } = lockRoot(null, null);
    assert.equal(readLock(root), null);
    mkdirSync(dirname(lockPath(root)), { recursive: true });
    writeFileSync(lockPath(root), "123\nmerged 2\n");
    assert.deepEqual(readLock(root), { pid: 123, started: null, merged: [], stories: [] });
  });

  it("launchRefusal gives the runner's launch refusals, and null when it may start", () => {
    assert.equal(launchRefusal(lockRoot(process.pid, null).root, { stories: 1 }, false), `run-queue: the runner is already running, pid ${process.pid}`);
    const none = lockRoot(null, null);
    assert.equal(launchRefusal(none.root, {}, false), `run-queue: set a limit: --stories N or --ceiling PERCENT (no ${none.rel} to take them from)\n${USAGE}`);
    assert.equal(launchRefusal(none.root, { stories: 1 }, false), null);
    const bad = lockRoot(null, "{");
    assert.match(launchRefusal(bad.root, {}, false)!, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); fix it, or pass --stories N or --ceiling PERCENT\\n`));
    const stopped = lockRoot(null, limitsOf({ stories: 0 }));
    assert.equal(launchRefusal(stopped.root, {}, false), null, "a stories 0 starts: the launch takes it back");
    assert.equal(launchRefusal(stopped.root, {}, true), null, "a reload's child starts too");
    assert.equal(launchRefusal(lockRoot(null, "{}").root, {}, false), null, "a file with no limit runs to the default ceiling");
  });

  it("askStop and askReload write the ask to a running runner's settings file, or say why not", () => {
    for (const ask of [askReload(lockRoot(null, null).root), askStop(lockRoot(null, null).root, "now")]) {
      assert.deepEqual(ask, { ok: true, message: "run-queue: the runner is not running" });
    }
    const running = lockRoot(process.pid, limitsOf({ ceiling: 90 }));
    const stop = askStop(running.root, "after-story");
    assert.equal(stop.ok, true);
    assert.ok(stop.message.startsWith(`run-queue: asked the runner (pid ${process.pid}) to stop after-story, in ${running.rel}: `), stop.message);
    assert.equal((parseSettings(readFileSync(settingsPath(running.root), "utf8")) as RunLimits).stories, readLock(running.root)?.stories.length ?? 0, "one per story under way");
    assert.deepEqual(askReload(running.root), { ok: true, message: `run-queue: asked the runner (pid ${process.pid}) to reload at its next phase or story, in ${running.rel}` });
    assert.equal((parseSettings(readFileSync(settingsPath(running.root), "utf8")) as RunLimits).reload, true);
    const bad = lockRoot(process.pid, "{");
    assert.equal(askStop(bad.root, "now").ok, false);
    assert.match(askStop(bad.root, "now").message, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); fix it, then ask the stop again$`));
    assert.match(askReload(bad.root).message, new RegExp(`^run-queue: ${bad.rel} is not usable \\(.*\\); the runner reloads only through it`));
    const missing = lockRoot(process.pid, null);
    assert.deepEqual(askReload(missing.root), { ok: false, message: `run-queue: ${missing.rel} is missing; the runner reloads only through it: fix it, or stop the runner and start it again` });
  });

  it("askStop with no settings file sends the runner SIGTERM", async () => {
    const child = spawn("sleep", ["30"]);
    const exited = new Promise<NodeJS.Signals | null>((done) => child.on("exit", (_code, signal) => done(signal)));
    const { root } = lockRoot(child.pid!, null);
    assert.deepEqual(askStop(root, "now"), { ok: true, message: `run-queue: the runner (pid ${child.pid}) has no settings file; sent SIGTERM, so it stops after its running step` });
    assert.equal(await exited, "SIGTERM");
  });
});

describe("run-queue commands", () => {
  const AT = "2026-12-07T10:00:00.000Z";
  it("apply sends a command to the store as the runner, or as the writer the options name", () => {
    const w = world(["alpha"]);
    const store = seedRoot(w.root, [storyOf("alpha")]);
    try {
      const record = new QueueRun(w.deps, { resume: false }).apply({ kind: "taken-up", id: "alpha", at: AT });
      assert.equal(record?.life.takenUp, AT);
      assert.equal(new QueueRun(w.deps, { resume: false, writer: "watcher" }).apply({ kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: 4 }), null);
      assert.deepEqual(store.events().map((e) => [e.by, e.command.kind]), [["runner", "taken-up"], ["watcher", "priority-set"]]);
      assert.throws(() => new QueueRun(w.deps, { resume: false }).apply({ kind: "run-started", id: "alpha" }), (e: unknown) => e instanceof RunError && /run-started refused/.test(e.message));
      assert.equal(store.events().length, 2);
    } finally {
      forgetStore(w.root);
    }
  });

  it("apply sends a cloud story's command alone: its waiting log lines go to its log file at the next flush, never into the store", () => {
    const w = world(["alpha", "beta"]);
    const store = seedRoot(w.root, [storyOf("alpha"), storyOf("beta")]);
    try {
      const tr = new QueueRun(w.deps, { resume: false, single: "alpha" });
      assert.equal(tr.mode.pick(tr, loadBacklog(w.root)), "alpha");
      tr.copyLine("one");
      tr.copyLine("two");
      const record = tr.apply({ kind: "taken-up", id: "alpha", at: AT });
      assert.ok(!Object.hasOwn(record?.life ?? {}, "cloudLog"));
      assert.deepEqual(store.events().map((e) => e.command.kind), ["taken-up"]);
      const file = join(runStateDir(w.deps.worktree("alpha"), "alpha"), "cloud.log");
      assert.ok(!existsSync(file), "the lines wait until a flush");
      // Another story's flush leaves them waiting.
      tr.flush("beta");
      assert.ok(!existsSync(file));
      tr.flush("alpha");
      assert.equal(readFileSync(file, "utf8"), "one\ntwo\n");
      tr.copyLine("three");
      tr.flush("alpha");
      assert.equal(readFileSync(file, "utf8"), "one\ntwo\nthree\n");
      assert.equal(store.events().length, 1);
    } finally {
      forgetStore(w.root);
    }
  });

  it("spend hands its entry back without writing it, for a later command to carry", () => {
    const w = world(["alpha"]);
    const tr = new QueueRun(w.deps, { resume: false });
    w.usage = [10, 12.5];
    tr.begin("alpha", w.root, "plan");
    const { entry, points } = tr.spend("alpha", false);
    assert.equal(points, 2.5);
    assert.equal(entry?.step, "plan");
    assert.equal(entry?.points, 2.5);
    assert.equal(w.story("alpha").spent, undefined);
    assert.deepEqual(tr.spend("alpha", false), { after: null, points: null, entry: null });
    tr.apply({ kind: "spend-recorded", id: "alpha", spent: entry! });
    assert.deepEqual(w.story("alpha").spent, [{ ...JSON.parse(JSON.stringify(entry)), id: "runner-1" }]);
  });
});
