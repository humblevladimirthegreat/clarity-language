/** The runner's standing epics: a refill story's take-up, its auditor, the refill's outcome, and a done story's ledger opportunity. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { loadBacklog, next, type Story } from "./lib/backlog.ts";
import { parseStoryFile, type StoryFile } from "./lib/backlog-files.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyFile, storyId, epicFile } from "./lib/plan-paths.ts";
import { ledgerFile } from "./lib/run-queue-standing.ts";
import { refillFileFront } from "./lib/backlog-standing.ts";
import { QueueRun, statusLines } from "./run-queue.ts";
import { storeFor } from "./lib/backlog-store-for.ts";
import { seedPriority } from "./lib/backlog-store-seed.ts";
import { storyOf, world, limitsOf, type World, type WorldOptions, putStory, writeStoryFileOf, handoffWith } from "./lib/run-queue-world.ts";
import type { Checkout } from "./lib/checkouts.ts";

/** Story `id`'s file in the checkout at `root`, which holds none of its record. */
function fileOf(root: Checkout, id: string): StoryFile {
  const path = storyFile(root, id);
  return parseStoryFile(storyId(id), readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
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

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section and no Done list. */
const STANDING_EPIC_BASE = [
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

/** `STANDING_EPIC_BASE` with a one-item `### Definition of Done`, which makes its refill story ready. */
const STANDING_EPIC = `${STANDING_EPIC_BASE}\n### Definition of Done\n\n- The stories are written.\n`;

type StandingWorld = World & { refill: string; lines: string[]; auditorExit: number };

/** The refill story of `opt.md` the writer adds: a lone story with `standing`, kind `refill`, given priority 1. */
const REFILL_STORY: Story = { ...refillFileFront("opt.md"), status: "todo", id: storyId("opt-refill-2026-12-05"), priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" };

/**
 * A world whose backlog holds standing epic `opt.md` and its written refill story (`REFILL_STORY`). The run worktree
 * is made with the epic in it, as a checkout of main has; the refill's phase writes `added` there, and git answers the
 * run branch's added files with them; the auditor writes a log ending in its result line and exits `auditorExit`.
 * The refill runs one phase unless `opts` says otherwise, and the world runs one story.
 */
function standingWorld(added: Story[], opts: WorldOptions = {}): StandingWorld {
  const w = world([], { phases: 1, ...opts }) as StandingWorld;
  mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
  seedPriority(w.root, { kind: "epic", id: epicFile("opt.md") }, 1, "user");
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
    mkdirSync(join(w.deps.worktree(id), EPICS_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  w.deps.phase = async (cwd, id, name, launch) => {
    for (const s of added) writeStoryFileOf(cwd, s);
    return phase(cwd, id, name, launch);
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
  it("a refill story with a priority is picked at the top level by it, taken up at phase 1 with no plan, run by its phase owner, and audited", async () => {
    const w = standingWorld([written("opt-a", "auto"), written("opt-b", "review")], { settings: { checker: { model: "fable", effort: "medium" } } });
    const id = w.refill;
    assert.equal(next(loadBacklog(w.root, new Date())).story?.id, id, "next names the refill story at the top level");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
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
    const source = "docs/backlog/follow-ups.md";
    const epic = STANDING_EPIC.replace("**Standing:** stories 5\n", `**Standing:** stories 5\n**Source:** \`${source}\`\n`);
    const items = (...lines: string[]): string => ["# Follow-ups", "", "## Items", "", ...lines, ""].join("\n");
    const [quoted, open] = ["- 2026-12-01 (`a.md` P1): fix the dead link", "- 2026-12-02 (`b.md` P1): rename the field"];
    const quoting = storyOf("old", { status: "done", epic: null, body: `The part.\n\n**Items** (\`${source}\`):\n\n- 2026-12-01 (\`a.md\` P1): "fix the dead link"\n` });
    const w = standingWorld([written("opt-a", "auto")]);
    // A checkout's files: the done story's, the epic's and the source's, on main and in the run worktree.
    const seed = (root: Checkout): void => {
      writeStoryFileOf(root, quoting);
      writeFileSync(join(root, EPICS_DIR, "opt.md"), epic);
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
    const pruned = commits.find((args) => args[2] === `${id}: refill source pruned of 1 quoted item(s)`);
    assert.deepEqual(pruned?.slice(pruned.indexOf("--") + 1), [source], JSON.stringify(commits));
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
    assert.equal(storeFor(w.root).story(storyId("opt-a"))?.priority?.value ?? null, null);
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

  it("checks a refill phase's handoff against the Definition of Done under the epic's `## Refill`, so a handoff naming its items goes on", async () => {
    const done = `${STANDING_EPIC_BASE}\n### Definition of Done\n\n- The scout's file for \`{story}\` is written.\n- The stories are written.\n`;
    // Every handoff names both of the epic's Done items, D1 and D2, as left.
    const run = async (epic: string): Promise<{ w: StandingWorld; exit: number }> => {
      const w = standingWorld([], { phases: 2 });
      const { makeWorktree } = w.deps;
      w.deps.makeWorktree = (id) => {
        const made = makeWorktree(id);
        writeFileSync(join(w.deps.worktree(id), EPICS_DIR, "opt.md"), epic);
        return made;
      };
      w.handoffHook = (id, phase) => handoffWith(id, phase).replace("1. D1, the rest", "1. D1 and D2, the rest");
      return { w, exit: await new QueueRun(w.deps, { resume: false }).run() };
    };
    const withDone = await run(done);
    const id = withDone.w.refill;
    assert.equal(withDone.exit, 0);
    assert.deepEqual(withDone.w.phases, [`${id}:1`, `${id}:2`]);
    assert.equal(withDone.w.story(id).status, "done");
    // The same refill against an epic with no such list in the run worktree: the story has no Done item there, and its
    // handoff fails the check.
    const without = await run(STANDING_EPIC_BASE);
    assert.equal(without.exit, 3);
    assert.deepEqual(without.w.phases, [`${id}:1`, `${id}:1:rest:fix`]);
    assert.match(without.w.story(id).stop!.reason, /no `## Definition of Done` bullets/);
  });

  it("--status shows a standing epic with its refill state", () => {
    const w = standingWorld([]);
    const epicLine = () => statusLines(loadBacklog(w.root, new Date()), join(w.root, "missing.md")).find((l) => l.startsWith("epic opt.md"));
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
