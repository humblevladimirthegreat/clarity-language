import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { parseStoryFile, writeStoryFile } from "./backlog-files.ts";
import { AGENT_DECISIONS_FILE, DONE_STORIES_DIR, EPICS_READY_DIR, newPlanFile, planFile, runStateDir, storyFile } from "./plan-paths.ts";
import { addLone, planWith, world, type World } from "./run-queue-world.ts";

const REMOVED = "alpha.md: removed by the runner; phase P2, the plan's last, left it in the tree";
const LOG = "run-queue: alpha phase P2 was the last, but the plan was left in the tree; the runner removed it";
const ENTRY = "*Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`).";

describe("run-queue: a plan its last phase left in the tree", () => {
  let w: World;
  let worlds: World[] = [];
  /** A world of story `alpha` (in its epic, or a lone story), 2 phases, the 7-day window at 10%. */
  const make = (lone = false): World => {
    const made = world(lone ? [] : ["alpha"]);
    if (lone) addLone(made, "alpha", 1);
    made.usage = [10];
    worlds.push(made);
    return made;
  };
  /** After phase `after`, writes the plan back into `alpha`'s run worktree (with `status` for its Status line) and a file in its run-state folder. */
  const leaveBehind = (on: World, after: number, status = "**Status:** READY"): void => {
    const before = on.afterPhase;
    on.afterPhase = (count) => {
      before?.(count);
      if (count !== after) return;
      const cwd = on.deps.worktree("alpha");
      writeFileSync(newPlanFile(cwd, "alpha"), planWith(2).replace("**Status:** READY", status));
      mkdirSync(runStateDir(cwd, "alpha"), { recursive: true });
      writeFileSync(join(runStateDir(cwd, "alpha"), "notes.md"), "notes\n");
    };
  };
  /** Makes `alpha`'s run worktree dirty at the first `git status --porcelain=v1` after phase `after`. */
  const dirtyAfter = (on: World, after: number): void => {
    let dirty = false;
    on.afterPhase = (count) => {
      if (count === after) dirty = true;
    };
    on.gitHook = (cwd, args) => {
      if (cwd !== on.deps.worktree("alpha") || args[0] !== "status" || args[1] !== "--porcelain=v1" || !dirty) return null;
      dirty = false;
      return { ok: true, out: " M src/stray.ts\0" };
    };
  };
  /**
   * Whether `alpha` went on to its merge: the store's log holds its *finishing*, its run branch holds the done step's
   * commit, and main took the branch in one merge, with no commit of its own.
   */
  const merged = (on: World): boolean =>
    on.store.events({ kind: "story", id: "alpha" }).some((e) => e.command.kind === "finishing") &&
    on.commits.includes(`alpha: done, its story file moved to ${DONE_STORIES_DIR}/`) &&
    on.mainGit.some((a) => a[0] === "merge" && a[1] === "--no-ff" && a[a.length - 1] === "run/alpha") &&
    !on.mainGit.some((a) => a[0] === "commit");

  beforeEach(() => {
    worlds = [];
    w = make();
  });
  afterEach(() => {
    for (const each of worlds) rmSync(each.root, { recursive: true, force: true });
  });

  it("removes the plan and its run-state folder in one commit, then merges", async () => {
    leaveBehind(w, 2);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const cwd = w.deps.worktree("alpha");
    assert.equal(w.story("alpha").stop, undefined);
    assert.equal(planFile(cwd, "alpha"), null);
    assert.equal(existsSync(runStateDir(cwd, "alpha")), false);
    assert.ok(w.commits.includes(REMOVED));
    assert.ok(w.lines.includes(LOG));
    assert.ok(merged(w));
    assert.equal(w.story("alpha").status, "done");
  });

  it("removes it on a resume after a stop that came after the last phase's DONE report", async () => {
    dirtyAfter(w, 2);
    leaveBehind(w, 2);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^the run worktree is dirty after phase P2/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.equal(w.story("alpha").stop, undefined);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(planFile(w.deps.worktree("alpha"), "alpha"), null);
    assert.ok(w.commits.includes(REMOVED));
    assert.ok(merged(w));
    assert.equal(w.story("alpha").status, "done");
  });

  it("moves the plan's Decided by agent entries to its epic's Status line, in the same commit", async () => {
    const cwd = w.deps.worktree("alpha");
    const epic = join(cwd, EPICS_READY_DIR, "alpha-epic.md");
    let paths: string[] = [];
    // The epic as the removal's commit holds it: the story's last commit deletes the file, since the story finishes it.
    let committed = "";
    w.gitHook = (at, args) => {
      if (at !== cwd || args[0] !== "commit" || args[2] !== REMOVED) return null;
      paths = args.slice(args.indexOf("--") + 1);
      committed = readFileSync(epic, "utf8");
      return null;
    };
    leaveBehind(w, 2, `**Status:** READY, 2026-12-01. ${ENTRY}`);
    const write = w.afterPhase!;
    w.afterPhase = (count) => {
      write(count);
      mkdirSync(join(cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(epic, "# Epic\n\n**Status:** READY, 2026-12-01.\n**Priority:** 1\n\n## Problem\n");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(committed, `# Epic\n\n**Status:** READY, 2026-12-01. Plan \`alpha.md\` landed 2026-12-05.\n${ENTRY}\n**Priority:** 1\n\n## Problem\n`);
    assert.ok(paths.includes(`${EPICS_READY_DIR}/alpha-epic.md`), paths.join(" "));
    assert.equal(planFile(cwd, "alpha"), null);
    assert.equal(w.story("alpha").status, "done");
  });

  it("moves a lone story's plan's Decided by agent entries to the audit log, in the removal commit, with no stop", async () => {
    const lone = make(true);
    const cwd = lone.deps.worktree("alpha");
    let paths: string[] = [];
    lone.gitHook = (at, args) => {
      if (at === cwd && args[0] === "commit" && args[2] === REMOVED) paths = args.slice(args.indexOf("--") + 1);
      return null;
    };
    leaveBehind(lone, 2, `**Status:** READY, 2026-12-01. ${ENTRY}`);
    assert.equal(await new QueueRun(lone.deps, { resume: false }).run(), 0);
    assert.equal(lone.story("alpha").stop, undefined);
    assert.equal(planFile(cwd, "alpha"), null);
    assert.ok(paths.includes(AGENT_DECISIONS_FILE), paths.join(" "));
    const log = readFileSync(join(cwd, AGENT_DECISIONS_FILE), "utf8");
    assert.ok(log.includes("## plan `alpha.md` (alpha is a lone story), "), log);
    assert.ok(log.includes("*Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`)."), log);
    assert.equal(lone.story("alpha").status, "done");
  });

  it("adds the landed clause to its epic's Status line when the plan holds no Decided by agent entries", async () => {
    const cwd = w.deps.worktree("alpha");
    const epic = join(cwd, EPICS_READY_DIR, "alpha-epic.md");
    let paths: string[] = [];
    // The epic as the removal's commit holds it: the story's last commit deletes the file, since the story finishes it.
    let committed = "";
    w.gitHook = (at, args) => {
      if (at !== cwd || args[0] !== "commit" || args[2] !== REMOVED) return null;
      paths = args.slice(args.indexOf("--") + 1);
      committed = readFileSync(epic, "utf8");
      return null;
    };
    leaveBehind(w, 2);
    const write = w.afterPhase!;
    w.afterPhase = (count) => {
      write(count);
      mkdirSync(join(cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(epic, "# Epic\n\n**Status:** READY, 2026-12-01.\n**Priority:** 1\n\n## Problem\n");
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(committed, "# Epic\n\n**Status:** READY, 2026-12-01. Plan `alpha.md` landed 2026-12-05.\n**Priority:** 1\n\n## Problem\n");
    assert.ok(paths.includes(`${EPICS_READY_DIR}/alpha-epic.md`), paths.join(" "));
    assert.ok(!w.lines.some((l) => l.includes("no landed clause")));
    assert.equal(w.story("alpha").status, "done");
  });

  it("removes a lone story's plan with no Decided by agent entries with no stop, and logs that no clause was written", async () => {
    const lone = make(true);
    leaveBehind(lone, 2);
    assert.equal(await new QueueRun(lone.deps, { resume: false }).run(), 0);
    assert.equal(lone.story("alpha").stop, undefined);
    assert.equal(planFile(lone.deps.worktree("alpha"), "alpha"), null);
    assert.ok(lone.commits.includes(REMOVED));
    assert.ok(lone.lines.includes("run-queue: alpha no landed clause was written for the plan `alpha.md` (alpha is a lone story)"), lone.lines.join("\n"));
    assert.equal(lone.story("alpha").status, "done");
  });

  it("lands a plan with no phase left on the resume after the user's decision, and merges", async () => {
    const one = world(["alpha"], { planPhases: 1 });
    worlds.push(one);
    one.usage = [10];
    one.outcomes = ["BLOCKED"];
    one.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - **Recommendation:** (a).\n";
    assert.equal(await new QueueRun(one.deps, { resume: false }).run(), 3);
    // Like a conductor that folded its parked phase, the plan's only one, into a Done bullet and left the plan.
    const file = newPlanFile(one.deps.worktree("alpha"), "alpha");
    writeFileSync(file, readFileSync(file, "utf8").replace(/^- \*\*P1,.*\n/m, "- **P1 part 1.** Done 2026-12-05.\n").replace(/^\*\*U1.*\n/gm, ""));
    const { parked: _parked, ...story } = parseStoryFile("alpha", readFileSync(storyFile(one.root, "alpha"), "utf8"), false).file;
    writeStoryFile(one.root, { ...story, body: story.body.replace(/\(a\)\.$/m, "$&\n   **User decision (2026-12-05):** settled.") });
    assert.equal(await new QueueRun(one.deps, { resume: true }).run(), 0);
    assert.ok(one.commits.includes("alpha.md: removed by the runner; phase P1, the plan's last, left it in the tree"), one.lines.join("\n"));
    assert.equal(planFile(one.deps.worktree("alpha"), "alpha"), null);
    assert.equal(one.story("alpha").status, "done");
  });
});
