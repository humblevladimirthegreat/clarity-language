import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

import { explainNext, loadBacklog, next } from "./lib/backlog.ts";
import { DONE_STORIES_DIR, EPICS_DIR, epicFile, epicFiles, epicPath, runStateDir, STORIES_DIR, storyFile, phaseName } from "./lib/plan-paths.ts";
import { agentArgs, type AgentLaunch } from "./lib/run-queue-procs.ts";
import { backlogSpentLine, blockingDirtyPaths, buildReads, defaultCeiling, reportOutcome, remainingLine, storySpentLine, type StepReading } from "./lib/run-queue-state.ts";
import { MERGE_REBASES } from "./lib/run-queue-phases.ts";
import { NEW_KEYS_MARK, TEST_LOG, VERIFY_LOG } from "./lib/phase-gate.ts";
import { SINCE_REUSE_REL, type SinceReuse } from "./lib/verify-reuse.ts";
import { NO_STANDING, type RunLimits, type RunnerSettings } from "./lib/run-queue-settings.ts";
import { pendingReload, sendSettings, settingsStatusLines, storedSettings } from "./lib/runner-settings-store.ts";
import { askReload, askStop, launchRefusal, lockPath, readLock, takeLock, writeLock } from "./lib/runner-lock.ts";
import { INDEX_LOCK_PAUSE_MS, QueueRun, statusLines } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { parseArgs } from "./lib/run-queue-args.ts";
import { forgetStore, storeFor } from "./lib/backlog-store-for.ts";
import { seedRoot, seedSettings, seedState } from "./lib/backlog-store-seed.ts";
import { parkOf, RunError } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { storyOf, world, limitsOf, settingsOf, addLone, quietRun, type World, putStory, handoffWith } from "./lib/run-queue-world.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import type { Checkout } from "./lib/checkouts.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";

/** Each commit a run branch gets from here on, as its message and the paths it carries, through the world's git hook. */
function branchCommits(w: World): { message: string; paths: string[] }[] {
  const commits: { message: string; paths: string[] }[] = [];
  w.gitHook = (cwd, args) => {
    if (cwd !== w.root && args[0] === "commit") commits.push({ message: args[2]!, paths: args.slice(args.indexOf("--") + 1) });
    return null;
  };
  return commits;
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
  });

  it("reads no outcome but DONE, HANDOFF, PARKED and an older PARTIAL and BLOCKED", () => {
    assert.equal(reportOutcome("- **Outcome:** `SPLIT` after U2"), null);
    assert.equal(reportOutcome("- Outcome: STOPPED"), null);
  });

  /** The status entries of `git status --porcelain=v1` lines, as `statusEntries` reads them. */
  const entries = (...lines: string[]) => lines.map((l) => ({ code: l.slice(0, 2), path: l.slice(3) }));

  it("keeps going past another session's notes only", () => {
    const status = entries(" M docs/meta/notes.md", "?? docs/backlog/ideas/x.md", " M docs/backlog/epics/p.md", " M src/a.ts", " M docs/meta/named.md");
    assert.deepEqual(blockingDirtyPaths(status, "p", "edits `docs/meta/named.md`"), ["docs/backlog/epics/p.md", "src/a.ts", "docs/meta/named.md"]);
  });

  it("keeps going past the story's own record and log files, which a cloud run writes in its run tree", () => {
    const status = entries(" M docs/plans/run-state/p/record.json", "?? docs/plans/run-state/p/cloud.log", " M docs/plans/run-state/q/record.json", " M docs/backlog/stories/p.state.json", "R  src/c.ts");
    assert.deepEqual(blockingDirtyPaths(status, "p", ""), ["docs/plans/run-state/q/record.json", "docs/backlog/stories/p.state.json", "src/c.ts"]);
  });

  it("knows which changes reach the build", () => {
    assert.equal(buildReads(["docs/meta/a.md", "README.md", "docs/backlog/x.md"]), false);
    assert.equal(buildReads(["docs/grammar/a.md"]), true);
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
    assert.throws(() => parseArgs(["--target", "80"]), /unknown flag --target/);
    assert.throws(() => parseArgs(["--ceiling", "0"]), /--ceiling wants a percentage/);
    assert.deepEqual(parseArgs(["--stories", "2"]), { mode: "run", resume: false, stories: 2 });
    assert.throws(() => parseArgs(["--stories", "0"]), /--stories wants a whole number/);
    assert.throws(() => parseArgs(["--stories", "1.5"]), /--stories wants a whole number/);
    assert.throws(() => parseArgs(["--plans", "2"]), /unknown flag --plans/);
    assert.throws(() => parseArgs(["--fast"]), /unknown flag/);
  });

  it("takes the standing settings' flags", () => {
    assert.deepEqual(parseArgs(["--owner", "fable/high", "--checker", "opus/medium"]), {
      mode: "run",
      resume: false,
      owner: { model: "fable", effort: "high" },
      checker: { model: "opus", effort: "medium" },
    });
    assert.throws(() => parseArgs(["--phase-price", "2"]), /unknown flag --phase-price/);
    assert.throws(() => parseArgs(["--owner", "fable"]), /--owner wants MODEL\/EFFORT/);
    assert.throws(() => parseArgs(["--planner", "fable/high"]), /unknown flag --planner/);
  });
});

describe("run-queue loop", () => {
  it("takes the story up, checks the ceiling, runs each phase and merges, then starts the retro", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.match(w.agents[0]!.prompt, /Each step's cost: alpha cost .*phase 1/, "the retro sees what each phase cost");
    assert.ok(w.commits.includes("merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"));
  });

  it("runs one phase owner a phase until one reports DONE, each handoff moving the story to the next phase", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2", "alpha:3"]);
    assert.deepEqual(
      w.owners.map((o) => `${o.phase} ${o.rest} ${o.contextThreshold}`),
      ["alpha:1 false 200000", "alpha:2 false 200000", "alpha:3 false 200000"],
    );
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.merges, ["alpha"]);
    // Each phase clears any step for its owner's session, a handoff's checks show as the gate, and the step clears
    // once they pass; the last phase, `DONE`, has no gate.
    assert.deepEqual(w.stepMarks, ["alpha -", "alpha gate", "alpha -", "alpha -", "alpha gate", "alpha -", "alpha -", "alpha -", "alpha retro", "alpha optimize", "alpha merge"]);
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
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the handoff check after one fix: /);
  });

  it("gives a handed-off phase whose full npm test fails one fix session, then runs the gate again, and the story goes on", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const runs: string[] = [];
    w.npmHook = (cwd, script, args) => {
      runs.push([script, ...args].join(" "));
      if (script !== "test") return null;
      mkdirSync(join(cwd, "tmp", "logs"), { recursive: true });
      writeFileSync(join(cwd, TEST_LOG), "✖ failing tests:\n\n✖ a test breaks (1ms)\n");
      return runs.filter((r) => r === "test").length > 1;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix", "alpha:2"]);
    assert.deepEqual(runs.slice(0, 4), ["verify --since main --reuse", "test", "verify --since main --reuse", "test"], "verify since main, then the full npm test, after the handoff and again after its fix");
    const fix = w.owners[1]!;
    assert.equal(fix.fix, undefined);
    assert.match(fix.gate!.join("\n"), /^the full `npm test` fails: .*a test breaks.*tmp\/logs\/test-last\.log/);
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha phase 1's handoff fails the gate (the full `npm test` fails")), w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("stops a story whose full npm test still fails after the gate's one fix", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.npmHook = (_cwd, script) => (script === "test" ? false : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the gate after one fix: the full `npm test` fails/);
  });

  /**
   * A world whose gate's verify passes on a reused full run with `testKeys` test keys, judged at `HEAD_SHA`, as
   * `verify --since main --reuse` says in the run worktree; `runs` collects each npm script the gate runs.
   */
  function reuseWorld(testKeys: number, head = "c0ffee"): { w: World; runs: string[] } {
    const w = world(["alpha"]);
    w.usage = [10];
    const runs: string[] = [];
    w.gitHook = (_cwd, args) => (args[0] === "rev-parse" && args[1] === "HEAD" ? { ok: true, out: "c0ffee\n" } : null);
    w.npmHook = (cwd, script, args) => {
      runs.push([script, ...args].join(" "));
      if (script !== "verify" || args[0] !== "--since") return null;
      const word: SinceReuse = { head, reusedFrom: "abc123abc123def", testKeys };
      mkdirSync(join(cwd, "tmp", "state"), { recursive: true });
      writeFileSync(join(cwd, SINCE_REUSE_REL), JSON.stringify(word));
      return true;
    };
    return { w, runs };
  }

  it("skips the gate's full npm test when verify passed on the owner's full run with no test key", async () => {
    const { w, runs } = reuseWorld(0);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(runs.filter((r) => r === "test" || r.startsWith("verify --since")), ["verify --since main --reuse"], "one verify, no npm test, at the one gate");
    assert.ok(w.lines.some((l) => l.includes("the full npm test is skipped: verify reused the owner's full run of abc123abc123")), w.lines.join("\n"));
  });

  it("runs the gate's full npm test when the reused full run holds a test key", async () => {
    const { w, runs } = reuseWorld(1);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(runs.filter((r) => r === "test" || r.startsWith("verify --since")), ["verify --since main --reuse", "test"]);
  });

  it("runs the gate's full npm test when the reuse was judged at another commit", async () => {
    const { w, runs } = reuseWorld(0, "beef");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(runs.filter((r) => r === "test" || r.startsWith("verify --since")), ["verify --since main --reuse", "test"]);
  });

  /** A world whose handoff closes its own file and leaves the story file to a cluster, and whose verify since main lists `keys` as new. */
  function verifyWorld(keys: string[], passes: () => boolean = () => false): World {
    const w = world(["alpha"]);
    w.usage = [10];
    const handoff = handoffWith("alpha", "1")
      .replace("## Closed files\n\n- none", "## Closed files\n\n- `docs/plans/active/alpha.md`")
      .replace("1. D1, the rest", "1. D1, the rest: `docs/backlog/stories/alpha.md`");
    w.handoffHook = () => handoff;
    w.npmHook = (cwd, script, args) => {
      if (script !== "verify" || args[0] !== "--since") return null;
      if (passes()) return true;
      mkdirSync(join(cwd, "tmp", "logs"), { recursive: true });
      writeFileSync(join(cwd, VERIFY_LOG), `verify: building\n\n${NEW_KEYS_MARK} (${keys.length})\n${keys.map((k) => `  ${k}`).join("\n")}\n`);
      return false;
    };
    return w;
  }

  it("fails a handed-off phase on a new verify error in a closed file: one fix, then the story stops", async () => {
    const w = verifyWorld(["lint meta-docs | docs/plans/active/alpha.md | a broken link", "lint meta-docs | docs/backlog/stories/alpha.md | left to the cluster"]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix"]);
    const gate = w.owners[1]!.gate!;
    assert.deepEqual(gate, ["`npm run verify -- --since main` has 1 new error(s) in closed files or naming no file: lint meta-docs | docs/plans/active/alpha.md | a broken link"]);
    assert.match(w.story("alpha").stop!.reason, /^phase 1's handoff still fails the gate after one fix: `npm run verify -- --since main` has 1 new error/);
  });

  it("passes the gate when a fix clears a closed file's verify error", async () => {
    let fixed = false;
    const w = verifyWorld(["tsc | docs/plans/active/alpha.md | a type error"], () => fixed);
    w.afterPhase = (n) => (fixed = n >= 2);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest:fix", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("does not fail a phase on new verify errors only in files a cluster left still owns, or on verify's test keys", async () => {
    const w = verifyWorld(["lint meta-docs | docs/backlog/stories/alpha.md | left to the cluster", "test | a test that npm test judges"]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.ok(w.lines.some((l) => l === "run-queue: alpha: 1 new verify error(s) are in files a cluster left still owns, so they do not fail the gate"), w.lines.join("\n"));
  });

  it("parks a story whose next phase is past the phaseCap setting, before that phase runs", async () => {
    const w = world(["alpha"], { phases: 3, settings: { phaseCap: 2 } });
    w.usage = [10];
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    const park = parkOf(w.run("alpha").life)!;
    assert.deepEqual([park.by, park.phase], ["phase", "3"]);
    assert.match(park.decisions[0]!.text, /ran 2 phase\(s\), the runner's `phaseCap`/);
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
    assert.equal(lines.at(-1), "run-queue: the backlog used $4.25 over 1 story in all");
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
    w.usage = [12, 15, 15, 20, 20, 21, 21, 21, 21, 23];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const alpha = w.story("alpha");
    assert.match(alpha.stop!.reason, /rebase onto main needs the user/);
    assert.deepEqual(alpha.spent, [
      { id: "runner-1", step: phaseStep(phaseName("1")), ...readings(12, 15), usd: 0, model: "opus" },
      { id: "runner-2", step: phaseStep(phaseName("2")), ...readings(15, 20), usd: 0, model: "opus" },
      { id: "runner-3", step: "retro", ...readings(20, 21), usd: 0, exit: 0 },
      { id: "runner-4", step: "optimize", ...readings(21, 21), usd: 0 },
      { id: "runner-5", step: "rebase", ...readings(21, 23), usd: 0 },
    ]);
    assert.equal(lines.at(-1), "run-queue: the backlog has used $0.00 over 1 story so far");
  });

  it("launches each phase owner on its resolved model and records it: fable with fableOverride on and the default owner", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98 }, { ...NO_STANDING, fableOverride: true });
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
    const w = world(["alpha"]);
    const calls: string[] = [];
    let verifies = 0;
    w.deps.npm = async (_cwd, script, ...args) => {
      // The merge's verify; the gate after a handoff runs `verify --since main`.
      if (script === "verify" && !args.length) verifies++;
      return true;
    };
    // main moves while phase 1 runs; the rebase before phase 2 catches the branch up.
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
    assert.equal(verifies, 0, "the next phase owner's checks take main in");
    assert.ok(w.story("alpha").spent!.some((e) => e.step === "rebase before phase 2"));
    const at = w.stepMarks.indexOf("alpha rebase");
    assert.ok(at > 0 && w.stepMarks[at + 1] === "alpha -", `the rebase shows as its own step, cleared once done: ${w.stepMarks.join(", ")}`);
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
      // main moved during phase 1, and the plain rebase before phase 2 conflicts.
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
        assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
      } else {
        assert.equal(code, 3);
        assert.deepEqual(w.phases, ["alpha:1"]);
        assert.match(w.story("alpha").stop!.reason, /rebase onto main needs the user: both sides changed X/);
      }
    }
  });

  it("never rebases before a phase's rest, and waits while the worktree has uncommitted changes", async () => {
    const w = world(["alpha"]);
    const rebases: number[] = [];
    // main moved from the start; phase 1's report has no outcome, so the story stops there and its rest runs on
    // --resume, on the old base; a dirty tree defers the rebase before phase 1.
    w.outcomes = [""];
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
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /the report of phase 1 has no outcome/);
    await new QueueRun(w.deps, { resume: true }).run();
    assert.deepEqual(w.phases.slice(0, 3), ["alpha:1", "alpha:1:rest", "alpha:2"]);
    // Deferred before phase 1, none before its rest, then before phase 2, and the end-of-run rebase, whose rounds main
    // (never caught up here) uses up.
    assert.deepEqual(rebases, [2, ...Array<number>(MERGE_REBASES).fill(3)]);
  });

  it("stops at the window after the take-up, and runs the story on --resume", async () => {
    const w = world(["alpha"]);
    w.usage = [98];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    let story = w.story("alpha");
    assert.equal(story.status, "running");
    assert.equal(story.stop!.reason, "window: the 7-day window is at 98%, ceiling 98%. Resume after the window frees up");
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, "a stopped story waits for --resume");
    w.usage = [5];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    story = w.story("alpha");
    assert.equal(story.status, "done");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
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
    assert.deepEqual([owner.model, owner.effort, owner.contextThreshold], ["opus", "high", 200000]);
    const retro = w.agents.find((a) => a.role === "retro")!;
    assert.deepEqual([retro.model, retro.effort], ["opus", "high"]);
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
    assert.ok(w.lines.includes("run-queue: settings: owner opus/high, checker opus/max, parallel 1, phaseCap 6, contextThreshold 200000"), w.lines.join("\n"));
  });

  it("the settings' ceiling is the run's ceiling", async () => {
    const w = world(["alpha"]);
    w.usage = [50];
    w.limits = limitsOf({ ceiling: 50 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 50%/);
  });

  it("the settings' stories stops after that many merges without recording a stop", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    let [alpha, beta] = [w.story("alpha"), w.story("beta")];
    assert.equal(alpha!.status, "done");
    assert.equal(beta!.status, "todo");
    assert.equal(beta!.stop, undefined);
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal(w.limits!.stories, 0, "the merge is counted off the stored settings");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "with no story left the run ends at once");
    assert.equal(w.story("beta").status, "todo");
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "the next run takes the next story");
    beta = w.story("beta");
    assert.equal(beta!.status, "done");
  });

  it("the ceiling check wins over stories", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [98];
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

  it("a graceful stop during a phase's rest lets the rest finish and starts no new phase", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // Phase 1's report has no outcome, so the story stops there; the signal comes while the --resume runs its rest.
    w.outcomes = [""];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    w.signalAfterPhase = 1;
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest"]);
    assert.equal(w.story("alpha").phase, "2");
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

  it("a reload lets a phase started before finish its rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // Phase 1's report has no outcome, so the story stops there; the reload is asked before the --resume runs its rest.
    w.outcomes = [""];
    w.afterPhase = (n) => {
      if (n === 1) w.limits = limitsOf({ ceiling: 98, reload: true });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), RELOAD_EXIT);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest"]);
    assert.equal(w.story("alpha").phase, "2");
  });

  it("a reload between stories starts nothing, and a stopped story still waits for --resume", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT);
    assert.deepEqual([w.agents, w.owners], [[], []]);
    assert.equal(w.story("alpha").status, "todo");
    const s = world(["alpha"]);
    seedState(s.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00Z" } });
    s.limits = limitsOf({ ceiling: 98, reload: true });
    assert.equal(await new QueueRun(s.deps, { resume: false }).run(), 3);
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
    assert.deepEqual(w.limits, { ...settingsOf(), ceiling: 90, stories: 0, reload: false, skipRetro: false, stopAt: null, stopAfter: null, forceNext: null }, "the standing settings stand too");
    assert.ok(lines.includes("run-queue: stories limit: 1 more story may merge in this run"));
    assert.ok(lines.includes("run-queue: 3 stories merged, no story left in the stories limit; gamma is next"));
  });

  it("with one epic REFINING, exits 3 with no stop, saying why its story waits, and runs it once its keyword is READY, with no file moved", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    const files = epicFiles(w.root);
    setEpicStatus(w.root, "alpha-epic.md", "REFINING");
    const refining = next(loadBacklog(w.root, new Date()));
    assert.equal(refining.story, null, "a REFINING epic's story is not ready");
    assert.match(explainNext(refining), /^ {2}alpha +blocked epic refining$/m);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop, undefined);
    assert.deepEqual([w.agents, w.owners], [[], []]);
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
    assert.ok(lines.includes("run-queue:   epic alpha-epic.md (p1): 1 open, passed over"));
    assert.ok(lines.some((l) => /^run-queue: {3} {2}alpha +blocked epic refining$/.test(l)));
    setEpicStatus(w.root, "alpha-epic.md", "READY");
    assert.equal(next(loadBacklog(w.root, new Date())).story?.id, "alpha", "READY makes it ready");
    assert.deepEqual(epicFiles(w.root), files, "no epic file moved");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
  });

  it("passes over an epic whose stories are blocked, logging each block, runs the next item, then exits 3 on the blocked one", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    setEpicStatus(w.root, "alpha-epic.md", "REFINING");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.stories().map((s) => `${s.id}:${s.status}:${s.stop ? "stopped" : "-"}`),
      ["alpha:todo:-", "beta:done:-"],
    );
    const passed = lines.indexOf("run-queue: epic alpha-epic.md (p1): 1 open, passed over");
    assert.ok(passed >= 0, "logged when beta is chosen");
    assert.match(lines[passed + 1]!, /^run-queue: {3}alpha +blocked epic refining$/);
    assert.ok(passed < lines.findIndex((l) => l.startsWith("run-queue: beta taken up")));
    assert.ok(lines.includes("run-queue: open stories, but none ready; settle their blocks and launch again (no --resume needed):"));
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
    const order = next(loadBacklog(w.root, new Date()));
    assert.equal(order.story?.id, "alpha");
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
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(
      w.owners.filter((o) => o.phase.endsWith(":1")).map((o) => o.phase),
      ["solo:1", "alpha:1", "alpha-2:1", "mid:1"],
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
    assert.deepEqual(branch, [{ message: done, paths: [`${STORIES_DIR}/alpha.md`, `${DONE_STORIES_DIR}/alpha.md`, `${EPICS_DIR}/alpha-epic.md`] }]);
    assert.deepEqual(w.commits.slice(-2), [done, "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"], "committed before the merge");
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.state.json")), "the store holds the state, in no file");
    assert.equal(storyFile(w.root, "alpha"), join(w.root, DONE_STORIES_DIR, "alpha.md"));
    assert.ok(!existsSync(join(w.root, STORIES_DIR, "alpha.md")));
    assert.equal(w.story("alpha").status, "done");
  });
  it("with no ceiling the run's ceiling is its default: 98 when not given", async () => {
    const w = world(["alpha"]);
    w.usage = [98];
    w.limits = limitsOf({ stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /ceiling 98%/);
  });

  it("the default ceiling fixed at launch binds while the settings set none", async () => {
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

  it("a ceiling lowered mid-story stops the run at its next phase", async () => {
    const w = world(["alpha"]);
    // Readings: phase 1 before/after, phase 2 before.
    w.usage = [10, 10, 20];
    w.afterPhase = () => (w.limits = limitsOf({ ceiling: 20 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.equal(w.story("alpha").stop!.reason, "window: the 7-day window is at 20%, ceiling 20%. Resume after the window frees up");
  });

  it("stories 0 ends the run before the next phase after a rest, with no stop; the next launch goes on there", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // Phase 1's report has no outcome, so the story stops there and its rest runs on --resume.
    w.outcomes = [""];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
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
    assert.ok(lines.includes("run-queue: limits: ceiling 98% (default), stories 2 left"));
    // alpha's merge wrote stories 1; the store then holds none, and beta's merge counts off the last read limits.
    assert.ok(lines.includes("run-queue: the store holds no runner settings; keeping ceiling 98% (default), stories 1 left; owner opus/high, checker opus/high, parallel 1, phaseCap 6, contextThreshold 200000"), lines.join("\n"));
    assert.equal(w.limits, null);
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

  it("skips the retro and the optimize of a one-phase story with no incident, records the skip, and merges", async () => {
    const w = world(["alpha"], { phases: 1 });
    w.usage = [10];
    quietRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.deepEqual(w.agents, [], "no retro agent");
    assert.deepEqual(w.detached, [], "no optimize");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(alpha.spent!.at(-1), { id: "runner-2", step: "retro", points: 0, usd: 0, skipped: "one phase, no incident" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (done in one phase, no incident)"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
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
  });

  it("skips the retro and the optimize of a story with skipRetro that the gate would run, naming the gate's reason, and merges", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    quietRun(w);
    sendCommand(w.root, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(!w.agents.some((a) => a.role === "retro"));
    assert.deepEqual(w.detached, [], "no optimize");
    assert.deepEqual(w.captured, [], "no retro pack");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(alpha.spent!.at(-1), { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro on the story" });
    assert.ok(!alpha.spent!.some((e) => e.step === "optimize"));
    assert.ok(w.lines.includes("run-queue: retro and optimize for alpha skipped (skipRetro on the story; the gate would have run it: 2 phases ran)"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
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
      "output of npm run -s token-report -- --story alpha --retro\noutput of npm run -s optimization-ledger -- --triage alpha\n\n## Areas\n\n- alpha declared each area it changed in substance, and each area it declared measured major\n",
    );
    const prompt = w.agents.find((a) => a.role === "retro")!.prompt;
    assert.ok(prompt.includes("Measurement and ledger triage: tmp/state/full-runs/alpha-retro-pack.md; read it first"), prompt);
    assert.ok(!prompt.includes("Session ids"), prompt);
  });

  it("names each area the story changed in substance and did not declare, in the retro pack and as a note after the merge, and a declared minor one in the pack", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // The story's own commits change the engine past the line limit and the learner in one line; the optimize's
    // commit, left out, a workflow page.
    const diff = (path: string, n: number) => `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1 @@\n${"+x\n".repeat(n)}`;
    const log = `\x1ealpha C1: the reading\n\n${diff("src/interpret/solve.ts", 41)}${diff("src/tts/say.ts", 1)}${diff("docs/backlog/stories/alpha.md", 3)}\x1eoptimization OPT-1: a tip\n\n${diff(".claude/agents/worker.md", 90)}`;
    w.gitHook = (_cwd, args) => (args.includes("log") && args.includes("--no-merges") ? { ok: true, out: log } : null);
    // The story declares `tooling`, which its commits never touch.
    putStory(w.root, storyOf("alpha", { areas: ["tooling"] }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const line = "alpha changed area engine in substance, which it did not declare (major: 41 lines)";
    const pack = readFileSync(join(w.root, "wt", "alpha", "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8");
    assert.ok(pack.endsWith(`\n## Areas\n\n- ${line}\n- alpha declared area tooling, which measured minor (minor: not touched): a possible over-tag\n`), pack);
    assert.ok(w.lines.includes(`run-queue: note: ${line}`), w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => l.includes("area learner")), w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("says in the retro pack that the areas were not checked, and why, when git cannot read the story's commits", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // What git prints for `log main..HEAD` in a repo with no `main`.
    const fatal = "fatal: ambiguous argument 'main..HEAD': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'";
    w.gitHook = (_cwd, args) => (args.includes("log") && args.includes("--no-merges") ? { ok: false, out: fatal, reason: "no-such-ref" } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const pack = readFileSync(join(w.root, "wt", "alpha", "tmp", "state", "full-runs", "alpha-retro-pack.md"), "utf8");
    assert.ok(pack.endsWith(`\n## Areas\n\n- alpha's areas were not checked: git log main..HEAD failed: ${fatal}\n`), pack);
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
    w.usage = [98];
    quietRun(w);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.ok(w.story("alpha").stop, "the ceiling check stopped it");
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
    const lines = statusLines(loadBacklog(w.root, new Date()), ledger);
    assert.deepEqual(lines.slice(0, 3), ["epic alpha-epic.md (p1): 1 open", "  alpha: todo; ready", "story later (no priority): not ready yet"]);
    assert.ok(!lines.some((l) => /^(settings:|owner\b)/.test(l)), "the settings are main's to print, after these lines");
    assert.match(lines.at(-1)!, /^ {2}slow-reads: 2% per run; fix size: small; notified: none$/);
    assert.deepEqual(statusLines(loadBacklog(w.root, new Date()), join(dir, "missing.md")).at(-1), "opportunities: none");
  });
});

describe("run-queue lock and launch checks", () => {
  /** A temp root with a lock held by `pid` (none when null) and the runner's settings `settings` in its seeded store (none when null). */
  function lockRoot(pid: number | null, settings: RunnerSettings | null): { root: string } {
    const root = tempCheckout("run-queue-lock-");
    if (pid !== null) writeLock(root, { pid, started: null, merged: [], stories: [] });
    seedRoot(root, []);
    seedSettings(root, settings);
    return { root };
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
    const ends = steps.filter((step) => !/ (-|gate)$/.test(step));
    assert.deepEqual(ends, ["alpha retro", "alpha optimize", "alpha merge", "beta retro", "beta optimize", "beta merge"], "the retro, the optimize and the merge each show as their own step");
    assert.ok(steps.includes("alpha gate"), "a handoff's gate shows in the lock");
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
      assert.equal(tr.mode.pick(tr, loadBacklog(w.root, new Date())), "alpha");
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
    const { entry } = tr.spend("alpha", false);
    assert.equal(entry?.step, "audit");
    assert.deepEqual([entry?.before?.used, entry?.after?.used], [10, 12.5]);
    assert.ok(!("points" in entry!), "a step keeps its readings, never a delta");
    assert.equal(w.story("alpha").spent, undefined);
    assert.deepEqual(tr.spend("alpha", false), { after: null, entry: null });
    tr.apply({ kind: "spend-recorded", id: "alpha", spent: entry! });
    assert.deepEqual(w.story("alpha").spent, [{ ...JSON.parse(JSON.stringify(entry)), id: "runner-1" }]);
  });
});
