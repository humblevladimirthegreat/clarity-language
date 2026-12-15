/** The runner's standing epics: a refill story's take-up, its auditor, the refill's outcome, and a done story's ledger opportunity. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { loadBacklog } from "./lib/backlog.ts";
import { parseStoryFile, type StoryFile } from "./lib/backlog-files.ts";
import { DONE_STORIES_DIR, storyFile, storyId } from "./lib/plan-paths.ts";
import { ledgerFile } from "./lib/run-queue-standing.ts";
import { QueueRun, statusLines } from "./run-queue.ts";
import { storeFor } from "./lib/backlog-store-for.ts";
import { storyOf, world, putStory } from "./lib/run-queue-world.ts";
import type { Checkout } from "./lib/checkouts.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { items, OPEN, putStanding, REFILL_STORY, SCENES, SOURCE, written } from "./lib/git-scenes/run-queue-standing.ts";

/** Story `id`'s file in the checkout at `root`, which holds none of its record. */
function fileOf(root: Checkout, id: string): StoryFile {
  const path = storyFile(root, id);
  return parseStoryFile(storyId(id), readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
}

describe("run-queue standing epics", () => {
  it("a refill story with a priority is picked at the top level by it, taken up at phase 1 with no plan, run by its phase owner, and audited", async () => {
    const { w, exit, picked } = (await replayAsync(SCENES, "audited")).result;
    const id = w.refill;
    assert.equal(picked, id, "next names the refill story at the top level");
    assert.equal(exit, 0);
    assert.ok(!w.mainGit.some((a) => a[0] === "commit" && a[2]?.startsWith(`refill ${id}: written`)), "the runner writes no refill story");
    assert.equal(fileOf(existsSync(storyFile(w.root, id)) ? w.root : w.deps.worktree(id), id).body, REFILL_STORY.body, "the story file is not rewritten");
    assert.ok(!w.commits.some((m) => m.startsWith(`${id}: plan written`)), "the runner writes no plan");
    assert.ok(w.store.events().some((e) => e.command.kind === "planned" && e.command.id === id && e.command.phases.join() === "1"), "planned in the store at phase 1, with no commit");
    assert.deepEqual(w.phases, [`${id}:1`]);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
      "the audit before the retro",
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

  it("removes from the epic's Source file each item a story quotes, in a commit of its own on the run branch, and logs the count", async () => {
    const { w, exit } = (await replayAsync(SCENES, "pruned")).result;
    assert.equal(exit, 0, w.lines.join("\n"));
    const id = w.refill;
    const commits = w.git.filter((c) => c.cwd !== w.root && c.args[0] === "commit").map((c) => c.args);
    const pruned = commits.find((args) => args[2] === `${id}: refill source pruned of 1 quoted item(s)`);
    assert.deepEqual(pruned?.slice(pruned.indexOf("--") + 1), [SOURCE], JSON.stringify(commits));
    assert.equal(readFileSync(join(w.root, SOURCE), "utf8"), items(OPEN), "the quoted item is gone, the other stays");
    assert.ok(w.lines.includes(`run-queue: ${id} refill: removed 1 follow-up item(s) a story already quotes`), w.lines.join("\n"));
  });

  it("an auditor that fails is logged, leaves the new stories with no priority, and the run goes on", async () => {
    const { w, exit } = (await replayAsync(SCENES, "auditFails")).result;
    // The refill's merge brings opt-a to main with no priority, so the run ends on an open story none of whose is ready.
    assert.equal(exit, 3);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["auditor", "retro"],
    );
    assert.equal(storeFor(w.root).story(storyId("opt-a"))?.priority?.value ?? null, null);
    assert.deepEqual([w.story(id).status, w.story(id).refill], ["done", { at: "2026-12-05", written: 1, auto: 1 }]);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: auditor for ${id} FAILED (exit 1`)), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue:     opt-a                            blocked no priority"), w.lines.join("\n"));
  });

  it("a refill that adds no story starts no auditor and records written 0", async () => {
    const { w, exit } = (await replayAsync(SCENES, "noStory")).result;
    assert.equal(exit, 0);
    const id = w.refill;
    assert.deepEqual(
      w.agents.map((a) => a.role),
      ["retro"],
    );
    assert.deepEqual(w.story(id).refill, { at: "2026-12-05", written: 0, auto: 0 });
    assert.ok(w.lines.includes(`run-queue: the refill ${id} added no story; no audit`));
  });

  it("checks a refill phase's handoff against the Definition of Done under the epic's `## Refill`, so a handoff naming its items goes on", async () => {
    const withDone = (await replayAsync(SCENES, "handoffDone")).result;
    const id = withDone.w.refill;
    assert.equal(withDone.exit, 0);
    assert.deepEqual(withDone.w.phases, [`${id}:1`, `${id}:2`]);
    assert.equal(withDone.w.story(id).status, "done");
    // The same refill against an epic with no such list on the run branch: the story has no Done item there, and its
    // handoff fails the check.
    const without = (await replayAsync(SCENES, "handoffWithout")).result;
    assert.equal(without.exit, 3);
    assert.deepEqual(without.w.phases, [`${id}:1`, `${id}:1:rest:fix`]);
    assert.match(without.w.story(id).stop!.reason, /no `## Definition of Done` bullets/);
  });

  it("--status shows a standing epic with its refill state", () => {
    const w = world([], { phases: 1 });
    putStanding(w.root);
    const epicLine = () => statusLines(loadBacklog(w.root, w.deps.now()), join(w.root, "missing.md")).find((l) => l.startsWith("epic opt.md"));
    assert.equal(epicLine(), `epic opt.md (p1, standing): 0 open, open refill ${REFILL_STORY.id}`);
    for (const id of ["opt-a", "opt-b"]) putStory(w.root, written(id, "review"));
    assert.equal(epicLine(), `epic opt.md (p1, standing): 2 open, open refill ${REFILL_STORY.id}`);
  });

  it("sets a done story's ledger opportunity to done in the commit that marks it done", async () => {
    const { w, exit } = (await replayAsync(SCENES, "ledger")).result;
    assert.equal(exit, 0);
    const ledger = ledgerFile(w.root);
    const statuses = [...readFileSync(ledger, "utf8").matchAll(/^### (\S+)[\s\S]*?- \*\*Status:\*\* (\S+)/gm)].map((m) => [m[1], m[2]]);
    assert.deepEqual(statuses, [
      ["slow-reads", "done"],
      ["other", "open"],
    ]);
    const done = w.git.find((c) => c.cwd !== w.root && c.args[0] === "commit" && c.args[2] === "alpha: done, its story file moved to docs/backlog/done/, opportunity slow-reads done");
    assert.ok(done, w.commits.join("\n"));
    assert.ok(done.args.slice(done.args.indexOf("--") + 1).includes(relative(w.root, ledger)), "the ledger rides in the run branch's done commit");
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
