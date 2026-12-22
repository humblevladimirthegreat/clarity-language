import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { HANDOFF_SECTIONS } from "./lib/handoff-check.ts";
import { DONE_STORIES_DIR } from "./lib/plan-paths.ts";
import { clusterCommit, doneBullets, holdingIds, REST_IDEAS_DIR, trimmedStory } from "./lib/run-queue-stop-now.ts";
import { limitsOf, loneOf, putStory, storyOf, until, world, writeStoryFileOf, type World } from "./lib/run-queue-world.ts";
import type { Transport } from "./lib/run-queue-settings.ts";
import { writeAbort } from "./lib/story-abort.ts";
import { readCut, readPause, setPause, writeCut } from "./lib/story-cut.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { QueueRun } from "./run-queue.ts";

const AT = "2026-12-18T10:00:00.000Z";
const TWO_ITEMS = "The part alpha covers.\n\n## Definition of Done\n\n- The first part is done.\n- The second part is done,\n  with a second line.\n";

/** A handoff whose **Landable cut:** names C1 and whose *Done items that hold* names D1. */
function landableHandoff(id: string): string {
  const body = (title: string): string => (title === "Done items that hold" ? "- D1: phase 1" : title === "Clusters left" ? "1. C2 (D2): the second part" : title === "Facts" ? "- The second part reads `x`." : title === "Work map" ? "- D1: C1, done. D2: C2, open.\n\n- C1 (D1): landable.\n- C2 (D2): landable." : "- none");
  return `# ${id}: handoff\n\n**Status:** IN PROGRESS\n\n**Landable cut:** C1: D1 holds through it\n\n${HANDOFF_SECTIONS.map((title) => `## ${title}\n\n${body(title)}\n`).join("\n")}`;
}

/** A world whose story `alpha` has two Done items and a phase 1 that hands off at a landable cut C1, its phase 2 gated. */
function cutWorld(): { w: ReturnType<typeof world>; release: () => void } {
  const w = world(["alpha"], { phases: 2 });
  w.usage = [10];
  w.limits = limitsOf({ ceiling: 98, stories: 1 });
  putStory(w.root, storyOf("alpha", { body: TWO_ITEMS, cloud: true }));
  w.handoffHook = (id) => landableHandoff(id);
  return { w, release: w.gate("alpha", "2") };
}

describe("run-queue: stopping a story under way (queues.md#cutting-a-story)", () => {
  it("holds a paused story at its next phase with no stop, its slot freed, and takes it up once the pause is off", async () => {
    const w = world(["alpha"], { phases: 2 });
    w.usage = [10];
    w.onPhase = (_cwd, _id, phase) => {
      if (phase === "1") setPause(w.root, "alpha", true, "user");
      return undefined;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.equal(w.story("alpha").stop, undefined);
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha is paused, by user") && l.includes("it holds at phase 2")), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha is paused (running)")), w.lines.join("\n"));
    setPause(w.root, "alpha", false, "user");
    w.onPhase = null;
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("ends the phase under way at once on an abort and carries it out, leaving the story todo", async () => {
    const w = world(["alpha"], { phases: 2 });
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    // No tag is taken, and main tracks no run state for the abort to delete.
    w.gitHook = (_cwd, args) => (args[0] === "rev-parse" && args.at(-1)?.startsWith("refs/tags/") ? { ok: false, out: "", reason: "other" } : args[0] === "ls-files" ? { ok: true, out: "" } : null);
    const release = w.gate("alpha", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:1"));
    writeAbort(w.root, "alpha", { reason: "wrong design", then: "requeue", by: "user", at: AT }, "user");
    w.pollNow();
    await until(() => w.ended.length > 0);
    release();
    await until(() => w.lines.some((l) => l.startsWith("run-queue: alpha: story alpha is todo again")));
    w.limits = limitsOf({ ceiling: 98, stories: 0 });
    w.pollNow();
    w.tickNow();
    await run;
    assert.deepEqual(w.ended, ["alpha process"]);
    assert.deepEqual(w.phases.slice(0, 1), ["alpha:1:ended"]);
    assert.ok(w.lines.includes("run-queue: alpha is aborted (wrong design), by user: nothing lands"), w.lines.join("\n"));
    assert.ok(w.mainGit.some((a) => a[0] === "branch" && a[1] === "-D" && a[2] === "run/alpha"), JSON.stringify(w.mainGit));
  });

  it("carries out an abort with --retro at the next boundary, its retro first, and commits the retro's tips file on main", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    // The requeued story, with no priority, is not taken up again in this run.
    w.afterPhase = () => sendCommand(w.root, { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: null }, "user");
    const tips = "docs/backlog/ideas/optimization/tips-from_alpha.md";
    w.gitHook = (_cwd, args) => (args[0] === "rev-parse" && args.at(-1)?.startsWith("refs/tags/") ? { ok: false, out: "", reason: "other" } : args[0] === "ls-files" && !args.includes(tips) ? { ok: true, out: "" } : args[0] === "diff" && args.includes("--name-only") ? { ok: true, out: `${tips}\n` } : null);
    w.onPhase = (cwd, _id, phase) => {
      if (phase !== "1") return undefined;
      writeAbort(w.root, "alpha", { reason: "wrong design", then: "requeue", retro: true, by: "user", at: AT }, "user");
      mkdirSync(join(cwd, "docs/backlog/ideas/optimization"), { recursive: true });
      writeFileSync(join(cwd, tips), "# tips\n");
      return undefined;
    };
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.deepEqual(w.agents.map((a) => a.role), ["retro"], w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: retro for alpha runs (the user aborted the story with --retro)")), w.lines.join("\n"));
    assert.equal(readFileSync(join(w.root, tips), "utf8"), "# tips\n");
    assert.ok(w.mainGit.some((a) => a[0] === "commit" && a.includes("alpha: the retro of its aborted run")), JSON.stringify(w.mainGit.filter((a) => a[0] === "commit")));
    assert.equal(w.story("alpha").status, "todo");
  });

  it("on a cut now with no commit named for the landable cluster, runs the phase again as the cut's final phase", async () => {
    const { w, release } = cutWorld();
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:2"));
    writeCut(w.root, "alpha", { reason: "scope grew", rest: "story", by: "user", at: AT, now: true });
    w.pollNow();
    await until(() => w.ended.length > 0);
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2:ended", "alpha:2:rest"]);
    const last = w.owners.at(-1)!;
    assert.deepEqual([last.final, last.cut], [true, "scope grew"]);
    assert.ok(w.lines.some((l) => l.includes("no commit on run/alpha is named for C1")), w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "done");
    assert.equal(readCut(w.root, "alpha"), null);
  });

  it("on a cut now with a commit named for the landable cluster, resets to it, writes the rest as a story with the parent's cloud and merges with no owner", async () => {
    const { w, release } = cutWorld();
    w.gitHook = (_cwd, args) => (args[0] === "log" && args.includes("main..HEAD") ? { ok: true, out: "bbb\talpha C2: half of it\naaa\talpha C1: the first part\n" } : null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:2"));
    writeCut(w.root, "alpha", { reason: "scope grew", rest: "story", by: "user", at: AT, now: true });
    w.pollNow();
    await until(() => w.ended.length > 0);
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2:ended"]);
    const wt = w.deps.worktree("alpha");
    assert.ok(w.git.some((g) => g.cwd === wt && g.args.join(" ") === "reset --hard aaa"), JSON.stringify(w.git.map((g) => g.args)));
    const rest = w.story("alpha-rest");
    assert.deepEqual([rest.from, rest.capSplit, rest.epic, rest.cloud], ["alpha", true, "alpha-epic.md", true]);
    assert.match(rest.body, /^Split from `alpha` when the user cut it on 2026-12-05 \(scope grew\)/);
    assert.match(rest.body, /## Definition of Done\n\n- The second part is done,\n {2}with a second line\.\n\n## Clusters left\n\n1\. C2 \(D2\): the second part\n\n## Facts\n\n- The second part reads `x`\./);
    assert.equal(w.story("alpha").status, "done");
    // The run worktree's file, which the fake merge does not carry to main's done folder as git would.
    const alpha = { body: readFileSync(join(wt, DONE_STORIES_DIR, "alpha.md"), "utf8") };
    assert.match(alpha.body, /The rest moved to `alpha-rest` when the user cut this story on 2026-12-05\./);
    assert.doesNotMatch(alpha.body, /second part/);
    assert.ok(w.commits.includes("alpha-rest: split from alpha, cut by the user, marked capSplit by the runner"), w.commits.join("\n"));
    assert.ok(w.lines.includes("run-queue: alpha phase 2 DONE, cut now by the user at C1: alpha-rest takes the rest"), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: note: alpha was cut by the user: alpha-rest takes the rest")), w.lines.join("\n"));
    assert.equal(readCut(w.root, "alpha"), null);
  });

  it("cuts the rest back to an idea on a cut now with --rest idea", async () => {
    const { w, release } = cutWorld();
    w.gitHook = (_cwd, args) => (args[0] === "log" && args.includes("main..HEAD") ? { ok: true, out: "aaa\talpha C1: the first part\n" } : null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:2"));
    writeCut(w.root, "alpha", { reason: "scope grew", rest: "idea", by: "user", at: AT, now: true });
    w.pollNow();
    await until(() => w.ended.length > 0);
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    const idea = readFileSync(join(w.root, REST_IDEAS_DIR, "alpha-rest.md"), "utf8");
    assert.match(idea, /^# Alpha, the rest\n\n\*\*Status:\*\* IDEA \(2026-12-05\)\. Cut back from the rest of story `alpha`, cut by the user: scope grew\./);
    assert.match(idea, /## Problem\n\n[^\n]+\n\n- The second part is done,/);
    assert.ok(!w.stories().some((s) => s.id === "alpha-rest"));
    assert.match(readFileSync(join(w.deps.worktree("alpha"), DONE_STORIES_DIR, "alpha.md"), "utf8"), /The rest was cut back to the idea `alpha-rest\.md`/);
  });

  it("refuses a split from the cut phase of a cut whose rest is not a story", async () => {
    const w = world(["alpha"], { phases: 2 });
    w.usage = [10];
    writeCut(w.root, "alpha", { reason: "scope grew", rest: "drop", by: "user", at: AT });
    w.onPhase = () => "- Split: `alpha-rest`\n";
    w.outcomesBy = { alpha: ["DONE"] };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual([w.owners[0]!.cut, w.owners[0]!.cutRest], ["scope grew", "drop"]);
    assert.match(w.story("alpha").stop?.reason ?? "", /but the user's cut drops the rest in place of a new story/);
  });
});

/** The steps a pause now ends at once, each held in its fake until the runner ends it (`World.gate`). */
const ENDED_STEPS = ["owner", "fix", "gate", "auditor", "retro", "optimize"] as const;
type EndedStep = (typeof ENDED_STEPS)[number];

/**
 * A world whose story `alpha`, of two phases, is held in step `step` under `transport`, with `started` true once the
 * step runs: the owner of phase 1; the fix of phase 1's gate, whose first test fails; the gate's verify; the auditor of
 * a refill that added story `opt-a`; the retro; the optimize.
 */
function heldWorld(step: EndedStep, transport: Transport): { w: World; started: () => boolean } {
  const w = world(["alpha"], { phases: 2 });
  w.usage = [10];
  w.limits = limitsOf({ ceiling: 98, transport });
  const wt = w.deps.worktree("alpha");
  if (step === "owner") w.gate("alpha", "1");
  if (step === "fix") {
    let failed = false;
    w.npmHook = (_cwd, script) => {
      if (script !== "test" || failed) return null;
      failed = true;
      w.gate("alpha", "1");
      return false;
    };
  }
  if (step === "gate") w.gate("alpha", "verify");
  if (step === "auditor") {
    putStory(w.root, storyOf("alpha", { kind: "refill" }));
    w.gitHook = (cwd, args) => (cwd === wt && args.join(" ") === "merge-base main HEAD" ? { ok: true, out: "base\n" } : args[0] === "diff" && args.includes("--diff-filter=A") ? { ok: true, out: "docs/backlog/stories/opt-a.md\0" } : null);
    w.onPhase = (_cwd, _id, phase) => {
      if (phase === "2") writeStoryFileOf(wt, loneOf("opt-a", null));
      return undefined;
    };
  }
  if (step === "auditor" || step === "retro" || step === "optimize") w.gate("alpha", step);
  const held = step === "owner" ? "alpha:1" : step === "gate" ? "alpha:verify" : `alpha:${step}`;
  return { w, started: step === "fix" ? () => w.owners.some((o) => o.gate !== undefined) : () => w.started.includes(held) };
}

describe("run-queue: a pause now (queues.md#cutting-a-story)", () => {
  for (const transport of ["process", "session"] as const) {
    for (const step of ENDED_STEPS) {
      // The optimize follows the merge: the story is done, so its tips file waits, and the step does not go on.
      const after = step === "optimize";
      it(`ends the ${step} at once under ${transport}, keeps the story's work with no stop, and ${after ? "its tips file waits" : "the step goes on when the pause lifts"}`, async () => {
        const { w, started } = heldWorld(step, transport);
        const run = new QueueRun(w.deps, { resume: false }).run();
        await until(started);
        setPause(w.root, "alpha", true, "user", true);
        w.pollNow();
        assert.equal(await run, 0, w.lines.join("\n"));
        assert.deepEqual(w.ended, [`alpha ${transport}`], w.lines.join("\n"));
        const held = w.story("alpha");
        assert.deepEqual([held.stop, readPause(w.root, "alpha")?.now], [undefined, true]);
        const phaseStep = step === "owner" || step === "fix" || step === "gate";
        assert.equal(held.status, phaseStep ? "running" : after ? "done" : "finishing");
        if (after) assert.ok(w.lines.includes("run-queue: alpha's optimize ended partway; its tips file waits for `npm run optimize -- alpha`"), w.lines.join("\n"));
        // A phase's owner or fix that ended partway has its spend marked so; an ended gate is owed.
        if (step === "owner" || step === "fix") assert.equal(held.spent?.at(-1)?.interrupted, true);
        if (step === "gate") assert.equal("gateOwed" in held && held.gateOwed, true);
        const ended = step === "fix" ? "its handoff fix" : step === "owner" ? "its phase under way" : `its ${step === "auditor" ? "audit" : step}`;
        assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha is paused now, by user") && l.endsWith(`${ended} ends at once`)), w.lines.join("\n"));
        setPause(w.root, "alpha", false, "user");
        w.limits = limitsOf({ ceiling: 98, transport });
        assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
        assert.equal(w.story("alpha").status, "done", w.lines.join("\n"));
        // A phase goes on as its rest under `--ended`, an owed gate runs with no owner, and an end step from its start.
        const owners = w.phases.filter((p) => p.startsWith("alpha:1"));
        if (step === "owner") assert.deepEqual([owners, w.owners[1]?.ended], [["alpha:1:ended", "alpha:1:rest"], true]);
        if (step === "fix") assert.deepEqual([owners, w.owners[2]?.ended], [["alpha:1", "alpha:1:ended", "alpha:1:rest"], true]);
        if (step === "gate") assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
        const roles = w.agents.map((a) => a.role);
        if (step === "auditor") assert.deepEqual(roles, ["auditor", "auditor", "retro"]);
        if (step === "retro") assert.deepEqual(roles, ["retro", "retro"]);
        if (after) assert.equal(w.detached.filter((d) => d.includes(" optimize ")).length, 1);
      });
    }
  }

  it("lets the take-up run on, the story holding before its first phase", async () => {
    const w = world(["alpha"], { phases: 2 });
    w.usage = [10];
    const make = w.deps.makeWorktree;
    w.deps.makeWorktree = (id) => {
      setPause(w.root, id, true, "user", true);
      return make(id);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.ended, w.started, w.story("alpha").status], [[], [], "running"]);
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha is paused now, by user") && l.includes("it holds at phase 1")), w.lines.join("\n"));
  });

  it("lets a rebase and its run merger run on, the story holding after the rebase", async () => {
    const w = world(["alpha"], { phases: 2 });
    w.usage = [10];
    // Main has moved, and the rebase conflicts, so the run merger settles it.
    w.gitHook = (cwd, args) => (cwd === w.root && args.join(" ") === "merge-base --is-ancestor main run/alpha" ? { ok: false, out: "", reason: "other" } : args.join(" ") === "rebase main" ? { ok: false, out: "CONFLICT", reason: "conflict" } : null);
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "run-merger") return agent(launch);
      setPause(w.root, "alpha", true, "user", true);
      return { session: "s-merger", exit: 0, result: { outcome: "rebased" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.ended, w.started], [[], []]);
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha is paused now, by user") && l.includes("it holds at phase 1")), w.lines.join("\n"));
  });

  it("lets the merge run on to the story's end", async () => {
    const w = world(["alpha"], { phases: 1 });
    w.usage = [10];
    w.gitHook = (cwd, args) => {
      if (cwd === w.root && args[0] === "merge" && args[1] === "--no-ff") setPause(w.root, "alpha", true, "user", true);
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.ended, w.merges, w.story("alpha").status], [[], ["alpha"], "done"]);
  });
});

describe("run-queue-stop-now: reading the story and the handoff", () => {
  it("reads the Definition of Done's bullets, the items that hold and the commit named for a cluster", () => {
    assert.deepEqual(doneBullets(TWO_ITEMS), ["- The first part is done.", "- The second part is done,\n  with a second line."]);
    assert.deepEqual([...holdingIds("## Done items that hold\n\n- D1: phase 1\n- D3a: half\n")], ["D1"]);
    const log = "c3\tx C3: three\nc2\tx C1, C2: both\nc1\tx C1: one\n";
    assert.deepEqual([clusterCommit(log, "x", "C2"), clusterCommit(log, "x", "C1"), clusterCommit(log, "x", "C4"), clusterCommit(log, "y", "C3")], ["c2", "c2", null, null]);
  });

  it("trims the Definition of Done and adds the line after the opening", () => {
    const text = `---\n{}\n---\nThe opening.\n\n**Design authority:** x.\n\n${TWO_ITEMS.slice(TWO_ITEMS.indexOf("## "))}\n## Open decisions\n\nnone\n`;
    const out = trimmedStory(text, ["- The first part is done."], "The rest moved.");
    assert.equal(out, "---\n{}\n---\nThe opening.\n\nThe rest moved.\n\n**Design authority:** x.\n\n## Definition of Done\n\n- The first part is done.\n\n## Open decisions\n\nnone\n");
  });
});
