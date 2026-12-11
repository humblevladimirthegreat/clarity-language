/** The runner's parked stories: a `PARKED` phase parks in the store, `haltOnPark`, and taking a parked story up again. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { epicStatus } from "./lib/epic-status.ts";
import { epicFile, epicPath, OLD_EPIC_DIRS, runStateDir, phaseName } from "./lib/plan-paths.ts";
import { parseSettings } from "./lib/run-queue-settings.ts";
import { parkOf, stopOf } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { QueueRun } from "./run-queue.ts";
import { type World, world } from "./lib/run-queue-world.ts";

/** As `npm run backlog -- decide` does: answers decision `n` of story `id`'s park in the world's store. */
function decide(w: World, id: string, n: number): void {
  sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id }, n, text: "settled", accepted: true, at: "2026-12-05T10:00:00.000Z" }, "user");
}

/** Story `id`'s park in the world's store. */
const parkIn = (w: World, id: string) => parkOf(w.run(id).life);

const TWO = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n   - **Recommendation:** (a).\n2. **Which page.**\n";

describe("run-queue parked stories", () => {
  it("a PARKED phase parks its story in the store with the report's decisions, writing nothing on main; once each is answered the next launch takes it up, clears the park, rebases and reruns the phase", async () => {
    const w = world(["alpha", "beta"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    // Like the phase owner: the decisions go in the phase report only.
    w.reportBody = TWO;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"]);
    const alpha = w.run("alpha");
    assert.equal(alpha.life.status, "running");
    assert.equal(stopOf(alpha.life), undefined, "a park records no stop");
    const park = parkIn(w, "alpha")!;
    assert.equal(park.by, "phase");
    assert.equal(park.phase, "1");
    assert.equal(park.lifted, undefined);
    assert.deepEqual(park.decisions.map((d) => [d.n, d.text.split("\n")[0], d.recommendation !== null]), [[1, "**Which spelling.**", true], [2, "**Which page.**", false]]);
    assert.equal(w.story("beta").status, "done");
    const before = w.mainGit.findIndex((a) => a.includes("run/beta"));
    assert.ok(!w.mainGit.slice(0, before < 0 ? undefined : before).some((a) => a[0] === "add" || a[0] === "commit"), w.mainGit.map((a) => a.join(" ")).join("\n"));
    assert.ok(!w.mainGit.some((a) => a[0] === "commit" && a.some((s) => s.startsWith("alpha"))), "no commit on main for the park");
    assert.ok(!existsSync(join(runStateDir(w.root, "alpha"), "alpha-phase-1.md")), "the report stays on the run branch");
    assert.ok(existsSync(join(runStateDir(w.deps.worktree("alpha"), "alpha"), "alpha-phase-1.md")));
    assert.equal(epicStatus(readFileSync(epicPath(w.root, epicFile("alpha-epic.md")), "utf8")), "READY", "the epic stays where it is, READY");
    for (const dir of OLD_EPIC_DIRS) assert.ok(!existsSync(join(w.root, dir, "alpha-epic.md")), dir);
    assert.ok(w.store.events().some((e) => e.command.kind === "parked" && e.command.subject.id === "alpha"), "the park is a parked command in the store");
    assert.ok(lines.includes('run-queue: answer with npm run backlog -- decide alpha <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)'), lines.join("\n"));
    assert.ok(lines.some((l) => /^run-queue: alpha is parked \(running\): parked by phase 1 since .*, 2 of 2 decisions open$/.test(l)), lines.join("\n"));
    // With a decision still open, a launch leaves it parked, --resume or not.
    decide(w, "alpha", 2);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"]);
    decide(w, "alpha", 1);
    assert.ok(parkIn(w, "alpha")!.lifted !== undefined, "the last answer lifts the park");
    const wt = w.deps.worktree("alpha");
    const inRun: string[] = [];
    w.gitHook = (cwd, args) => {
      if (cwd !== wt) return null;
      inRun.push(args.join(" "));
      return null;
    };
    const start = w.phases.length;
    w.afterPhase = (count) => {
      if (count === start + 1) inRun.push("phase");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, "a settled parked story needs no --resume");
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2", "alpha:1:rest", "alpha:2"]);
    assert.ok(w.store.events().some((e) => e.command.kind === "park-cleared" && e.command.id === "alpha"), "the take-up clears the park");
    // The rebase takes main in, where the user's answers are, before the phase reruns.
    const rebase = inRun.indexOf("rebase main");
    assert.ok(rebase >= 0 && inRun.indexOf("phase") > rebase, inRun.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });

  it("a stop recorded on a parked story leaves the park, and --resume clears the stop and leaves the park", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // An older report's `BLOCKED` parks as `PARKED` does.
    w.outcomes = ["BLOCKED"];
    w.reportBody = TWO;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    sendCommand(w.root, { kind: "stopped", id: "alpha", reason: "a step failed" }, "runner");
    assert.equal(stopOf(w.run("alpha").life)!.reason, "a step failed");
    assert.equal(parkIn(w, "alpha")!.by, "phase", "the stop leaves the park");
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.equal(stopOf(w.run("alpha").life), undefined, "--resume clears the stop");
    assert.equal(parkIn(w, "alpha")!.lifted, undefined, "and leaves the park");
    assert.deepEqual(w.phases, ["alpha:1"]);
  });

  it("a park on a held story leaves the hold", async () => {
    const w = world(["alpha"]);
    sendCommand(w.root, { kind: "held", id: "alpha", for: "beta", paths: ["scripts/x.ts"], why: "footprint" }, "runner");
    sendCommand(w.root, { kind: "parked", subject: { kind: "story", id: "alpha" }, park: { at: "2026-12-05T10:00:00.000Z", by: "phase", phase: phaseName("1"), decisions: [{ n: 1, text: "Which?", recommendation: null, confidence: null }] } }, "runner");
    assert.ok(parkIn(w, "alpha"));
    const { life } = w.run("alpha");
    assert.equal(life.status === "done" ? undefined : life.held?.by, "beta", "the park leaves the hold");
  });

  it("park with an epic puts the park on the epic's record, not the story's, and names the epic to answer", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    const park = { at: "2026-12-05T10:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text: "Split the epic?", recommendation: null, confidence: null }] };
    await assert.rejects(new QueueRun(w.deps, { resume: false }).park("alpha", park, "alpha-epic.md"), (e: Error & { kind?: string }) => e.kind === "parked");
    assert.equal(parkIn(w, "alpha"), undefined, "the story has no park of its own");
    assert.ok(w.store.events().some((e) => e.command.kind === "parked" && e.command.subject.kind === "epic" && e.command.subject.id === "alpha-epic.md"));
    assert.ok(lines.includes('run-queue: answer with npm run backlog -- decide alpha-epic.md <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)'), lines.join("\n"));
  });

  it("skip ends the slot with no stop and no park", async () => {
    const w = world(["alpha"]);
    assert.throws(() => new QueueRun(w.deps, { resume: false }).skip("alpha", "not ready"), (e: Error & { kind?: string }) => e.kind === "skipped");
    assert.equal(stopOf(w.run("alpha").life), undefined);
    assert.equal(parkIn(w, "alpha"), undefined);
  });

  it("a PARKED phase whose run state fails to commit parks the story and records a stop beside the park", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = TWO;
    const wt = w.deps.worktree("alpha");
    w.gitHook = (cwd, args) => (cwd === wt && args[0] === "commit" && args[2] === "run state of alpha.md, stopped by the runner" ? { ok: false, out: "fatal: disk full", reason: "other" } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"], "the stop ends alpha's slot only, and beta runs");
    assert.deepEqual(w.merges, ["beta"]);
    assert.match(stopOf(w.run("alpha").life)!.reason, /^parked by phase 1; committing its run state on the run branch failed: fatal: disk full/);
    assert.equal(parkIn(w, "alpha")!.phase, "1", "the park stays");
  });

  it("with haltOnPark on, a park starts no new story and the runner exits 3; the next launch runs as usual", async () => {
    const w = world(["alpha", "beta"], { settings: { haltOnPark: true } });
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1"], "beta never starts");
    assert.equal(parkIn(w, "alpha")!.phase, "1");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(lines.includes("run-queue: alpha parked and haltOnPark is on; no new story starts"), lines.join("\n"));
    assert.equal((parseSettings(w.limits!) as { haltOnPark: boolean | null }).haltOnPark, true, "the key stays set");
    // A park writes no stop, so the next launch goes on with beta, then exits 3 with alpha still parked.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"]);
    assert.equal(w.story("beta").status, "done");
  });

  it("takes up a story parked mid-run in the same launch once the user answers its decision", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
      // While beta runs, the user settles alpha on main.
      if (count === 2) {
        decide(w, "alpha", 1);
      }
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2", "alpha:1:rest", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("does not take up a story parked mid-run in the same launch while a decision is open", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = TWO;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
      // One decision of two answered: the story keeps waiting.
      if (count === 2) decide(w, "alpha", 1);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"]);
    assert.equal(parkIn(w, "alpha")!.lifted, undefined);
  });

  it("a parked story whose take-up rebase is refused records a stop beside its lifted park, and --resume takes it up again with its rebase and reruns the phase with --rest", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    decide(w, "alpha", 1);
    const wt = w.deps.worktree("alpha");
    let refuse = true;
    const inRun: string[] = [];
    w.gitHook = (cwd, args) => {
      if (cwd !== wt) return null;
      if (args.join(" ") === "rebase main" && refuse) return { ok: false, out: "cannot rebase: You have unstaged changes.", reason: "other" };
      inRun.push(args.join(" "));
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(stopOf(w.run("alpha").life)!.reason, /^git rebase main failed \(other\)/);
    assert.ok(parkIn(w, "alpha")!.lifted !== undefined, "the refused rebase leaves the lifted park");
    assert.ok(!w.store.events().some((e) => e.command.kind === "park-cleared"), "no park-cleared before the rebase goes through");
    assert.deepEqual(w.phases, ["alpha:1"]);
    refuse = false;
    // The stop beside the park waits for --resume.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.ok(parkIn(w, "alpha")!.lifted !== undefined);
    const start = w.phases.length;
    w.afterPhase = (count) => {
      if (count === start + 1) inRun.push("phase");
    };
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"]);
    assert.equal(parkIn(w, "alpha"), undefined, "the take-up clears the park once its rebase has gone through");
    // --resume carries the decisions: the rebase, then the phase.
    const rebase = inRun.indexOf("rebase main");
    assert.ok(rebase >= 0 && inRun.indexOf("phase") > rebase, inRun.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });
});
