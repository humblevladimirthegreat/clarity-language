/** The runner's parked stories: a `PARKED` phase parks in the store, `haltOnPark`, and taking a parked story up again. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync } from "node:fs";
import { join } from "node:path";

import { epicStatus } from "./lib/epic-status.ts";
import { OLD_EPIC_DIRS } from "./lib/plan-paths.ts";
import { stopOf } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { park } from "./lib/run-queue-taken-up.ts";
import { QueueRun } from "./run-queue.ts";
import { world } from "./lib/run-queue-world.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { COMMIT_REFUSED, decide, parkIn, SCENES, TWO } from "./lib/git-scenes/run-queue-park.ts";

/** A phase report's one open decision, in the shape. */
const SHAPED = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";

/** A world of story alpha whose first phase returns `PARKED` with report body `body`, which its later reports leave out. */
function parkedOn(body: string) {
  const w = world(["alpha"]);
  w.usage = [10];
  w.outcomes = ["PARKED"];
  w.reportBody = body;
  w.afterPhase = (count) => {
    if (count === 1) w.reportBody = "";
  };
  return w;
}

describe("run-queue parked stories", () => {
  it("a PARKED report whose open decisions fail the shape check stops the story with the check's reasons and parks nothing", async () => {
    const w = parkedOn("\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Recommendation (high):** (a).\n");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.ok(!w.store.events().some((e) => e.command.kind === "parked"), "no parked command in the store");
    assert.equal(stopOf(w.run("alpha").life)!.reason, "the report of phase 1 parks on open decisions that fail the shape check: decision 1: it has no **Class:** line");
  });

  it("a PARKED report with no Open decisions section, or one that is none, parks on its Blocked line", async () => {
    for (const body of ["- Blocked: the copy needs a choice\n", "- Blocked: the copy needs a choice\n\n## Open decisions\n\nNone.\n"]) {
      const w = parkedOn(body);
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
      assert.equal(stopOf(w.run("alpha").life), undefined, "a park records no stop");
      assert.deepEqual(parkIn(w, "alpha")!.decisions, [{ n: 1, text: "**the copy needs a choice** (from the phase report, which gave no options).", recommendation: null, confidence: null }]);
    }
  });

  it("a PARKED phase parks its story in the store with the report's decisions, writing nothing on main; once each is answered the next launch takes it up, clears the park, rebases and reruns the phase", async () => {
    const { w, first, open, openPhases, lifted, last, restored, inRun } = (await replayAsync(SCENES, "takeUp")).result;
    assert.equal(first.exit, 0);
    assert.deepEqual(first.phases, ["alpha:1", "beta:1", "beta:2"]);
    assert.equal(first.status, "running");
    assert.equal(first.stop, undefined, "a park records no stop");
    const park = first.park!;
    assert.equal(park.by, "phase");
    assert.equal(park.phase, "1");
    assert.equal(park.lifted, undefined);
    assert.deepEqual(park.decisions.map((d) => [d.n, d.text.split("\n")[0], d.recommendation]), [[1, "**Which spelling.**", "(a)."], [2, "**Which page.**", "none."]]);
    assert.equal(first.beta, "done");
    const before = first.mainGit.findIndex((a) => a.includes("run/beta"));
    assert.ok(!first.mainGit.slice(0, before < 0 ? undefined : before).some((a) => a[0] === "add" || a[0] === "commit"), first.mainGit.map((a) => a.join(" ")).join("\n"));
    assert.ok(!first.mainGit.some((a) => a[0] === "commit" && a.some((s) => s.startsWith("alpha"))), "no commit on main for the park");
    assert.ok(!first.reportOnMain, "the report stays on the run branch");
    assert.ok(first.reportInRun);
    assert.ok(!first.earlierLeft, "the park moves an earlier phase's report too");
    assert.equal(epicStatus(first.epic), "READY", "the epic stays where it is, READY");
    for (const dir of OLD_EPIC_DIRS) assert.ok(!existsSync(join(w.root, dir, "alpha-epic.md")), dir);
    assert.ok(w.store.events().some((e) => e.command.kind === "parked" && e.command.subject.id === "alpha"), "the park is a parked command in the store");
    assert.ok(first.lines.includes('run-queue: answer with npm run backlog -- decide alpha <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)'), first.lines.join("\n"));
    assert.ok(first.lines.some((l) => /^run-queue: alpha is parked \(running\): parked by phase 1 since .*, 2 of 2 decisions open$/.test(l)), first.lines.join("\n"));
    // With a decision still open, a launch leaves it parked, --resume or not.
    assert.deepEqual(open, [0, 0]);
    assert.deepEqual(openPhases, ["alpha:1", "beta:1", "beta:2"]);
    assert.ok(lifted !== undefined, "the last answer lifts the park");
    assert.equal(last, 0, "a settled parked story needs no --resume");
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2", "alpha:1:rest", "alpha:2"]);
    assert.ok(w.store.events().some((e) => e.command.kind === "park-cleared" && e.command.id === "alpha"), "the take-up clears the park");
    assert.ok(restored, "the take-up copies the earlier phase's report back, where the retro reads it");
    // The rebase takes main in, where beta's merge is, before the phase reruns.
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
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    sendCommand(w.root, { kind: "stopped", id: "alpha", reason: "a step failed" }, "runner");
    assert.equal(stopOf(w.run("alpha").life)!.reason, "a step failed");
    assert.equal(parkIn(w, "alpha")!.by, "phase", "the stop leaves the park");
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(stopOf(w.run("alpha").life), undefined, "--resume clears the stop");
    assert.equal(parkIn(w, "alpha")!.lifted, undefined, "and leaves the park");
    assert.deepEqual(w.phases, ["alpha:1"]);
  });

  it("park with an epic puts the park on the epic's record, not the story's, and names the epic to answer", async () => {
    const w = world(["alpha"]);
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    const asked = { at: "2026-12-05T10:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text: "Split the epic?", recommendation: null, confidence: null }] };
    await assert.rejects(park(new QueueRun(w.deps, { resume: false }), "alpha", asked, "alpha-epic.md"), (e: Error & { kind?: string }) => e.kind === "parked");
    assert.equal(parkIn(w, "alpha"), undefined, "the story has no park of its own");
    assert.ok(w.store.events().some((e) => e.command.kind === "parked" && e.command.subject.kind === "epic" && e.command.subject.id === "alpha-epic.md"));
    assert.ok(lines.includes('run-queue: answer with npm run backlog -- decide alpha-epic.md <n> "<answer>"; once each is answered, the next pick takes it up again (no --resume needed)'), lines.join("\n"));
  });

  it("a PARKED phase whose run state fails to commit parks the story and records a stop beside the park", async () => {
    const { w, exit } = (await replayAsync(SCENES, "commitRefused")).result;
    assert.equal(exit, 0);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"], "the stop ends alpha's slot only, and beta runs");
    assert.deepEqual(w.merges, ["beta"]);
    assert.equal(stopOf(w.run("alpha").life)!.reason, `parked by phase 1; committing its run state on the run branch failed: ${COMMIT_REFUSED}`);
    assert.equal(parkIn(w, "alpha")!.phase, "1", "the park stays");
  });

  it("with haltOnPark on, a park starts no new story and the runner exits 3; the next launch runs as usual and idles", async () => {
    const w = world(["alpha", "beta"], { settings: { haltOnPark: true } });
    const lines: string[] = [];
    w.deps.log = (line) => lines.push(line);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = SHAPED;
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.phases, ["alpha:1"], "beta never starts");
    assert.equal(parkIn(w, "alpha")!.phase, "1");
    assert.equal(w.story("beta").status, "todo");
    assert.ok(lines.includes("run-queue: alpha parked and haltOnPark is on; no new story starts"), lines.join("\n"));
    assert.equal(w.limits!.haltOnPark, true, "the key stays set");
    // A park writes no stop, so the next launch goes on with beta, then idles with alpha still parked.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "beta:1", "beta:2"]);
    assert.equal(w.story("beta").status, "done");
  });

  it("takes up a story parked mid-run in the same launch once the user answers its decision", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.outcomes = ["PARKED"];
    w.reportBody = SHAPED;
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

  it("a parked story whose take-up rebase is refused records a stop beside its lifted park, and --resume takes it up again with its rebase and reruns the phase with --rest", async () => {
    const { w, parked, refused, afterRefusal, plain, afterPlain, resumed, inRun } = (await replayAsync(SCENES, "rebaseRefused")).result;
    assert.deepEqual([parked, refused], [0, 0]);
    assert.equal(afterRefusal.stop, "git rebase main failed (other): pre-rebase: refused\nerror: The pre-rebase hook refused to rebase.");
    assert.ok(afterRefusal.lifted !== undefined, "the refused rebase leaves the lifted park");
    assert.ok(!afterRefusal.cleared, "no park-cleared before the rebase goes through");
    assert.deepEqual(afterRefusal.phases, ["alpha:1"]);
    // The stop beside the park waits for --resume.
    assert.equal(plain, 0);
    assert.deepEqual(afterPlain.phases, ["alpha:1"]);
    assert.ok(afterPlain.lifted !== undefined);
    assert.equal(resumed, 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"]);
    assert.equal(parkIn(w, "alpha"), undefined, "the take-up clears the park once its rebase has gone through");
    // --resume carries the decisions: the rebase, then the phase.
    const rebase = inRun.indexOf("rebase main");
    assert.ok(rebase >= 0 && inRun.indexOf("phase") > rebase, inRun.join("\n"));
    assert.equal(w.story("alpha").status, "done");
  });
});
