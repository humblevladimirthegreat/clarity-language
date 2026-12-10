/** The runner's parked stories: a `BLOCKED` phase, `haltOnPark`, and taking a parked story up again. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { parseStoryFile, writeStoryFile, type StoryFile } from "./lib/backlog-files.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, newPlanFile, runStateDir, STORIES_DIR, storyFile } from "./lib/plan-paths.ts";
import { parseSettings } from "./lib/run-queue-settings.ts";
import { QueueRun } from "./run-queue.ts";
import { world } from "./lib/run-queue-world.ts";

/** Story `id`'s file in the checkout at `root`, which holds none of its record. */
function fileOf(root: string, id: string): StoryFile {
  const path = storyFile(root, id);
  return parseStoryFile(id, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
}

/** As the user does in an editor: rewrites the body of story `id`'s file in the checkout at `root`. */
function editBody(root: string, id: string, edit: (body: string) => string): void {
  writeStoryFile(root, { ...fileOf(root, id), body: edit(fileOf(root, id).body) });
}

/** As the user does once each decision is settled: deletes story `id`'s `parked` flag on main. */
function unpark(root: string, id: string): void {
  const { parked: _parked, ...file } = fileOf(root, id);
  writeStoryFile(root, file);
}

describe("run-queue parked stories", () => {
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
});
