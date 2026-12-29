import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

import { explainNext, loadBacklog, next } from "./lib/backlog.ts";
import { DONE_STORIES_DIR, EPICS_DIR, epicFile, epicPath, runStateDir, STORIES_DIR, storyFile, storyId, phaseName } from "./lib/plan-paths.ts";
import { agentArgs, type AgentLaunch } from "./lib/run-queue-procs.ts";
import { backlogSpentLine, blockingDirtyPaths, defaultCeiling, reportOutcome, remainingLine, storySpentLine, type StepReading } from "./lib/run-queue-state.ts";
import { countMerge, MERGE_REBASES, type PhaseLaunch } from "./lib/run-queue-phases.ts";
import { phaseArgs } from "./lib/run-queue-procs.ts";
import { NO_STANDING, type RunnerSettings } from "./lib/run-queue-settings.ts";
import { pendingReload, sendSettings, settingsStatusLines, storedSettings } from "./lib/runner-settings-store.ts";
import { fakeMachine } from "./lib/live-process-fake.ts";
import { holderOf } from "./lib/live-process.mjs";
import { askReload, askStop, launchRefusal, lockPath, readLock, takeLock, writeLock } from "./lib/runner-lock.ts";
import { QueueRun, statusLines } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { INDEX_LOCK_PAUSE_MS } from "./lib/git-run.ts";
import { seqOf, spend } from "./lib/run-queue-taken-up.ts";
import { parseArgs } from "./lib/run-queue-args.ts";
import { forgetStore, storeFor } from "./lib/backlog-store-for.ts";
import { seedRoot, seedSettings, seedState } from "./lib/backlog-store-seed.ts";
import { parkOf } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { ImpossibleEvent } from "./lib/story-states.ts";
import { storyOf, world, limitsOf, settingsOf, addLone, quietRun, type World, putStory, handoffWith, until, writeCheckResult, writeStoryFileOf } from "./lib/run-queue-world.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { loadFiles, validateFiles } from "./lib/backlog-files.ts";
import { type Checkout, runCheckout } from "./lib/checkouts.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/cli-run-queue.ts";

/** Each commit the world's run branches got, as its message and the paths it carries. */
function branchCommits(w: World): { message: string; paths: string[] }[] {
  return w.git.filter((c) => c.cwd !== w.root && c.args[0] === "commit").map(({ args }) => ({ message: args[2]!, paths: args.slice(args.indexOf("--") + 1) }));
}

/** Sets the keyword on epic `name`'s **Status:** line in the checkout at `root` to `keyword`, moving no file. */
function setEpicStatus(root: Checkout, name: string, keyword: "READY" | "REFINING"): void {
  const file = epicPath(root, epicFile(name));
  const text = readFileSync(file, "utf8");
  const changed = text.replace(/^\*\*Status:\*\* [A-Z]+/m, `**Status:** ${keyword}`);
  assert.notEqual(changed, text, `${name} had another keyword`);
  writeFileSync(file, changed);
}

/** A step's two readings as its `spent` entry keeps them: the world's readings all reset at epoch second 1. */
function readings(before: number, after: number): { before: StepReading; after: StepReading } {
  const at = "1970-01-01T00:00:01.000Z";
  return { before: { used: before, resets_at: at }, after: { used: after, resets_at: at } };
}

describe("run-queue state", () => {
  it("says what is left: the current story's phases, then the stories the runner would take after it", () => {
    assert.equal(remainingLine([{ phases: ["1", "2"] }, {}], "b", 1), "left: about 1 phase(s) of b; 2 stories after it (1 under way, 2 phase(s) in, 1 not started)");
    assert.equal(remainingLine([{}], "b", 0, "; x"), "left: about 0 phase(s) of b; 1 story after it (1 not started); x");
    assert.equal(remainingLine([], "a", 2), "left: about 2 phase(s) of a; no story after it");
  });

  it("sums a story's and the backlog's cost, counting steps with no cost recorded apart", () => {
    const alpha = { id: "alpha", spent: [{ step: phaseStep(phaseName("1")), points: 2, usd: 1.5 }, { step: phaseStep(phaseName("2")), points: 3.25, usd: 4.25 }] };
    const beta = { id: "beta", spent: [{ step: phaseStep(phaseName("1")), points: 1, usd: 0.75 }, { step: phaseStep(phaseName("2")), points: null }] };
    assert.equal(storySpentLine(alpha), "alpha cost $5.75: phase 1 $1.50, phase 2 $4.25");
    assert.equal(storySpentLine(beta), "beta cost $0.75 (1 step(s) with no cost recorded, so at least that): phase 1 $0.75, phase 2 ?");
    assert.equal(storySpentLine({ id: "gamma" }), "gamma has no cost recorded");
    assert.equal(backlogSpentLine([alpha, beta, {}]), "$6.50 (1 step(s) with no cost recorded, so at least that) over 2 stories");
    assert.equal(backlogSpentLine([alpha]), "$5.75 over 1 story");
  });

  it("reads a report's outcome from its first line, or from an older report's Outcome field", () => {
    assert.equal(reportOutcome("HANDOFF\n\n- Incidents: none"), "HANDOFF");
    assert.equal(reportOutcome("**PARKED**\n\n- Outcome: DONE"), "PARKED");
    assert.equal(reportOutcome("- Outcome: DONE\n- Units: 4 (A, B)"), "DONE");
    assert.equal(reportOutcome("- **Outcome:** `PARTIAL` after U2"), "PARTIAL");
    assert.equal(reportOutcome("- Outcome: BLOCKED on U3"), "BLOCKED");
    assert.equal(reportOutcome("no outcome"), null);
    assert.equal(reportOutcome("- **Outcome:** `SPLIT` after U2"), null, "no outcome but DONE, HANDOFF, PARKED and an older PARTIAL and BLOCKED");
    assert.equal(reportOutcome("- Outcome: STOPPED"), null);
  });

  /** The status entries of `git status --porcelain=v1` lines, as `statusEntries` reads them. */
  const entries = (...lines: string[]) => lines.map((l) => ({ code: l.slice(0, 2), path: l.slice(3) }));

  it("keeps going past another session's notes only, and the story's own record and log files, which a cloud run writes in its run tree", () => {
    const notes = entries(" M docs/meta/notes.md", "?? docs/backlog/ideas/x.md", " M docs/backlog/epics/p.md", " M src/a.ts", " M docs/meta/named.md");
    assert.deepEqual(blockingDirtyPaths(notes, "p", "edits `docs/meta/named.md`", undefined, ["docs/meta/"]), ["docs/backlog/epics/p.md", "src/a.ts", "docs/meta/named.md"]);
    assert.deepEqual(blockingDirtyPaths(entries(" M docs/meta/notes.md"), "p", "", undefined, []), ["docs/meta/notes.md"], "a note that the full check reads");
    const status = entries(" M docs/plans/run-state/p/record.json", "?? docs/plans/run-state/p/cloud.log", " M docs/plans/run-state/q/record.json", " M docs/backlog/stories/p.state.json", "R  src/c.ts");
    assert.deepEqual(blockingDirtyPaths(status, "p", ""), ["docs/plans/run-state/q/record.json", "docs/backlog/stories/p.state.json", "src/c.ts"]);
  });
});

describe("run-queue arguments", () => {
  it("takes --resume and --ceiling, or --stop / --reload / --status, the standing settings' flags, and no queue name", () => {
    assert.deepEqual(parseArgs([]), { mode: "run", resume: false });
    assert.deepEqual(parseArgs(["--resume", "--ceiling", "80"]), { mode: "run", resume: true, ceiling: 80 });
    assert.deepEqual(parseArgs(["--stop"]), { mode: "stop", resume: false });
    assert.deepEqual(parseArgs(["--stop", "after-story"]), { mode: "stop", resume: false, when: "after-story" });
    assert.deepEqual(parseArgs(["--reload"]), { mode: "reload", resume: false });
    assert.deepEqual(parseArgs(["--status"]), { mode: "status", resume: false });
    assert.throws(() => parseArgs(["g"]), /the runner takes no queue name \(there is one queue, the product backlog\): g/);
    assert.throws(() => parseArgs(["--target", "80"]), /unknown flag --target/);
    assert.throws(() => parseArgs(["--ceiling", "0"]), /--ceiling wants a percentage/);
    assert.deepEqual(parseArgs(["--stories", "2"]), { mode: "run", resume: false, stories: 2 });
    assert.throws(() => parseArgs(["--stories", "0"]), /--stories wants a whole number/);
    assert.throws(() => parseArgs(["--stories", "1.5"]), /--stories wants a whole number/);
    assert.throws(() => parseArgs(["--owner", "fable"]), /unknown flag --owner/);
    assert.throws(() => parseArgs(["--checker", "opus/medium"]), /unknown flag --checker/);
  });

  it("takes --focus-epic with an epic's file name, `.md` added when left off, or none, and refuses any other word", () => {
    assert.deepEqual(parseArgs(["--focus-epic", "my-epic.md"]), { mode: "focus", resume: false, focusEpic: "my-epic.md" });
    assert.deepEqual(parseArgs(["--focus-epic", "my-epic"]), { mode: "focus", resume: false, focusEpic: "my-epic.md" });
    assert.deepEqual(parseArgs(["--focus-epic", "none"]), { mode: "focus", resume: false, focusEpic: null });
    assert.throws(() => parseArgs(["--focus-epic", "../x"]), /--focus-epic wants an epic's file name or none, not "..\/x"/);
  });
});

describe("run-queue loop", () => {
  it("launches the owner and the runner's agents through the driver session while the run key transport says session", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ stories: 1, transport: "session" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual([...w.owners.map((o) => o.transport), ...w.agents.map((a) => `${a.role} ${a.transport}`)], ["session", "session", "retro session"], "each phase's owner and the retro");
  });

  it("runs one phase owner a phase until one reports DONE, each handoff moving the story to the next phase, merges, then starts the retro", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2", "alpha:3"]);
    assert.deepEqual(
      w.owners.map((o) => `${o.phase} ${o.rest} ${o.contextThreshold}`),
      ["alpha:1 false 300000", "alpha:2 false 300000", "alpha:3 false 300000"],
    );
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.merges, ["alpha"]);
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"));
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.match(w.agents[0]!.prompt, /Each step's cost: alpha cost .*phase 1/, "the retro sees what each phase cost");
    // Each phase clears any step for its owner's session, a handoff's checks show as the gate, and the step clears
    // once they pass; the last phase, `DONE`, has no gate.
    assert.deepEqual(w.stepMarks, ["alpha -", "alpha gate", "alpha -", "alpha -", "alpha gate", "alpha -", "alpha -", "alpha -", "alpha retro", "alpha merge", "alpha optimize"]);
  });

  it("gives a handoff that fails the handoff check one fix session on the same phase, and the story goes on", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // The first owner's handoff has none of the sections; the fix writes the good one.
    w.handoffHook = (_id, _phase, fix) => (fix ? null : "# alpha: handoff\n\nPhase 1 handed off.\n");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix", "alpha:2"]);
    const fix = w.owners[1]!;
    assert.equal(fix.rest, true);
    assert.ok(fix.fix?.length, "the fix session is given the check's issues");
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha phase 1's handoff fails the handoff check (")), w.lines.join("\n"));
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "phase 1 fix"), "the fix is a step of its own");
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.stepMarks.slice(0, 5), ["alpha -", "alpha gate", "alpha fix", "alpha gate", "alpha -"], "the fix shows as its own step, then the gate again");
  });

  it("stops a story whose handoff still fails the handoff check after its one fix", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.handoffHook = () => "# alpha: handoff\n\nPhase 1 handed off.\n";
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the handoff check after one fix: /);
  });

  it("gives a handed-off phase whose full npm test fails one fix session, then runs the gate again, and the story goes on", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const runs: string[] = [];
    w.npmHook = (_cwd, script, args) => {
      runs.push([script, ...args].join(" "));
      return script === "test" ? runs.filter((r) => r === "test").length > 1 : null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix", "alpha:2"]);
    assert.deepEqual(runs.slice(0, 4), ["verify --since main --reuse", "test", "verify --since main --reuse", "test"], "verify since main, then the full npm test, after the handoff and again after its fix");
    const fix = w.owners[1]!;
    assert.equal(fix.fix, undefined);
    assert.match(fix.gate!.join("\n"), /^`npm run -s test` fails; its output is in `tmp\/logs\/gate-2\.log`$/);
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha phase 1's handoff fails the gate (`npm run -s test` fails")), w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("stops a story whose full npm test still fails after the gate's one fix", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.npmHook = (_cwd, script) => (script === "test" ? false : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the gate after one fix: `npm run -s test` fails/);
  });

  /** The npm scripts a replayed reuse scene's gate ran: its verify since main, and its full npm test if any. */
  const gateRuns = (runs: string[]): string[] => runs.filter((r) => r === "test" || r.startsWith("verify --since"));

  it("drops from the gate's failures one that main has too, logging it and adding it to the phase's report, and fails on the branch's own", async () => {
    const both = "a.test.ts\tboth sides\n";
    for (const [onBranch, phases] of [[both, ["alpha:1", "alpha:2"]], [`${both}a.test.ts\tthe branch's\n`, ["alpha:1", "alpha:1:rest:fix"]]] as const) {
      const w = world(["alpha"]);
      w.usage = [10];
      const reruns: string[] = [];
      w.onPhase = (cwd) => void writeFileSync(join(cwd, "a.test.ts"), "x\n");
      w.npmHook = (cwd, script, args) => {
        if (script !== "test") return null;
        if (args.length) reruns.push(`${basename(cwd)}: ${args.join(" ")}`);
        return false;
      };
      w.failuresHook = (cwd) => (cwd.endsWith(".baseline") ? both : onBranch);
      const makeWorktree = w.deps.git;
      w.deps.git = (cwd, ...args) => {
        // The checkout of main the gate makes holds the file too.
        if (args[0] === "worktree" && args[1] === "add") {
          const at = args.find((a) => a.endsWith(".baseline"));
          if (at) mkdirSync(at, { recursive: true });
          if (at) writeFileSync(join(at, "a.test.ts"), "x\n");
        }
        return makeWorktree(cwd, ...args);
      };
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
      assert.deepEqual(w.phases, phases, w.lines.join("\n"));
      assert.deepEqual(reruns.slice(0, 2), ["alpha: a.test.ts", "alpha.gate.baseline: a.test.ts"]);
      const line = `run-queue: alpha: "both sides" in a.test.ts also fails on main; not the branch's`;
      assert.ok(w.lines.includes(line), w.lines.join("\n"));
      if (phases.length === 2 && phases[1] !== "alpha:2") assert.match(w.owners[1]!.gate!.join("\n"), /^`npm run -s test` fails: "the branch's" in a\.test\.ts; /);
    }
  });

  it("skips the gate's full npm test when verify passed on the owner's full run with no test key", async () => {
    const { result: r } = await replayAsync(SCENES, "reuseSkips");
    assert.equal(r.exit, 0);
    assert.deepEqual(r.w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(gateRuns(r.runs), ["verify --since main --reuse"], "one verify, no npm test, at the one gate");
    assert.ok(r.w.lines.some((l) => l.includes("the rest of the gate is skipped: `npm run -s verify -- --since main --reuse` took over the pass of abc123abc123")), r.w.lines.join("\n"));
  });

  it("runs the gate's full npm test when the reused full run holds a test key", async () => {
    const { result: r } = await replayAsync(SCENES, "reuseKeys");
    assert.equal(r.exit, 0);
    assert.deepEqual(gateRuns(r.runs), ["verify --since main --reuse", "test"]);
  });

  /** A world whose handoff closes its own file and leaves the story file to a cluster, and whose verify since main finds the new `errors`. */
  function verifyWorld(errors: Parameters<typeof writeCheckResult>[1]["errors"], passes: () => boolean = () => false): World {
    const w = world(["alpha"]);
    w.usage = [10];
    const handoff = handoffWith("alpha", "1")
      .replace("## Closed files\n\n- none", "## Closed files\n\n- `docs/plans/active/alpha.md`")
      .replace("1. D1, the rest", "1. D1, the rest: `docs/backlog/stories/alpha.md`");
    w.handoffHook = () => handoff;
    w.npmHook = (_cwd, script, args, values) => {
      if (script !== "verify" || args[0] !== "--since") return null;
      if (passes()) return true;
      writeCheckResult(values.result, { errors });
      return false;
    };
    return w;
  }

  it("fails a handed-off phase on a new verify error in a closed file: one fix, then the story stops", async () => {
    const w = verifyWorld([{ message: "docs/plans/active/alpha.md: a broken link", files: ["docs/plans/active/alpha.md"] }, { message: "docs/backlog/stories/alpha.md: left to the cluster", files: ["docs/backlog/stories/alpha.md"] }]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    const gate = w.owners[1]!.gate!;
    assert.deepEqual(gate, ["`npm run -s verify -- --since main --reuse` has 1 new error(s) in closed files or naming no file: docs/plans/active/alpha.md: a broken link"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the gate after one fix: `npm run -s verify -- --since main --reuse` has 1 new error/);
  });

  it("fails a handed-off phase whose verify names only an error that counts whoever owns its file: one fix, whose gate then passes", async () => {
    let gates = 0;
    const w = verifyWorld([{ message: "docs/backlog/stories/alpha.md: no record", files: ["docs/backlog/stories/alpha.md"], always: true }], () => gates++ > 0);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix", "alpha:2"]);
    assert.deepEqual(w.owners[1]!.gate, ["`npm run -s verify -- --since main --reuse` fails: docs/backlog/stories/alpha.md: no record"]);
  });

  it("does not fail a phase on new verify errors only in files a cluster left still owns, or on verify's test keys", async () => {
    const w = verifyWorld([{ message: "docs/backlog/stories/alpha.md: left to the cluster", files: ["docs/backlog/stories/alpha.md"] }, { message: "a test that npm test judges", later: true }]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.ok(w.lines.some((l) => l === "run-queue: alpha: 1 new error(s) of `npm run -s verify -- --since main --reuse` are in files a cluster left still owns, so they do not fail the gate"), w.lines.join("\n"));
  });

  it("parks a story whose next phase is past the phaseCap setting, before that phase runs", async () => {
    const w = world(["alpha"], { phases: 3, settings: { phaseCap: 2 } });
    w.usage = [10];
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    const park = parkOf(w.run("alpha").life)!;
    assert.deepEqual([park.by, park.phase], ["phase", "3"]);
    assert.match(park.decisions[0]!.text, /^\*\*Phase cap reached\.\*\* Story `alpha` ran 2 phase\(s\), the runner's `phaseCap`/);
    assert.match(park.decisions[0]!.text, /No landable cut was reached, so nothing merged \(`final-phase\.md#cap-cut`\): its handoff's \*\*Landable cut:\*\* line says: none \(no cluster's commits are on the branch yet\)\. Raise/);
  });

  it("launches the phase at phaseCap, its rest and its fix with --final, under both transports", async () => {
    // Phase 2 of 3 is the cap's: its handoff fails the check, so its fix runs as the final phase too; then the cap parks.
    const w = world(["alpha"], { phases: 3, settings: { phaseCap: 2 } });
    w.usage = [10];
    w.handoffHook = (_id, phase, fix) => (phase === "2" && !fix ? "# alpha: handoff\n\nPhase 2 handed off.\n" : null);
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.owners.map((o) => `${o.phase}${o.fix ? " fix" : ""} ${o.final} ${o.transport ?? "claude -p"}`), ["alpha:1 false claude -p", "alpha:2 true claude -p", "alpha:2 fix true claude -p"]);
    // Under the session transport phase 2's report has no outcome, so the story stops, and its rest on --resume is final too.
    const s = world(["alpha"], { settings: { phaseCap: 2 } });
    s.usage = [10];
    s.limits = limitsOf({ ceiling: 98, transport: "session" }, { phaseCap: 2 });
    s.outcomesBy = { alpha: ["HANDOFF", "NOPE"] };
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), 0);
    assert.equal(await new QueueRun(s.deps, { resume: true }).run(), 0);
    assert.deepEqual(s.owners.map((o) => `${o.phase} ${o.rest} ${o.final} ${o.transport}`), ["alpha:1 false false session", "alpha:2 false true session", "alpha:2 true true session"]);
    // The flag reaches conduct's arguments, with the session transport's or without.
    const launch: PhaseLaunch = { rest: true, final: true, model: "opus", effort: "high", modelOverrides: {}, contextThreshold: 200000, transport: "session" };
    const conduct = ["alpha", "2", "--model", "opus", "--effort", "high", "--context", "200000"];
    assert.deepEqual(phaseArgs("alpha", "2", launch), [...conduct, "--rest", "--transport", "session", "--final"]);
    assert.deepEqual(phaseArgs("alpha", "2", { ...launch, rest: false, transport: undefined, fix: ["an issue"] }), [...conduct, "--final", "--fix-handoff"]);
    assert.deepEqual(phaseArgs("alpha", "2", { ...launch, final: false }), [...conduct, "--rest", "--transport", "session"]);
    // The rest of a phase that ended partway says so (driver-session.md#the-driver-session).
    assert.deepEqual(phaseArgs("alpha", "2", { ...launch, ended: true }), [...conduct, "--rest", "--ended", "--transport", "session", "--final"]);
  });

  it("takes a split from the final phase's DONE: marks it with the parent's cloud, stages the parent's priority plus 0.001 or none, and adds it to each dependent's after before the merge", async () => {
    for (const parentPriority of [true, false]) {
      const w = world(["alpha", "beta"], { settings: { phaseCap: 2 } });
      w.usage = [10];
      w.limits = limitsOf({ ceiling: 98, stories: 1 }, { phaseCap: 2 });
      putStory(w.root, storyOf("alpha", { cloud: true }));
      // Two stories wait on alpha: one in its epic, and beta in an epic of its own.
      putStory(w.root, storyOf("alpha-2", { epic: "alpha-epic.md", priority: 5, after: ["alpha"] }));
      putStory(w.root, storyOf("beta", { priority: 2, after: ["alpha"] }));
      w.onPhase = (cwd, _id, phase) => {
        if (phase !== "2") return undefined;
        writeStoryFileOf(runCheckout(cwd), storyOf("alpha-rest", { epic: "alpha-epic.md", from: "alpha", priority: null, cloud: false }));
        // A parent with no priority: the user took it off mid-run.
        if (!parentPriority) sendCommand(w.root, { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: null }, "user");
        return "- Split: `alpha-rest`\n";
      };
      // With no priority the split waits on one, and so do the dependents, which wait on it: nothing is left ready.
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
      assert.equal(w.story("alpha").status, "done");
      const rest = w.story("alpha-rest");
      assert.deepEqual([rest.capSplit, rest.cloud, rest.from, rest.priority], [true, true, "alpha", parentPriority ? 1.001 : null]);
      if (parentPriority) assert.equal(storeFor(w.root).story(storyId("alpha-rest"))?.priority?.by, "runner");
      assert.deepEqual([w.story("alpha-2").after, w.story("beta").after], [["alpha", "alpha-rest"], ["alpha", "alpha-rest"]]);
      assert.ok(branchCommits(w).some((c) => c.message === "alpha: alpha-rest, split from it at the phase cap, added to the after of alpha-2, beta"));
      const taken = parentPriority ? "at priority 1.001 once alpha is done" : "with no priority, since alpha has none";
      assert.ok(w.lines.includes(`run-queue: alpha phase 2 DONE, split at the phase cap: alpha-rest takes the rest, ${taken}`), w.lines.join("\n"));
      const note = parentPriority ? "at priority 1.001, the runner's, once alpha is done" : "with no priority, so it waits on one";
      assert.ok(w.lines.includes(`run-queue: note: alpha was split at the phase cap: alpha-rest takes the rest, ${note}`), w.lines.join("\n"));
      // The stories limit ends the run at once, with nothing to explain: `next` says why the split waits.
      if (!parentPriority) assert.match(explainNext(next(loadBacklog(w.root, new Date()))), /alpha-rest +blocked no priority: split from alpha at the phase cap, it waits on one/);
    }
  });

  it("adds a split to no dependent's after that it already waits on, directly or through others, and logs each skip", async () => {
    // The 2026-12-19 case: the split waits on gamma, which waits on alpha; epsilon is reached through gamma.
    const w = world(["alpha", "beta"], { settings: { phaseCap: 2 } });
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, stories: 1 }, { phaseCap: 2 });
    putStory(w.root, storyOf("beta", { priority: 2, after: ["alpha"] }));
    putStory(w.root, storyOf("epsilon", { priority: 3, after: ["alpha"] }));
    putStory(w.root, storyOf("gamma", { priority: 4, after: ["alpha", "epsilon"] }));
    w.onPhase = (cwd, _id, phase) => {
      if (phase !== "2") return undefined;
      writeStoryFileOf(runCheckout(cwd), storyOf("alpha-rest", { epic: "alpha-epic.md", from: "alpha", priority: null, after: ["gamma"] }));
      return "- Split: `alpha-rest`\n";
    };
    // gamma's and epsilon's epics have no priority, so once alpha merges nothing is ready.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.story("beta").after, w.story("epsilon").after, w.story("gamma").after], [["alpha", "alpha-rest"], ["alpha"], ["alpha", "epsilon"]]);
    assert.ok(branchCommits(w).some((c) => c.message === "alpha: alpha-rest, split from it at the phase cap, added to the after of beta"));
    for (const [dependent, path] of [["epsilon", "alpha-rest -> gamma -> epsilon"], ["gamma", "alpha-rest -> gamma"]]) {
      const line = `run-queue: alpha: alpha-rest, split from it at the phase cap, not added to the after of ${dependent}, which it waits on (${path}): the link would close a cycle`;
      assert.ok(w.lines.includes(line), w.lines.join("\n"));
    }
    assert.deepEqual(validateFiles(loadFiles(w.root, new Date())).filter((p) => p.includes("cycle")), []);
  });

  it("stops a story whose report names a split it may not take: not DONE, not the final phase, no such story, or one split from another", async () => {
    const cases: { name: string; phases: number; from: string | null; outcome?: string; reason: RegExp }[] = [
      { name: "a handoff", phases: 3, from: "alpha", outcome: "HANDOFF", reason: /^phase 2 reports HANDOFF with a `- Split: alpha-rest` field: a split comes only with DONE/ },
      { name: "an early phase", phases: 1, from: "alpha", reason: /^phase 1 is not the last the phaseCap allows, but its report has a `- Split: alpha-rest` field: only the phase cap cuts a story/ },
      { name: "no story file", phases: 2, from: null, reason: /^phase 2's report has a `- Split: alpha-rest` field, but the run branch has no story file `docs\/backlog\/stories\/alpha-rest\.md`/ },
      { name: "another parent", phases: 2, from: "beta", reason: /^phase 2's report has a `- Split: alpha-rest` field, but that story's `from` is `beta`, not `alpha`/ },
    ];
    for (const c of cases) {
      const w = world(["alpha"], { phases: c.phases, settings: { phaseCap: 2 } });
      w.usage = [10];
      if (c.outcome) w.outcomesBy = { alpha: ["HANDOFF", c.outcome] };
      w.onPhase = (cwd, _id, phase) => {
        if (phase !== String(Math.min(c.phases, 2))) return undefined;
        if (c.from !== null) writeStoryFileOf(runCheckout(cwd), storyOf("alpha-rest", { from: c.from, priority: null }));
        return "- Split: alpha-rest\n";
      };
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, c.name);
      assert.match(w.story("alpha").stop?.reason ?? "", c.reason, c.name);
    }
  });

  it("records each step's usage and cost, logs the story's total after the retro and the backlog's at the end", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    // Each session records its cost as it ends: each phase's owner $2, the retro $0.25.
    const record = (id: string, session: string, usd: number) => w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [session, usd]]));
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      const run = await agent(launch);
      record(launch.id, launch.role, 0.25);
      return run;
    };
    const phase = w.deps.phase;
    w.deps.phase = async (cwd, id, name, launch) => {
      const run = await phase(cwd, id, name, launch);
      record(id, `phase ${name}`, 2);
      return run;
    };
    // Readings: phase 1 before/after, phase 2 before/after, retro before/after, optimize before/after.
    w.usage = [12, 15, 15, 20, 20, 21, 21, 21];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const alpha = w.story("alpha");
    assert.deepEqual(alpha.spent, [
      { id: "runner-1", step: phaseStep(phaseName("1")), ...readings(12, 15), usd: 2, model: "opus" },
      { id: "runner-2", step: phaseStep(phaseName("2")), ...readings(15, 20), usd: 2, model: "opus" },
      { id: "runner-3", step: "retro", ...readings(20, 21), usd: 0.25, exit: 0 },
      { id: "runner-4", step: "optimize", ...readings(21, 21), usd: 0 },
    ]);
    assert.ok(lines.some((l) => /^run-queue: alpha phase 2 cost \$2\.00 in \S+; 7d 20%$/.test(l)), lines.join("\n"));
    assert.ok(lines.includes("run-queue: alpha cost $4.25: phase 1 $2.00, phase 2 $2.00, retro $0.25"));
    assert.ok(lines.includes("run-queue: alpha cost $4.25: phase 1 $2.00, phase 2 $2.00, retro $0.25, optimize $0.00"));
    assert.ok(lines.includes("run-queue: the backlog used $4.25 over 1 story in all"), lines.join("\n"));
  });

  it("records the step a stop ends, and logs the backlog's usage so far", async () => {
    // main moved after the last phase, the rebase conflicts, and the merger (no result) hands it to the user: a stop
    // inside the rebase step.
    const { result: r } = await replayAsync(SCENES, "mergeConflict");
    assert.equal(r.exit, 0);
    const alpha = r.w.story("alpha");
    assert.match(alpha.stop!.reason, /rebase onto main needs the user/);
    assert.deepEqual(alpha.spent, [
      { id: "runner-1", step: phaseStep(phaseName("1")), ...readings(12, 15), usd: 0, model: "opus" },
      { id: "runner-2", step: phaseStep(phaseName("2")), ...readings(15, 20), usd: 0, model: "opus" },
      { id: "runner-3", step: "retro", ...readings(20, 21), usd: 0, exit: 0 },
      { id: "runner-4", step: "rebase", ...readings(21, 21), usd: 0 },
    ]);
    assert.equal(r.w.lines.at(-1), "run-queue: the backlog has used $0.00 over 1 story so far");
  });

  it("launches each phase owner on its resolved model and records it: fable with the override opus=fable and the default owner", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98 }, { ...NO_STANDING, modelOverrides: { opus: "fable" } });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.owners.map((o) => `${o.phase} ${o.model}`),
      ["alpha:1 fable", "alpha:2 fable"],
    );
    assert.deepEqual(
      w.story("alpha").spent!.filter((e) => e.step.startsWith("phase ")).map((e) => e.model),
      ["fable", "fable"],
    );
  });

  it("rebases onto main before a phase when main moved, with no verify, and records the step", async () => {
    // main moves while phase 1 runs; the rebase before phase 2 catches the branch up.
    const { result: r } = await replayAsync(SCENES, "rebaseBeforePhase");
    assert.equal(r.exit, 0);
    assert.deepEqual(r.rebases, [1], "one rebase, after phase 1");
    assert.equal(r.verifies, 0, "the next phase owner's checks take main in");
    assert.ok(r.w.story("alpha").spent!.some((e) => e.step === "rebase before phase 2"));
    const at = r.w.stepMarks.indexOf("alpha rebase");
    assert.ok(at > 0 && r.w.stepMarks[at + 1] === "alpha -", `the rebase shows as its own step, cleared once done: ${r.w.stepMarks.join(", ")}`);
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("rebases the merge again while main moves during it, and stops after MERGE_REBASES rounds", async () => {
    // After the last phase main is ahead; during each of the first `landings` rebases another commit lands on it.
    for (const [name, landings] of [["mergeMovesOnce", 1], ["mergeMovesEach", MERGE_REBASES]] as const) {
      const { result: r } = await replayAsync(SCENES, name);
      const rounds = r.w.lines.filter((l) => /alpha rebasing run\/alpha onto main \(rebase\)$/.test(l)).length;
      if (landings < MERGE_REBASES) {
        assert.equal(r.exit, 0);
        assert.equal(rounds, landings + 1);
        assert.ok(r.w.lines.includes("run-queue: alpha main moved during the rebase or the verify; rebasing again (round 2 of 3)"));
        assert.equal(r.w.story("alpha").status, "done");
        assert.ok(r.w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"));
      } else {
        assert.equal(r.exit, 0);
        assert.equal(rounds, MERGE_REBASES);
        assert.match(r.w.story("alpha").stop!.reason, /main moved past run\/alpha during each of 3 rebases; resume to rebase again/);
        assert.ok(!r.w.commits.some((c) => c.startsWith("merge --no-ff")));
      }
    }
  });

  it("a conflict between phases goes to the run merger, which settles it or stops the runner", async () => {
    // main changed the branch's file during phase 1, and the plain rebase before phase 2 conflicts.
    const { result: rebased } = await replayAsync(SCENES, "mergerRebased");
    assert.equal(rebased.exit, 0);
    assert.deepEqual(rebased.w.phases, ["alpha:1", "alpha:2"]);
    const { result: stopped } = await replayAsync(SCENES, "mergerStopped");
    assert.equal(stopped.exit, 0);
    assert.deepEqual(stopped.w.phases, ["alpha:1"]);
    assert.match(stopped.w.story("alpha").stop!.reason, /rebase onto main needs the user: both sides changed X/);
  });

  it("never rebases before a phase's rest, and waits while the worktree has uncommitted changes", async () => {
    // main moved once the run worktree was made, which holds an edit; phase 1's report has no outcome, so the story
    // stops there and its rest runs on --resume, on the old base; the dirty tree defers the rebase before phase 1.
    const { result: r } = await replayAsync(SCENES, "restNoRebase");
    assert.equal(r.exit, 0);
    assert.match(r.stop!, /the report of phase 1 has no outcome/);
    assert.ok(r.w.lines.includes("run-queue: alpha main moved, but the run worktree has uncommitted changes; the rebase waits for a later phase"));
    assert.deepEqual(r.w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"]);
    assert.deepEqual(r.w.phaseMarks, ["alpha new", "alpha keep", "alpha new"], "a phase records its start, and its rest keeps it");
    // Deferred before phase 1, none before its rest, then one before phase 2, which leaves the merge none to do.
    assert.deepEqual(r.rebases, [2]);
  });

  it("holds the story in its slot at the window after the take-up, and runs it on once the window frees up", async () => {
    const w = world(["alpha"]);
    w.usage = [98];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    const story = w.story("alpha");
    assert.deepEqual([story.status, story.stop, w.phases, w.waitMarks], ["running", undefined, [], ["alpha for the ceiling: the 7-day window is at 98%, ceiling 98%"]]);
    w.usage = [5];
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.story("alpha").status, w.phases], ["done", ["alpha:1", "alpha:2"]]);
  });

  it("a resumed agent launch passes --resume in place of a new session id", () => {
    const launch: AgentLaunch = { role: "retro", id: "p", model: "opus", effort: "high", prompt: "go", cwd: "/wt" };
    const fresh = agentArgs(launch, "new-id");
    assert.deepEqual(fresh.slice(-2), ["--session-id", "new-id"]);
    const resumed = agentArgs({ ...launch, resume: "old-id" }, "old-id");
    assert.deepEqual(resumed.slice(-2), ["--resume", "old-id"]);
    assert.ok(!resumed.includes("--session-id"));
  });

  it("with no standing keys in the settings the defaults apply", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98 }, NO_STANDING);
    assert.deepEqual(readdirSync(join(w.root, "docs", "backlog")).filter((f) => f.endsWith(".json")), [], "the backlog holds no settings");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    const owner = w.owners[0]!;
    assert.deepEqual([owner.model, owner.effort, owner.contextThreshold], ["opus", "high", 300000]);
    const retro = w.agents.find((a) => a.role === "retro")!;
    assert.deepEqual([retro.model, retro.effort], ["opus", "medium"]);
  });

  it("each phase owner runs at its story's own effort, and a story with none stops before its phase starts", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10, 10];
    putStory(w.root, storyOf("alpha", { priority: 1, effort: "max", model: "sonnet" }));
    const { effort: _none, ...beta } = storyOf("beta", { priority: 2 });
    putStory(w.root, beta);
    await new QueueRun(w.deps, { resume: false }).run();
    const alpha = w.owners.find((o) => o.phase.startsWith("alpha:"))!;
    assert.deepEqual([alpha.model, alpha.effort], ["sonnet", "max"], "the story gives the model and the effort");
    assert.equal(w.owners.some((o) => o.phase.startsWith("beta:")), false, "no owner starts for a story with no effort");
    assert.match(w.story("beta").stop!.reason, /^story beta sets no `effort`, which its phase owners run at: set one of low, medium, high, xhigh, max/);
  });

  it("a standing setting edited mid-run takes effect at its next use", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98 }, { modelOverrides: { opus: "fable" } });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const retro = w.agents.find((a) => a.role === "retro")!;
    assert.deepEqual([retro.model, retro.effort], ["fable", "medium"]);
    assert.ok(w.lines.includes("run-queue: settings: parallel 1, phaseCap 6, contextThreshold 300, modelOverrides opus=fable"), w.lines.join("\n"));
  });

  it("a signal finishes the running phase, starts no new one, records no stop, and the next plain launch finishes", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.equal(story.phase, "2");
    assert.equal(story.rest, false);
    assert.equal(story.stop, undefined);
    assert.ok(lines.includes("run-queue: the run was stopped on request (a signal), 0 stories merged; alpha goes on at phase 2"), lines.join("\n"));
    // No stop, so no stopping-early move: the phase's report stays where its owner wrote it.
    assert.ok(existsSync(join(w.root, "wt", "alpha", "tmp", "state", "full-runs", "alpha-phase-1.md")));
    w.signalAfterPhase = null;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("logs what is left of the backlog after each phase, an older PARTIAL handing off as HANDOFF does, and the stories limit", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.limits = limitsOf({ stories: 1 });
    w.outcomes = ["PARTIAL", "DONE"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(
      lines.filter((l) => l.startsWith("run-queue: left:")),
      [
        "run-queue: left: about 1 phase(s) of alpha; 1 story after it (1 not started); the stories limit ends this run after alpha",
        "run-queue: left: about 0 phase(s) of alpha; 1 story after it (1 not started); the stories limit ends this run after alpha",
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
    assert.deepEqual(left, ["run-queue: left: about 1 phase(s) of alpha; 1 story after it (1 not started); a stop on request ends this run after alpha"]);
  });

  it("a reload ends the run before the next phase with no stop recorded, and the next run starts that phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    let story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.equal(story.status, "running");
    assert.equal(story.phase, "2");
    assert.equal(story.stop, undefined);
    assert.ok(!w.commits.some((c) => c.includes("stopped")), "a reload commits no stop");
    w.afterPhase = null;
    w.limits = limitsOf({ ceiling: 98 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    story = w.story("alpha");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(story.status, "done");
  });

  it("a reload between stories starts nothing, and one while the runner idles beside a stopped story reloads at once", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual([w.agents, w.owners], [[], []]);
    assert.equal(w.story("alpha").status, "todo");
    const s = world(["alpha"]);
    seedState(s.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00Z" } });
    s.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual([s.owners, s.story("alpha").stop?.reason], [[], "window"], "the stopped story still waits for --resume");
  });

  it("a story's reload flag sets reload as the runner, with its reason, and reloads after its merge, before the next story; the new child clears it", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    putStory(w.root, storyOf("alpha", { priority: 1, reload: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(!w.phases.some((p) => p.startsWith("beta")));
    assert.ok(w.lines.includes("run-queue: alpha asks the runner to reload: story flag"), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /^run-queue: reload asked by runner \(story flag: alpha\) at .*; starting again before beta$/.test(l)), w.lines.join("\n"));
    const pending = pendingReload(w.root);
    assert.deepEqual(pending && [pending.by, pending.reason], ["runner", "story flag: alpha"]);
    assert.ok(settingsStatusLines(w.root).some((l) => /^reload: reload asked by runner \(story flag: alpha\) at /.test(l)), "--status shows the writer and the reason");
    // The reloaded child's launch, as main() sends it, clears the reload.
    const launch = { kind: "settings-launch", flags: {}, reloaded: true, resumed: false, now: new Date().toISOString(), standings: {}, stopAt: null, runCeiling: null } as const;
    assert.ok(sendSettings(w.root, launch, "runner").ok);
    assert.equal(storedSettings(w.root)!.reload, false);
    assert.equal(pendingReload(w.root), null);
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
    assert.deepEqual(w.limits, { ...settingsOf(), ceiling: 90, stories: 0, reload: false, skipRetro: false, stopAt: null, stopAfter: null, forceNext: null, transport: "process", parallelNow: false }, "the standing settings stand too");
    assert.ok(lines.includes("run-queue: stories limit: 1 more story may merge in this run"));
    assert.ok(lines.includes("run-queue: 3 stories merged, no story left in the stories limit; gamma is next"));
  });

  it("counts a merge with no stories limit without waiting on the main checkout's lock another slot holds", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 95 });
    const tr = new QueueRun(w.deps, { resume: false });
    let release!: () => void;
    const held = tr.onMain(() => new Promise<void>((r) => (release = r)));
    const counted = await Promise.race([countMerge(tr).then(() => true), new Promise<false>((r) => setTimeout(() => r(false), 200))]);
    release();
    await held;
    assert.ok(counted, "countMerge waited on the lock though there is no stories limit to count");
  });

  it("passes over an epic whose stories are blocked, logging each block, runs the next item, then idles on the blocked one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    setEpicStatus(w.root, "alpha-epic.md", "REFINING");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.stories().map((s) => `${s.id}:${s.status}:${s.stop ? "stopped" : "-"}`),
      ["alpha:todo:-", "beta:done:-"],
    );
    const passed = lines.indexOf("run-queue: epic alpha-epic.md (p1): 1 open, passed over");
    assert.ok(passed >= 0, "logged when beta is chosen");
    assert.match(lines[passed + 1]!, /^run-queue: {3}alpha +blocked epic refining$/);
    assert.ok(passed < lines.findIndex((l) => l.startsWith("run-queue: beta taken up")));
    assert.ok(lines.includes("run-queue: idle: no ready story"), lines.join("\n"));
    assert.ok(lines.includes("run-queue: open stories, but none ready; the runner starts one once their blocks are settled:"));
    assert.deepEqual(w.idleMarks, ["no ready story", "-"], "the lock says why it idles, and clears it as the run ends");
  });

  it("with prioritize largest, runs the biggest story first, then the smaller one, logging why", async () => {
    const w = world(["alpha", "beta"], { settings: { prioritize: "largest" } });
    putStory(w.root, storyOf("alpha", { size: 1 }));
    putStory(w.root, storyOf("beta", { size: 3 }));
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.merges, ["beta", "alpha"], "beta is bigger, so it runs before alpha despite its priority");
    assert.match(lines.find((l) => /^run-queue: {3}alpha /.test(l)) ?? "", /size 1 below 3$/, "alpha is passed over for its size");
    const why = lines.indexOf("run-queue: prioritize largest: taking beta (size 3) before alpha (size 1)");
    assert.ok(why >= 0, lines.join("\n"));
    assert.ok(why < lines.findIndex((l) => l.startsWith("run-queue: beta taken up")));
  });

  it("takes the items in priority order across two epics and a lone story, and runs the lone story", async () => {
    const w = world(["alpha", "beta"]);
    addLone(w, "solo", 1.5);
    // A lone story has no Definition of Done for a handoff to name, so it is done in one phase.
    w.outcomesBy = { solo: ["DONE"] };
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.owners.filter((o) => o.phase.endsWith(":1")).map((o) => o.phase),
      ["alpha:1", "solo:1", "beta:1"],
    );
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
    // A lone story has no Definition of Done for a handoff to name, so each is done in one phase.
    w.outcomesBy = { solo: ["DONE"], mid: ["DONE"] };
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.owners.filter((o) => o.phase.endsWith(":1")).map((o) => o.phase),
      ["solo:1", "alpha:1", "alpha-2:1", "mid:1"],
    );
    assert.equal(w.story("later").status, "todo");
  });

  it("commits no status change on main: the store takes each, and the run branch carries the story file's move and its finished epic's deletion into the merge", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit" || a[0] === "add"), [], "main gets the merge alone");
    const statuses = ["planned", "run-started", "finishing", "done"];
    assert.deepEqual(w.store.events().flatMap((e) => (statuses.includes(e.command.kind) ? [`${e.by} ${e.command.kind}`] : [])), statuses.map((kind) => `runner ${kind}`));
    const done = "alpha: done, its story file moved to docs/backlog/done/";
    assert.deepEqual(branchCommits(w), [{ message: done, paths: [`${STORIES_DIR}/alpha.md`, `${DONE_STORIES_DIR}/alpha.md`, `${EPICS_DIR}/alpha-epic.md`] }]);
    assert.deepEqual(w.commits.slice(-2), [done, "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"], "committed before the merge");
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.state.json")), "the store holds the state, in no file");
    assert.equal(storyFile(w.root, "alpha"), join(w.root, DONE_STORIES_DIR, "alpha.md"));
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.md")));
    assert.equal(w.story("alpha").status, "done");
  });
  it("with no ceiling in the settings the run's ceiling is the default fixed at launch, or 98, and wins over stories", async () => {
    for (const [used, defaultCeiling] of [[98, undefined], [45, 40]] as const) {
      const w = world(["alpha"]);
      w.usage = [used];
      w.limits = limitsOf({ stories: 1 });
      const run = new QueueRun(w.deps, { resume: false, ...(defaultCeiling ? { defaultCeiling } : {}) }).run();
      await until(() => w.waitMarks.length > 0);
      assert.deepEqual([w.waitMarks, w.phases], [[`alpha for the ceiling: the 7-day window is at ${used}%, ceiling ${defaultCeiling ?? 98}%`], []]);
      // A stop acts on the story that waits, at its next poll, with no stop recorded.
      w.limits = limitsOf({ stories: 0 });
      w.tickNow();
      assert.equal(await run, 0, w.lines.join("\n"));
      assert.deepEqual([w.phases, w.story("alpha").stop], [[], undefined]);
    }
  });

  it("the default ceiling is the use at launch plus 20, at most 98, and 98 with no reading", () => {
    assert.equal(defaultCeiling(30), 50);
    assert.equal(defaultCeiling(80), 98);
    assert.equal(defaultCeiling(null), 98);
  });

  it("stories 0 ends the run before the next phase after a rest, with no stop; the next launch goes on there", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // Phase 1's report has no outcome, so the story stops there and its rest runs on --resume.
    w.outcomes = [""];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    w.afterPhase = (n) => n === 2 && (w.limits = limitsOf({ ceiling: 98, stories: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest"]);
    const story = w.story("alpha");
    assert.equal(story.stop, undefined);
    assert.equal(story.phase, "2");
    w.afterPhase = null;
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("stories raised mid-run takes another story; settings gone from the store are logged and the last read limits stand", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.limits = limitsOf({ stories: 1 });
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ stories: 2 });
      if (n === 3) w.limits = null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.stories().map((t) => t.status),
      ["done", "done", "todo"],
    );
    assert.ok(lines.includes("run-queue: limits: ceiling 98% (default), stories 2 left, transport process"));
    // alpha's merge wrote stories 1; the store then holds none, and beta's merge counts off the last read limits.
    assert.ok(lines.includes("run-queue: the store holds no runner settings; keeping ceiling 98% (default), stories 1 left, transport process; parallel 1, phaseCap 6, contextThreshold 300"), lines.join("\n"));
    assert.equal(w.limits, null);
  });

});

describe("run-queue and the optimize launcher", () => {
  it("runs npm run optimize and waits for it after a retro that exits 0, and none after one that fails", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    // After the merge, in the main checkout: the plain launcher, with a worktree and a landing of its own.
    assert.deepEqual(w.detached, [`${w.root} ${join(w.root, "tmp", "logs", "queue", "optimize-alpha.log")} npm run -s optimize -- --model opus alpha`]);
    const failed = world(["alpha"]);
    failed.usage = [10];
    failed.retroExit = 1;
    assert.equal(await new QueueRun(failed.deps, { resume: false }).run(), 0);
    assert.deepEqual(failed.detached, []);
  });

  it("skips the retro and the optimize while the settings' skipRetro is set, and still merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, skipRetro: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, []);
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro in the runner's settings)"));
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro" }, "the skip is recorded");
  });

  it("runs the retro of a quiet story of two phases", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    quietRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.equal(w.detached.length, 1, "the optimize follows");
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (2 phases ran)"), w.lines.join("\n"));
    assert.ok(!w.story("alpha").spent!.some((e) => e.skipped !== undefined));
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.ok(prompt.includes("The story did not run far from its size: resize no story.") && !prompt.includes("resize-candidates"), prompt);
  });

  it("runs the retro of a quiet one-phase story that ran far from its size, naming its candidates and phase 1's Resized line", async () => {
    const w = world(["alpha"], { phases: 1 });
    w.usage = [10];
    quietRun(w);
    putStory(w.root, storyOf("alpha", { size: 3 }));
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", size: 2, priority: null }));
    w.reportBody = "- Resized: none\n";
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "beta, with no priority, is left open and not ready");
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (it ran far from its size)"), w.lines.join("\n"));
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    const lines = ["alpha: first estimate 3, ran 1: it ran far from its size (under)", "open stories of epic alpha-epic.md:", "  beta  size 2, ratio 1"];
    assert.ok(prompt.includes(`\`npm run backlog -- resize-candidates alpha\` printed:\n${lines.join("\n")}\nAdd \`--all\``), prompt);
    assert.ok(prompt.includes("Phase 1's Resized line: none"), prompt);
  });

  it("logs the short skip line for a story with skipRetro that the gate would skip too", async () => {
    const w = world(["alpha"], { phases: 1 });
    w.usage = [10];
    quietRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-2", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story)"), w.lines.join("\n"));
  });

  it("gates a story without skipRetro as before while another story carries it", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    quietRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "beta", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(
      w.agents.filter((a) => a.role === "retro").map((a) => a.id),
      ["alpha"],
    );
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (2 phases ran)"), w.lines.join("\n"));
    assert.equal(w.story("beta").spent!.find((e) => e.step === "retro")!.skipped, "skipRetro on the story");
    assert.deepEqual(w.merges, ["alpha", "beta"]);
  });

  it("counts skipRetro set on the main checkout's story file after the last phase and before the retro", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    quietRun(w);
    w.afterPhase = (count) => {
      if (count === 2) sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.story("alpha").spent!.at(-1), { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
  });

  it("writes the retro pack from the two commands, in order, and names it in the retro's prompt", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const cwd = join(w.root, "wt", "alpha");
    assert.deepEqual(w.captured, [`${cwd} npm run -s token-report -- --story alpha --retro`, `${cwd} npm run -s optimization-ledger -- --triage alpha`]);
    assert.equal(
      readFileSync(join(cwd, "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8"),
      "output of npm run -s token-report -- --story alpha --retro\n\n## Phase reports\noutput of npm run -s optimization-ledger -- --triage alpha\n\n## Memory guard\n\n- the memory guard stopped no job from 2026-12-05T00:00:00.000Z on\n\n## Areas\n\n- alpha declared each area it changed in substance, and each area it declared measured major\n",
    );
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
  });

  it("names each area the story changed in substance and did not declare, in the retro pack and as a note after the merge, and a declared minor one in the pack", async () => {
    // The story's own commits change the engine past the line limit and the learner in one line; the optimize's
    // commit, left out, a workflow page. The story declares `tooling`, which its commits never touch.
    const { result: r } = await replayAsync(SCENES, "areas");
    assert.equal(r.exit, 0);
    const line = "alpha changed area engine in substance, which it did not declare (major: 41 lines)";
    assert.ok(r.pack.endsWith(`\n## Areas\n\n- ${line}\n- alpha declared area tooling, which measured minor (minor: not touched): a possible over-tag\n`), r.pack);
    assert.ok(r.w.lines.includes(`run-queue: note: ${line}`), r.w.lines.join("\n"));
    assert.ok(!r.w.lines.some((l) => l.includes("area learner")), r.w.lines.join("\n"));
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("says in the retro pack that the areas were not checked, and why, when git cannot read the story's commits", async () => {
    // main is gone while the pack reads `log main..HEAD`.
    const { result: r } = await replayAsync(SCENES, "logFails");
    assert.equal(r.exit, 0);
    const fatal = "fatal: ambiguous argument 'main..HEAD': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'";
    assert.ok(r.pack.endsWith(`\n## Areas\n\n- alpha's areas were not checked: git log main..HEAD failed: ${fatal}\n`), r.pack);
  });

  it("keeps a token report that lacks its last section in the pack, and logs that it is cut short", async () => {
    const cut = "run-queue: retro pack for alpha is cut short: npm run -s token-report -- --story alpha --retro printed no \"## Phase reports\", its last section";
    for (const [stdout, lines] of [["## Steps\n", [cut]], ["## Steps\n\n## Phase reports: outcome\n", []]] as const) {
      const w = world(["alpha"]);
      w.usage = [10];
      w.captureHook = (_cwd, _command, args) => (args.includes("token-report") ? { code: 0, stdout, stderr: "" } : null);
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
      assert.deepEqual(w.lines.filter((l) => l.includes("retro pack")), lines);
      assert.ok(readFileSync(join(w.root, "wt", "alpha", "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8").startsWith(stdout));
    }
  });

  it("logs a failing retro pack command and lists the sessions in the retro's prompt", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.captureHook = (_cwd, _command, args) => (args.includes("token-report") ? { code: 1, stdout: "partial", stderr: "\ntoken-report: no story alpha\nat line 2\n" } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(w.lines.includes("run-queue: retro pack for alpha failed (npm run -s token-report -- --story alpha --retro: token-report: no story alpha); the retro measures on its own"), w.lines.join("\n"));
    assert.equal(w.captured.length, 1, "the triage does not run after a failure");
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.match(prompt, /Session ids \(phase owners, merger\): \S/);
    assert.ok(!prompt.includes("retro-pack"), prompt);
  });

  it("runs the retro of a one-phase story that had a stop recorded and resumed", async () => {
    const w = world(["alpha"], { phases: 1 });
    w.usage = [10];
    quietRun(w);
    // Phase 1's report has no outcome, so the story stops there and its rest runs on --resume.
    w.outcomes = [""];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(w.story("alpha").stop, "the report with no outcome stopped it");
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.agents.filter((a) => a.role === "retro").length, 1);
    assert.ok(w.lines.includes("run-queue: retro for alpha runs (a stop was recorded)"), w.lines.join("\n"));
  });

  it("retries a main-checkout git write while another process holds index.lock", async () => {
    const { result: r } = await replayAsync(SCENES, "indexLock");
    assert.equal(r.exit, 0);
    assert.deepEqual(r.w.pauses, [INDEX_LOCK_PAUSE_MS]);
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("--status lists the backlog by top-level item in priority order, no-priority items last, then the ledger's open opportunities, or none", () => {
    const dir = mkdtempSync(join(tmpdir(), "run-queue-ledger-"));
    const ledger = join(dir, "optimization-ledger.md");
    const opportunity = (key: string, status: string) =>
      [`### ${key}`, "", `- **Cause:** ${key} cause`, "- **Estimate:** 2% per run", "- **Fix size:** small", "- **Source:** tips-from_alpha.md", "- **Notified:** none", `- **Status:** ${status}`, ""].join("\n");
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", opportunity("slow-reads", "open"), opportunity("old-cause", "done"), "## Entries", ""].join("\n"));
    const w = world(["alpha"]);
    addLone(w, "later", null);
    const lines = statusLines(loadBacklog(w.root, w.deps.now()), ledger);
    assert.deepEqual(lines.slice(0, 3), ["epic alpha-epic.md (p1): 1 open", "  alpha: todo; ready", "story later (no priority): no priority"]);
    assert.ok(!lines.some((l) => /^(settings:|owner\b)/.test(l)), "the settings are main's to print, after these lines");
    assert.match(lines.at(-1)!, /^ {2}slow-reads: 2% per run; fix size: small; notified: none$/);
    assert.deepEqual(statusLines(loadBacklog(w.root, w.deps.now()), join(dir, "missing.md")).at(-1), "opportunities: none");
  });
});

describe("run-queue lock and launch checks", () => {
  /** A temp root with a lock held by `pid` (none when null) and the runner's settings `settings` in its seeded store (none when null). */
  function lockRoot(pid: number | null, settings: RunnerSettings | null): { root: string } {
    const root = tempCheckout("run-queue-lock-");
    if (pid !== null) writeLock(root, { ...holderOf(pid), started: null, merged: [], stories: [] });
    seedRoot(root, []);
    seedSettings(root, settings);
    return { root };
  }

  it("the lock holds the run's start, the stories under way, and each merged id, through a reload", async () => {
    const w = world(["alpha", "beta"]);
    const machine = fakeMachine({ 4242: { start: 500 }, 77: { start: 770 }, 88: { start: 880 }, 99: { start: 990 } });
    const held = takeLock(w.root, false, 4242, new Date("2026-12-05T01:00:00Z"), machine);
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
    const ends = steps.filter((step) => !/ (-|gate)$/.test(step));
    assert.deepEqual(ends, ["alpha retro", "alpha merge", "alpha optimize", "beta retro", "beta merge", "beta optimize"], "the retro, the merge and the optimize after it each show as their own step");
    assert.ok(steps.includes("alpha gate"), "a handoff's gate shows in the lock");
    assert.equal(readFileSync(lockPath(w.root), "utf8"), `4242\npid-start 500\nboot boot-1\nhost here\nstarted 2026-12-05T01:00:00.000Z\nmerged alpha beta\n`, "the story and step lines are dropped once it finishes");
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
    assert.deepEqual(readLock(w.root), { pid: 77, start: 770, boot: "boot-1", host: "here", started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], stories: [] });
    const reloaded = takeLock(w.root, true, 88, new Date("2026-12-06T00:00:00Z"), machine);
    assert.deepEqual(reloaded.lock, { pid: 88, start: 880, boot: "boot-1", host: "here", started: "2026-12-05T01:00:00.000Z", merged: ["alpha", "beta"], stories: [] }, "a reload's child keeps the start and the ids");
    const fresh = takeLock(w.root, false, 99, new Date("2026-12-06T00:00:00Z"), machine);
    assert.deepEqual(fresh.lock, { pid: 99, start: 990, boot: "boot-1", host: "here", started: "2026-12-06T00:00:00.000Z", merged: [], stories: [] });
  });

  it("reads a lock with a merged count and no ids, and none when there is no lock", () => {
    const { root } = lockRoot(null, null);
    assert.equal(readLock(root), null);
    mkdirSync(dirname(lockPath(root)), { recursive: true });
    writeFileSync(lockPath(root), "123\nmerged 2\n");
    assert.deepEqual(readLock(root), { pid: 123, started: null, merged: [], stories: [] });
  });

  it("launchRefusal gives the runner's launch refusals, and null when it may start", () => {
    const user = {};
    assert.equal(launchRefusal(lockRoot(process.pid, null).root, { stories: 1 }, false, user), `run-queue: the runner is already running, pid ${process.pid}`);
    const none = lockRoot(null, null);
    assert.equal(launchRefusal(none.root, {}, false, user), "run-queue: set a limit: --stories N or --ceiling PERCENT (the store holds no runner settings to take them from; see npm run run-queue -- --help)");
    assert.equal(launchRefusal(none.root, { stories: 1 }, false, user), null);
    assert.equal(launchRefusal(none.root, { stories: 1 }, false, { CLAUDECODE: "1" }), "run-queue: a Claude Code session does not launch the runner or change its settings; the user launches it");
    const stopped = lockRoot(null, limitsOf({ stories: 0 }));
    assert.equal(launchRefusal(stopped.root, {}, false, user), null, "a stories 0 starts: the launch takes it back");
    assert.equal(launchRefusal(stopped.root, {}, true, user), null, "a reload's child starts too");
    assert.equal(launchRefusal(lockRoot(null, limitsOf({})).root, {}, false, user), null, "settings with no limit run to the default ceiling");
  });

  it("askStop and askReload send the ask to the store as their writer, logged, or say why not", () => {
    for (const ask of [askReload(lockRoot(null, null).root, true, "user"), askStop(lockRoot(null, null).root, "now", "user")]) {
      assert.deepEqual(ask, { ok: true, message: "run-queue: the runner is not running" });
    }
    const running = lockRoot(process.pid, limitsOf({ ceiling: 90 }));
    const stop = askStop(running.root, "after-story", "user");
    assert.equal(stop.ok, true);
    assert.ok(stop.message.startsWith(`run-queue: asked the runner (pid ${process.pid}) to stop after-story: `), stop.message);
    assert.equal(storedSettings(running.root)!.stories, 0, "one per story under way, none here");
    assert.deepEqual(askReload(running.root, true, "ui"), { ok: true, message: `run-queue: asked the runner (pid ${process.pid}) to reload at its next phase or story` });
    assert.equal(storedSettings(running.root)!.reload, true);
    assert.deepEqual(pendingReload(running.root) && { by: pendingReload(running.root)!.by, reason: pendingReload(running.root)!.reason }, { by: "ui", reason: "manual" });
    assert.deepEqual(storeFor(running.root).events({ kind: "settings", id: "runner" }).map((e) => [e.by, e.command.kind]), [["user", "settings-stop"], ["ui", "settings-reload"]]);
    const agent = askStop(running.root, "now", "agent");
    assert.equal(agent.ok, false, "a Claude Code session's stop is refused");
    assert.equal(askReload(running.root, false, "agent").ok, false, "and its reload");
    assert.equal(storeFor(running.root).events({ kind: "settings", id: "runner" }).length, 2, "a refusal logs nothing");
    assert.deepEqual(askReload(running.root, false, "user"), { ok: true, message: `run-queue: took back the runner's (pid ${process.pid}) reload` });
    assert.equal(pendingReload(running.root), null);
    const missing = lockRoot(process.pid, null);
    assert.equal(askReload(missing.root, true, "user").ok, false, "with no settings in the store a reload has nothing to set");
    assert.deepEqual(askStop(missing.root, "clear", "user"), { ok: true, message: `run-queue: the runner (pid ${process.pid}) has no settings in the store, so it has no stop to clear` });
  });

  it("askStop with no settings in the store sends the runner SIGTERM", async () => {
    const child = spawn("sleep", ["30"]);
    const exited = new Promise<NodeJS.Signals | null>((done) => child.on("exit", (_code, signal) => done(signal)));
    const { root } = lockRoot(child.pid!, null);
    assert.deepEqual(askStop(root, "now", "user"), { ok: true, message: `run-queue: the runner (pid ${child.pid}) has no settings in the store; sent SIGTERM, so it stops after its running step` });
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
      assert.throws(() => new QueueRun(w.deps, { resume: false }).apply({ kind: "run-started", id: "alpha" }), (e: unknown) => e instanceof ImpossibleEvent && /`run-started` can't come at `taking-up`/.test(e.message));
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
      assert.equal(tr.mode.pick(tr, loadBacklog(w.root, w.deps.now())), "alpha");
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
    tr.begin("alpha", w.root, "audit");
    const { entry } = spend(tr, "alpha", false);
    assert.equal(entry?.step, "audit");
    assert.deepEqual([entry?.before?.used, entry?.after?.used], [10, 12.5]);
    assert.ok(!("points" in entry!), "a step keeps its readings, never a delta");
    assert.equal(w.story("alpha").spent, undefined);
    assert.deepEqual(spend(tr, "alpha", false), { after: null, entry: null });
    tr.apply({ kind: "spend-recorded", id: "alpha", spent: entry! });
    assert.deepEqual(w.story("alpha").spent, [{ ...JSON.parse(JSON.stringify(entry)), id: "runner-1" }]);
  });

  it("spend logs a step whose record has no takenUp as not annotated, and still hands its entry back", () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    const tr = new QueueRun(w.deps, { resume: false });
    assert.equal(tr.get("alpha").life.takenUp, undefined);
    tr.begin("alpha", w.root, "audit");
    const { entry } = spend(tr, "alpha", false);
    assert.ok(lines.includes("run-queue: alpha audit: its lines were not annotated: its run id is missing (its record has no takenUp)"), lines.join("\n"));
    assert.equal(entry?.step, "audit");
  });

  it("seqOf takes a story up anew once an abort sent its record back with no takenUp: a later stamp, written, so its spend annotates", () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    const tr = new QueueRun(w.deps, { resume: false });
    const first = seqOf(tr, "alpha");
    assert.equal(tr.get("alpha").life.takenUp, new Date(first).toISOString());
    assert.equal(seqOf(tr, "alpha"), first, "a story back in a slot keeps its place");
    tr.apply({ kind: "aborted", id: "alpha" });
    assert.equal(tr.get("alpha").life.takenUp, undefined);
    const again = seqOf(tr, "alpha");
    assert.ok(again > first, `${again} after ${first}`);
    const takenUp = tr.get("alpha").life.takenUp;
    assert.equal(takenUp, new Date(again).toISOString());
    tr.begin("alpha", w.root, "audit");
    const file = join(w.root, "tmp", "state", "full-runs.jsonl");
    mkdirSync(dirname(file), { recursive: true });
    const start = w.deps.now().toISOString();
    writeFileSync(file, `${JSON.stringify({ proposal: "alpha.md", session: "s1", start, end: start, cost_usd: 1 })}\n`);
    spend(tr, "alpha", false);
    assert.ok(!lines.some((l) => l.includes("not annotated")), lines.join("\n"));
    assert.equal(JSON.parse(readFileSync(file, "utf8")).run_id, `alpha@${takenUp}`);
  });
});
