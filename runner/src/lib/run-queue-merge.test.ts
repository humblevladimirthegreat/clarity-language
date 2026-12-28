import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { LINE_KINDS } from "./git-line-stats.ts";
import { replayAsync } from "./git-replay.ts";
import { DEAD_PID, EPIC_SIDES, SCENES } from "./git-scenes/run-queue-merge.ts";
import { storyId } from "./plan-paths.ts";
import { mergeLockPath } from "./runner-lock.ts";
import { narrow } from "./run-queue-life.ts";
import { runCheck } from "./project-checks.ts";
import { WORLD_PROJECT, world, type World } from "./run-queue-world.ts";
import { QueueRun } from "../run-queue.ts";

const DONE = "alpha: done, its story file moved to docs/backlog/done/";
const MERGE = "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha";
const EPIC = "docs/backlog/epics/alpha-epic.md";

/** The commits run in story `wt`'s run worktree, each as its arguments. */
const branchCommits = (w: World, wt: string): string[][] => w.git.filter((g) => g.cwd === wt && g.args[0] === "commit").map((g) => g.args);

/** Alpha's done life: what its merge recorded. */
const doneLife = (w: World) => narrow(w.run("alpha"), "done").life;

/** Lines by kind with `code` and `backlog` as given and every other kind at zero. */
const byKind = (code: number, backlogRemoved: number) => {
  const none = { added: 0, removed: 0, moved: 0 };
  return { ...Object.fromEntries(LINE_KINDS.map((kind) => [kind, none])), code: { added: code, removed: 0, moved: 0 }, backlog: { added: 0, removed: backlogRemoved, moved: 0 } };
};

/** What alpha's merge changes when its branch holds no code: its story file moved to done (a rename with no lines) and its seven-line epic deleted. */
const MOVED_ONLY = { files_changed: 2, lines_added: 0, lines_removed: 7, lines_modified: 0, commits: 2, lines: byKind(0, 7) };

describe("merge: the merge lock and a recorded retro", () => {
  it("merges a story stopped after its retro was skipped and resumed, with no second retro and no optimize", async () => {
    // The skip was recorded, then a stop (counted in `stops`, which the resume keeps) came before the merge; the gate
    // would now run the retro, but the recorded skip stands.
    const { result: w } = await replayAsync(SCENES, "resumed");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.deepEqual(alpha.spent!.filter((e) => e.step === "retro" || e.step === "optimize"), [{ step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" }]);
    assert.ok(!w.lines.some((l) => l.includes("retro for alpha")), w.lines.join("\n"));
  });

  it("moves the story's file to done in one commit on the run branch before the merge, commits nothing on main, runs no recorded retro or optimize, and releases the lock", async () => {
    const { result: { w, wt } } = await replayAsync(SCENES, "moves");
    const [commit, ...more] = branchCommits(w, wt);
    assert.deepEqual(more, []);
    assert.deepEqual(commit!.slice(0, 4), ["commit", "-m", DONE, "--"]);
    // Both ends of the move, and the epic the story finishes, which the same commit deletes.
    assert.deepEqual(commit!.slice(4).sort(), ["docs/backlog/done/alpha.md", EPIC, "docs/backlog/stories/alpha.md"]);
    // The merge is the one commit main gets, and it brings the move with it.
    assert.deepEqual(w.commits, [DONE, MERGE]);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit" || a[0] === "add" || a[0] === "mv" || a[0] === "rm"), []);
    assert.equal(existsSync(join(w.root, "docs/backlog/done/alpha.md")), true);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), false);
    // Each step is begun in the journal before it runs, and the story's end is its last event, sent once the merge is cleaned up.
    assert.deepEqual(w.store.events().map((e) => (e.command.kind === "step-begun" ? e.command.step : e.command.kind)).slice(-5), ["rebase", "merge", "fold", "cleanup", "done"]);
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.equal(existsSync(mergeLockPath(w.root)), false);
    // Its work commit and its end's, the move and the epic's deletion; no wait for a free lock.
    assert.deepEqual([doneLife(w).changes, doneLife(w).mergeWaitMs], [MOVED_ONLY, 0]);
  });

  it("stops the story when git refuses the commit of its last files, with the worktree as it was and nothing merged", async () => {
    const { result: { w, wt, error } } = await replayAsync(SCENES, "commitRefused");
    assert.equal(error?.message, "committing alpha's last files on run/alpha failed, so nothing is merged: error: something refused");
    assert.equal(existsSync(join(wt, "docs/backlog/stories/alpha.md")), true);
    assert.equal(existsSync(join(wt, "docs/backlog/done/alpha.md")), false);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "merge"), []);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.equal(alpha.stop!.reason, error!.message);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), true);
  });

  it("waits three times while main has a dirty file the branch changes, then stops naming it, with no merge", async () => {
    const { result: { w, error } } = await replayAsync(SCENES, "dirtyMain");
    const reason = "main has uncommitted changes to files the branch changes: docs/backlog/follow-ups.md";
    assert.equal(error?.message, reason);
    assert.deepEqual(w.pauses, [20_000, 20_000, 20_000]);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "merge"), []);
    assert.equal(w.story("alpha").status, "finishing");
    assert.equal(w.story("alpha").stop!.reason, reason);
  });

  it("bug N: records the retro's exit in its spent entry, runs the optimize only after a retro recorded with exit 0, not with a failing exit or none", async () => {
    // Alpha has no retro recorded and its retro exits 2; beta's is recorded with exit 0; gamma's with no exit.
    const { result: w } = await replayAsync(SCENES, "retroExits");
    assert.equal(w.story("alpha").spent!.find((e) => e.step === "retro")!.exit, 2);
    assert.deepEqual(w.agents.filter((a) => a.role === "retro").map((a) => a.id), ["alpha"]);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")).map((d) => d.split(" ").at(-1)), ["beta"]);
  });

  it("waits while the lock names another live pid, and merges once it is removed", async () => {
    const { result: { w, held, lock } } = await replayAsync(SCENES, "lockLive");
    assert.deepEqual(held, { settled: false, status: "finishing" });
    assert.deepEqual(w.lines.filter((l) => l.includes("merge lock held")), [`run-queue: merge lock held by pid ${process.ppid}; waiting`]);
    assert.deepEqual(w.mergeWaitMarks, ["alpha wait", "alpha -"], "the wait is recorded, then cleared once the merge holds the lock");
    assert.equal(w.story("alpha").status, "done");
    assert.equal(lock, false);
  });

  it("pushes main after the merge when it is ahead of origin/main, nothing when it is not, and logs a refused push, the story done each time", async () => {
    // Alpha's main is ahead; beta's was pushed by another process right after its merge; gamma's push origin refuses;
    // delta's merge is told to push nothing.
    const { result: { w, pushes } } = await replayAsync(SCENES, "pushes");
    assert.deepEqual(pushes, { alpha: [["push", "origin", "main"]], beta: [], gamma: [["push", "origin", "main"]], delta: [] });
    for (const id of ["alpha", "beta", "gamma", "delta"]) assert.equal(w.story(id).status, "done", id);
    // Each line's first line, without the padding git puts after a remote's message.
    assert.deepEqual(w.lines.filter((l) => /main (not )?pushed/.test(l)).map((l) => l.split("\n")[0]!.trimEnd()), [
      "run-queue: alpha main pushed",
      "run-queue: beta main pushed",
      "run-queue: gamma main not pushed (git push origin main refused: remote: main is frozen",
      "run-queue: delta main not pushed (--no-push)",
    ]);
  });

  it("sums its waits for the merge lock over two passes, each recorded as it takes the lock", async () => {
    const { result: { w, first, second, held } } = await replayAsync(SCENES, "lockTwice");
    assert.equal(first?.message, "npm run fold-run-state wt/alpha failed, so the run worktree and its run state are kept; resume to fold again");
    assert.equal(second, null);
    const events = w.store.events({ kind: "story", id: storyId("alpha") });
    const waits = events.flatMap((e) => (e.command.kind === "merge-waited" ? [e.command.ms] : []));
    // On a miss, which pass lost its record: its wait not logged (one held line), or logged and not recorded.
    const kinds = events.map((e) => (e.command.kind === "step-begun" ? `step-begun ${e.command.step}` : e.command.kind));
    const heldLines = w.lines.filter((l) => l.includes("merge lock held"));
    assert.equal(waits.length, 2, `waits ${waits.join(", ")}, held ${held.join(", ")}\nevents: ${kinds.join(", ")}\nheld lines:\n${heldLines.join("\n")}`);
    // Both are timed by the monotonic clock, the wait rounded up and the hold down, and the merge's wait starts before
    // the log the scene waits for, so each wait is at least what the scene held the lock for, however loaded the machine.
    waits.forEach((ms, i) => assert.ok(ms >= held[i]!, `waits ${waits.join(", ")}, held ${held.join(", ")}`));
    assert.equal(doneLife(w).mergeWaitMs, waits[0]! + waits[1]!);
  });

  it("takes over a lock whose pid is dead", async () => {
    const { result: { w, lock } } = await replayAsync(SCENES, "lockDead");
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => l.includes(`names pid ${DEAD_PID}, which is not alive; taking it over`)));
    assert.equal(w.lines.some((l) => l.includes("merge lock held")), false);
    assert.equal(lock, false);
  });
});

describe("merge: what a merge records", () => {
  it("counts the merge against main's tip it was made on: the code main gained after the branch forked, which the rebase brought in, is left out", async () => {
    const { result: w } = await replayAsync(SCENES, "rebased");
    // The branch's three code lines and its three commits; main's five-line file and its commit are not counted.
    assert.deepEqual(doneLife(w).changes, { files_changed: 3, lines_added: 3, lines_removed: 7, lines_modified: 0, commits: 3, lines: byKind(3, 7) });
  });

  it("notes why git gave no changes, and sets the story done without them", async () => {
    const { result: w } = await replayAsync(SCENES, "changesUnread");
    assert.deepEqual([Object.hasOwn(doneLife(w), "changes"), doneLife(w).mergeWaitMs], [false, 0]);
    assert.deepEqual(w.lines.filter((l) => l.includes("note:")).map((l) => l.replace(/[0-9a-f]{40}/g, "<merge>")), ["run-queue: note: alpha's change stats were not recorded: git diff <merge>^1 <merge> failed: fatal: the disk went away"]);
  });
});

describe("merge: a stop or a crash after git merge lands, resumed", () => {
  const merges = (w: World) => w.commits.filter((c) => c.startsWith("merge --no-ff")).length;
  const folds = (calls: string[]) => calls.filter((c) => c === "fold-run-state").length;

  it("bug B: goes on past a merge main already holds when a crash came before anything was recorded", async () => {
    const { result: { w, wt, first, at, second } } = await replayAsync(SCENES, "crashBefore");
    assert.equal(first?.message, "crash");
    assert.equal(second, null);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(existsSync(wt), false);
    assert.ok(!w.mainGit.slice(at).some((a) => a[0] === "merge" && a[1] === "--no-ff"));
    assert.ok(!w.lines.some((l) => l.includes("needs the user") || l.includes("main moved")));
  });

  it("commits the story's last files once when git merge refused, the epic left on main: the resumed merge finds them made, commits nothing, and deletes the epic there", async () => {
    const { result: { w, first, between, second } } = await replayAsync(SCENES, "mergeRefused");
    // A merge another session left unconcluded on main.
    assert.equal(first?.message, "git merge --no-ff run/alpha refused: fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.");
    // The story's end is committed on the branch, and the refused merge left main as it was.
    assert.deepEqual(between, { commits: [DONE, MERGE], wtDone: true, mainDone: false, epic: [false, true], status: "finishing" });
    assert.equal(second, null);
    assert.equal(existsSync(join(w.root, EPIC)), false);
    assert.deepEqual(
      w.lines.filter((l) => l.includes("alpha-epic.md is finished")),
      ["run-queue: alpha-epic.md is finished: its file is deleted in alpha's last commit on its run branch"],
      "the resumed merge finds the epic gone from the worktree and says nothing more",
    );
    assert.equal(w.story("alpha").status, "done");
    // The resumed merge commits nothing on the branch again and merges once more.
    assert.deepEqual(w.commits.slice(between.commits.length), [MERGE]);
    assert.equal(existsSync(join(w.root, "docs/backlog/done/alpha.md")), true);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), false);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit"), []);
  });

  it("bug C: stops on a failed fold before the worktree is removed, and folds again on resume", async () => {
    const { result: { w, wt, npm, first, between, second } } = await replayAsync(SCENES, "foldFails");
    assert.equal(first?.message, "npm run fold-run-state wt/alpha failed, so the run worktree and its run state are kept; resume to fold again");
    // The run worktree, and its run state, stay.
    assert.deepEqual(between, { wt: true, worktreeCalls: 0, step: "fold", status: "finishing" });
    assert.equal(second, null);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(folds(npm), 2);
    assert.equal(existsSync(wt), false);
  });

  it("bug B: goes on at the removal after git worktree remove refused, without folding again", async () => {
    const { result: { w, wt, npm, first, step, second } } = await replayAsync(SCENES, "removeRefused");
    assert.equal(first?.message, `git worktree remove ${wt} refused: fatal: '${wt}' contains modified or untracked files, use --force to delete it`);
    assert.equal(step, "cleanup");
    assert.equal(second, null);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(folds(npm), 1);
    assert.equal(existsSync(wt), false);
  });

  it("bug B: goes on at the branch's deletion after git branch -d refused, with the worktree already removed", async () => {
    const { result: { w, first, second }, root } = await replayAsync(SCENES, "branchRefused");
    assert.equal(
      first?.message,
      `git branch -d run/alpha refused: error: could not delete reference refs/heads/run/alpha: cannot lock ref 'refs/heads/run/alpha': Unable to create '${root}/.git/refs/heads/run/alpha.lock': File exists.\n\nAnother git process seems to be running in this repository, or the lock file may be stale`,
    );
    assert.equal(second, null);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    // The refused deletion and the resumed one.
    assert.equal(w.mainGit.filter((a) => a[0] === "branch").length, 2);
    assert.equal(w.mainGit.filter((a) => a[0] === "worktree" && a[1] === "remove").length, 1, "the removed worktree is not removed again");
    assert.ok(!w.lines.some((l) => l.includes("needs the user")));
    assert.equal(w.agents.length, 0);
  });

  it("resumes at the merge step after a crash right after git merge, and makes no second merge", async () => {
    const { result: { w, wt, main, tip, first, end, second } } = await replayAsync(SCENES, "crashAfterMerge");
    assert.equal(first?.message, "crash");
    assert.deepEqual(end, { step: "merge", main, tip, at: "2026-12-05T00:00:00.000Z" });
    assert.equal(second, null);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.ok(w.lines.includes("run-queue: alpha main already holds run/alpha; the merge goes on from the fold"));
    assert.equal(existsSync(wt), false);
    // Read from the merge commit the first pass made, as a merge in one pass reads it.
    assert.deepEqual(doneLife(w).changes, MOVED_ONLY);
  });

  it("bug B: a story whose journal is at the cleanup, its worktree removed, merges and folds nothing again and removes only what is left", async () => {
    const { result: { w, npm } } = await replayAsync(SCENES, "atCleanup");
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 0);
    assert.deepEqual(npm, []);
    assert.ok(!w.mainGit.some((a) => a[0] === "worktree"), "git finds no worktree left to remove");
  });
});

describe("merge: a finished epic", () => {
  it("bug Q: keeps an epic with another open story, in main, on the branch alone or in main alone since the fork, and a standing epic; passes over an epic with no file", async () => {
    const { result: sides } = await replayAsync(SCENES, "epicKept");
    // The story's end is one commit on its run branch, the epic's file left out.
    const side = (id: string) => ({ status: "done", epicInMain: id !== "nofile", last: [[`docs/backlog/done/${id}.md`, `docs/backlog/stories/${id}.md`]], finished: [] });
    assert.deepEqual(sides, Object.fromEntries(EPIC_SIDES.map((id) => [id, side(id)])));
  });

  it("bug Q: deletes the epic of the last story merged, in the story's last commit on its run branch, copying its Decided by agent prose nowhere", async () => {
    const { result: { w, last } } = await replayAsync(SCENES, "epicDecided");
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(last.map((paths) => [...paths].sort()), [["docs/backlog/done/alpha.md", EPIC, "docs/backlog/stories/alpha.md"].sort()]);
    assert.equal(existsSync(join(w.root, EPIC)), false, "the merge brings the deletion to main");
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit"), []);
    assert.deepEqual(w.lines.filter((l) => l.includes("alpha-epic.md is finished")), ["run-queue: alpha-epic.md is finished: its file is deleted in alpha's last commit on its run branch"]);
  });
});

/** The project's settings with two extra checks: this repo's forms drill, for its paths, and a slower one that both kinds of path reach. */
const withExtras: World["project"] = {
  ...WORLD_PROJECT,
  checks: {
    ...WORLD_PROJECT.checks,
    extra: [
      { name: "forms drill", command: ["npm", "run", "-s", "forms", "--", "--drill", "--compare"], paths: ["src/forms/", "src/grammar/forms/"] },
      { name: "long docs/a", command: ["npm", "run", "-s", "long"], paths: ["src/forms/", "docs/meta/a.md"] },
    ],
  },
};

/** What `branchMerge` may be given: main's file `gained` after the last phase (null: main stays), the checks' exits in order, then 0, and whether a fix leaves the branch's tip where it was. */
type MergeCase = { project?: World["project"]; gained?: string | null; exits?: number[]; fixMoves?: boolean };

/**
 * Alpha's run to its merge's end, its branch changing `changes`. Gives each script the merge runs before its commit and
 * each fix, as `fix <tag>`, in order, with the fixes' prompts and the run's exit code.
 */
async function branchMerge(changes: string[], { project = WORLD_PROJECT, gained = null, exits = [], fixMoves = true }: MergeCase = {}): Promise<{ w: World; checks: string[]; prompts: string[]; exit: number }> {
  const w = world(["alpha"]);
  w.usage = [10];
  w.project = project;
  const wt = w.deps.worktree("alpha");
  const checks: string[] = [];
  const prompts: string[] = [];
  const answers = [...exits];
  let moved = false;
  let tip = 0;
  w.afterPhase = (n) => n === 2 && (moved = gained !== null);
  w.gitHook = (cwd, args) => {
    const line = args.join(" ");
    if (moved && line === "merge-base --is-ancestor main run/alpha") return { ok: false, out: "", reason: "other" };
    if (moved && args[0] === "diff" && args.at(-1) === "main") return { ok: true, out: gained! };
    if (line === "rebase main") moved = false;
    if (line === "rev-parse --verify --quiet run/alpha") return { ok: true, out: `tip${tip}` };
    return cwd === wt && args[0] === "diff" && args.includes("main...HEAD") ? { ok: true, out: changes.join("\0") } : null;
  };
  w.npmHook = (_cwd, script, args) => {
    // The fold comes after the merge commit.
    if (w.story("alpha").status !== "finishing" || script === "fold-run-state") return null;
    checks.push([script, ...args].join(" "));
    return answers.shift() ?? 0;
  };
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "run-merger") return agent(launch);
    checks.push(`fix ${launch.tag}`);
    prompts.push(launch.prompt);
    if (fixMoves) tip++;
    return { ...(await agent(launch)), result: { outcome: "fixed" } };
  };
  return { exit: await new QueueRun(w.deps, { resume: false }).run(), w, checks, prompts };
}

describe("merge: the settings' extra checks", () => {
  const FORMS = "src/forms/x.ts";
  const DRILL = "forms --drill --compare";
  const DRILL_FIX = "fix extra-forms-drill";

  it("runs none for settings that name none, whatever the branch changes", async () => {
    for (const changes of [[FORMS], ["scripts/y.ts"]]) {
      assert.deepEqual((await branchMerge(changes, { gained: "scripts/x.ts" })).checks, ["verify"], changes[0]);
      assert.deepEqual((await branchMerge(changes)).checks, [], changes[0]);
    }
  });

  it("runs each whose paths the branch changes after the whole check, or alone when the merge owes none", async () => {
    const cases: [string, string[], string | null, string[]][] = [
      ["main not moved", [FORMS], null, [DRILL, "long"]],
      ["main moved in what the whole check reads", [FORMS], "scripts/x.ts", ["verify", DRILL, "long"]],
      ["main moved under docs/backlog alone", [FORMS], "docs/backlog/follow-ups.md", [DRILL, "long"]],
      ["a path of the second alone", ["docs/meta/a.md"], null, ["long"]],
      ["no path of either", ["scripts/y.ts"], "scripts/x.ts", ["verify"]],
    ];
    for (const [name, changes, gained, expected] of cases) {
      const { w, checks } = await branchMerge(changes, { project: withExtras, gained });
      assert.deepEqual([checks, w.story("alpha").status], [expected, "done"], name);
    }
  });

  it("gives a failure one fix, whose commits owe the whole check and the other extra checks again", async () => {
    const { w, checks, prompts } = await branchMerge([FORMS], { project: withExtras, exits: [1] });
    assert.deepEqual([checks, w.story("alpha").status], [[DRILL, DRILL_FIX, DRILL, "verify", "long"], "done"]);
    assert.match(prompts[0]!, /and `npm run -s forms -- --drill --compare` then failed before the merge: fix, once/);
    assert.match(prompts[0]!, /Read what failed in `tmp\/logs\/merge-extra-forms-drill\.log`/);
    // The second extra check's fix sends the first one round again.
    const second = await branchMerge([FORMS], { project: withExtras, exits: [0, 1] });
    assert.deepEqual([second.checks, second.exit], [[DRILL, "long", "fix extra-long-docs-a", "long", "verify", DRILL], 0]);
    const still = await branchMerge([FORMS], { project: withExtras, exits: [1], fixMoves: false });
    assert.deepEqual([still.checks, still.exit], [[DRILL, DRILL_FIX, DRILL, "long"], 0], "a fix that commits nothing owes nothing more");
  });

  it("runs an extra check again after the whole check's own fix", async () => {
    const { checks } = await branchMerge([FORMS], { project: withExtras, gained: "scripts/x.ts", exits: [1] });
    assert.deepEqual(checks, ["verify", "fix verify", "verify", DRILL, "long"]);
  });

  it("stops the story when one still fails after its fix, and when it needs a second fix after another check's", async () => {
    const failed = await branchMerge([FORMS], { project: withExtras, exits: [1, 1] });
    assert.deepEqual(failed.checks, [DRILL, DRILL_FIX, DRILL]);
    assert.equal(failed.w.story("alpha").stop!.reason, "the check forms drill failed before the merge, and failed again after the run merger's fix; see tmp/logs/merge-extra-forms-drill.log in the run worktree");
    // The drill's fix, then the whole check's, which breaks the drill again.
    const undone = await branchMerge([FORMS], { project: withExtras, exits: [1, 0, 1, 0, 1, 0] });
    assert.deepEqual(undone.checks, [DRILL, DRILL_FIX, DRILL, "verify", "fix verify", "verify", DRILL, DRILL_FIX, DRILL]);
    assert.match(undone.w.story("alpha").stop!.reason, /^the check forms drill needed a second fix after another check's own/);
  });
});

/**
 * Alpha's run on settings that name `full` alone, a shell command that fails while its checkout holds `broken`; its
 * runs are real processes (`runCheck`). `broken` is left by phase 1 when `atGate`, and by main's move before the merge
 * when `atMerge`; the phase's fix and the run merger's each take it away. Gives where each check ran, and the fixes.
 */
async function onlyFull({ atGate = false, atMerge = false }): Promise<{ w: World; ran: string[]; fixes: string[] }> {
  const w = world(["alpha"]);
  w.usage = [10];
  const wt = w.deps.worktree("alpha");
  const ranFile = join(w.root, "tmp", "ran");
  mkdirSync(dirname(ranFile), { recursive: true });
  w.project = { version: 1, name: "a make project", checks: { full: { command: ["sh", "-c", 'basename "$PWD" >> "$1"; test ! -e broken', "check", ranFile] } } };
  const { check } = w.deps;
  w.deps.check = (command, spec, run) => (command[0] === "sh" ? runCheck(command, spec, run) : check(command, spec, run));
  const broken = join(wt, "broken");
  const fixes: string[] = [];
  let moved = false;
  w.afterPhase = (n) => {
    if (n === 1 && atGate) writeFileSync(broken, "");
    if (w.owners.at(-1)!.gate) {
      fixes.push(...w.owners.at(-1)!.gate!);
      rmSync(broken);
    }
    if (atMerge && n === 2) moved = true;
  };
  w.gitHook = (_cwd, args) => {
    const line = args.join(" ");
    if (line === "merge-base --is-ancestor main run/alpha" && moved) return { ok: false, out: "", reason: "other" };
    if (args[0] === "diff" && args.at(-1) === "main" && moved) return { ok: true, out: "x.c" };
    if (line === "rebase main" && moved) {
      moved = false;
      writeFileSync(broken, "");
    }
    // The checkout of main the gate runs its failed check in.
    if (args[0] === "worktree" && args[1] === "add") {
      const at = args.find((a) => a.endsWith(".baseline"));
      if (at !== undefined) mkdirSync(at, { recursive: true });
    }
    return null;
  };
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "run-merger") return agent(launch);
    fixes.push(launch.prompt);
    rmSync(broken);
    return { ...(await agent(launch)), result: { outcome: "fixed" } };
  };
  assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
  return { w, ran: existsSync(ranFile) ? readFileSync(ranFile, "utf8").trim().split("\n") : [], fixes };
}

describe("a project that names its whole check alone, a command that is no Node program", () => {
  it("runs it at the gate and at the merge", async () => {
    const { w, ran, fixes } = await onlyFull({});
    assert.deepEqual([ran, fixes, w.story("alpha").status], [["alpha"], [], "done"]);
    const { ran: both } = await onlyFull({ atMerge: true });
    assert.deepEqual(both, ["alpha", "alpha", "alpha"], "the gate, then the merge's check before and after its fix");
  });

  it("gives a failure at the gate one fix, once main's commit has passed the same check", async () => {
    const { w, ran, fixes } = await onlyFull({ atGate: true });
    assert.deepEqual([ran, fixes.length, w.story("alpha").status], [["alpha", "alpha.gate.baseline", "alpha"], 1, "done"]);
    assert.match(fixes[0]!, /^`sh -c .* fails; its output is in `tmp\/logs\/gate-1\.log`/);
  });

  it("gives a failure at the merge one fix, whose prompt names the command and its log, and no narrower check", async () => {
    const { fixes } = await onlyFull({ atMerge: true });
    assert.equal(fixes.length, 1);
    assert.match(fixes[0]!, /and `sh -c 'basename .*' check \S+` then failed after the rebase onto main: fix, once/);
    assert.match(fixes[0]!, /Read what failed in `tmp\/logs\/merge-verify\.log`/);
    assert.match(fixes[0]!, /- Do not run `sh -c /);
  });
});

/**
 * Alpha's run whose main moves once its last phase has run, and again during each of the merge's first `during` checks,
 * always in a file the build reads. `exits` answers the merge's checks in order (0 once they run out); gives the world,
 * the run's exit code and each of those checks, `verify` for the full one.
 */
async function movingMerge(during: number, exits: number[] = [], conflicts = 0): Promise<{ w: World; exit: number; checks: string[] }> {
  const w = world(["alpha"]);
  w.usage = [10];
  const wt = w.deps.worktree("alpha");
  let main = 0;
  let base = 0;
  let toConflict = conflicts;
  w.afterPhase = (n) => n === 2 && main++;
  w.gitHook = (cwd, args) => {
    const line = args.join(" ");
    if (line === "merge-base --is-ancestor main run/alpha") return base < main ? { ok: false, out: "", reason: "other" } : null;
    if (cwd === wt && line === "merge-base main HEAD") return { ok: true, out: `main${base}` };
    if (args[0] === "diff" && args.at(-1) === "main" && base < main) return { ok: true, out: "scripts/x.ts" };
    if (line !== "rebase main") return null;
    const settles = base > 0 && toConflict-- > 0;
    base = main;
    return settles ? { ok: false, out: "CONFLICT", reason: "conflict" } : null;
  };
  const checks: string[] = [];
  w.npmHook = (_cwd, script, args) => {
    // The merge's checks; the gate after a handoff runs `verify --since main --reuse`.
    if (script !== "verify" || args.includes("--reuse")) return null;
    checks.push([script, ...args].join(" "));
    if (checks.length <= during) main++;
    return exits[checks.length - 1] ?? 0;
  };
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => ({ ...(await agent(launch)), ...(launch.role === "run-merger" ? { result: { outcome: launch.tag === "verify" ? "fixed" : "rebased" } } : {}) });
  return { w, checks, exit: await new QueueRun(w.deps, { resume: false }).run() };
}

const mergerTags = (w: World) => w.agents.filter((a) => a.role === "run-merger").map((a) => a.tag);

describe("merge: main moves again after the full verify", () => {
  it("checks a later round with the scoped verify since main's commit the last check took in", async () => {
    const { w, checks } = await movingMerge(2);
    assert.deepEqual(checks, ["verify", "verify --since main1", "verify --since main2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("runs the full verify when the scoped one does not pass, whatever its exit, and starts no fix for it", async () => {
    for (const exit of [1, 69]) {
      const { w, checks } = await movingMerge(1, [0, exit]);
      assert.deepEqual(checks, ["verify", "verify --since main1", "verify"], `exit ${exit}`);
      assert.deepEqual(mergerTags(w), []);
      assert.equal(w.story("alpha").status, "done");
    }
  });

  it("runs the full verify after a later round's rebase whose conflict the run merger settled", async () => {
    const { w, checks } = await movingMerge(1, [], 1);
    assert.deepEqual(checks, ["verify", "verify"]);
    assert.deepEqual(mergerTags(w), [undefined]);
    assert.equal(w.story("alpha").status, "done");
  });
});

describe("merge: a verify that gives up waiting for memory", () => {
  it("runs it once more, with no fix, and merges when it passes", async () => {
    const { w, checks } = await movingMerge(0, [69]);
    assert.deepEqual(checks, ["verify", "verify"]);
    assert.deepEqual(mergerTags(w), []);
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => l.endsWith("npm run -s verify GAVE UP waiting for memory, 0s")), w.lines.join("\n"));
  });

  it("gives a failure of the second run its fix, and stops the story on a second give-up, with no fix", async () => {
    const failed = await movingMerge(0, [69, 1]);
    assert.deepEqual([failed.checks.length, mergerTags(failed.w), failed.w.story("alpha").status], [3, ["verify"], "done"]);
    const twice = await movingMerge(0, [69, 69]);
    assert.deepEqual([twice.checks.length, mergerTags(twice.w), twice.w.story("alpha").status], [2, [], "finishing"]);
    assert.match(twice.w.story("alpha").stop!.reason, /^the whole check gave up waiting for memory twice after the rebase onto main, so nothing was checked/);
  });
});

describe("runPhases: finishing only on evidence", () => {
  it("stops a running story whose run worktree is removed, and leaves it running", async () => {
    const { result: { w, error } } = await replayAsync(SCENES, "wtGone");
    assert.equal(error?.message, "the run worktree wt/alpha is missing");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "running");
    assert.equal(alpha.stop!.reason, "the run worktree wt/alpha is missing");
  });

  it("moves a story to finishing once its worktree is there and its phases are finished", async () => {
    const { result: { w, error } } = await replayAsync(SCENES, "phasesDone");
    assert.equal(error, null);
    assert.equal(w.story("alpha").status, "finishing");
  });
});
