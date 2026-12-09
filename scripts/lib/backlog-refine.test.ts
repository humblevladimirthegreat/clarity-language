import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import { type Backlog, loadBacklog, type Story, writeStory, writeStoryState } from "./backlog.ts";
import { firstAdded, lastEdits, refineReport } from "./backlog-refine.ts";
import { AGENT_DECISIONS_FILE, EPICS_READY_DIR, EPICS_REFINING_DIR, IDEAS_DIR, REJECTED_DIR, STORIES_DIR } from "./plan-paths.ts";

let root = mainCheckout("");

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The part.\n" };
}

function write(rel: string, text: string): void {
  mkdirSync(join(root, rel, ".."), { recursive: true });
  writeFileSync(join(root, rel), text);
}

function git(...args: string[]): void {
  const run = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: root, encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
}

/** Commits everything at ISO date `date`. */
function commit(date: string): void {
  git("add", "-A");
  const run = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "commit", "-q", "-m", date], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, GIT_AUTHOR_DATE: `${date}T12:00:00Z`, GIT_COMMITTER_DATE: `${date}T12:00:00Z` },
  });
  assert.equal(run.status, 0, run.stderr);
}

/** An empty git repository. */
function repo(): void {
  root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-refine-")));
  git("init", "-q");
}

function load(): Backlog {
  const backlog = loadBacklog(root);
  backlog.today = "2026-12-05";
  return backlog;
}

/** The lines under the report heading that starts with `title`, without their indent. */
function sectionOf(lines: string[], title: string): string[] {
  const start = lines.findIndex((l) => l.startsWith(title));
  assert.ok(start >= 0, `no section ${title}`);
  const out: string[] = [];
  for (let i = start + 1; i < lines.length && lines[i]!.startsWith("  "); i++) out.push(lines[i]!.slice(2));
  return out;
}

const report = (): string[] => refineReport(load(), join(root, "no-ledger.md"));

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
  root = mainCheckout("");
}

describe("backlog-refine: git dates", () => {
  afterEach(cleanup);

  it("takes each file's last edit from one log, and an idea's first commit through its renames", () => {
    repo();
    write("old/i.md", "# i\n");
    write(`${STORIES_DIR}/a.md`, "one\n");
    commit("2026-09-01");
    mkdirSync(join(root, IDEAS_DIR), { recursive: true });
    git("mv", "old/i.md", `${IDEAS_DIR}/i.md`);
    write(`${STORIES_DIR}/a.md`, "two\n");
    commit("2026-11-01");
    const edits = lastEdits(root, [STORIES_DIR]);
    assert.equal(edits.get(`${STORIES_DIR}/a.md`), Date.parse("2026-11-01T12:00:00Z") / 1000);
    const added = firstAdded(root, [`${IDEAS_DIR}/i.md`, `${IDEAS_DIR}/none.md`]);
    assert.equal(added.get(`${IDEAS_DIR}/i.md`), Date.parse("2026-09-01T12:00:00Z") / 1000);
    assert.equal(added.get(`${IDEAS_DIR}/none.md`), null);
  });
});

describe("backlog-refine: the report", () => {
  afterEach(cleanup);

  it("lists stories to recheck: epic changed after the story, in refining/, or rejected", () => {
    repo();
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    write(`${EPICS_READY_DIR}/f.md`, "# f\n\n**Priority:** 2\n");
    write(`${EPICS_REFINING_DIR}/r.md`, "# r\n\n**Priority:** 3\n");
    write(`${REJECTED_DIR}/x.md`, "# x\n");
    commit("2026-11-01");
    for (const s of [story("a"), story("b", { epic: "f.md" }), story("c", { epic: "r.md" }), story("d", { epic: "x.md" })]) writeStory(root, s);
    commit("2026-11-10");
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n\nChanged.\n");
    commit("2026-11-20");
    const recheck = sectionOf(report(), "stories to recheck");
    assert.deepEqual(recheck, ["a: epic e.md changed 2026-11-20, after the story (2026-11-10)", "c: epic r.md in refining/", "d: epic x.md in rejected/"]);
  });

  it("lists each story not done that carries skipRetro, with its epic or lone", () => {
    repo();
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    const stories = [story("a", { skipRetro: true }), story("b", { epic: null, skipRetro: true }), story("c", { status: "done", skipRetro: true }), story("d")];
    for (const s of stories) writeStory(root, s);
    commit("2026-11-10");
    assert.deepEqual(sectionOf(report(), "no retro (skipRetro):"), ["a (e.md)", "b (lone)"]);
    writeStory(root, story("a"));
    writeStory(root, story("b", { epic: null }));
    commit("2026-11-11");
    assert.deepEqual(sectionOf(report(), "no retro (skipRetro):"), ["none"]);
  });

  it("lists items with no priority, ready epics with no story, and old ideas with no epic", () => {
    repo();
    write(`${EPICS_READY_DIR}/n.md`, "# n\n");
    write(`${EPICS_READY_DIR}/empty.md`, "# empty\n\n**Priority:** 1\n");
    write(`${IDEAS_DIR}/old.md`, "# old\n");
    commit("2026-10-01");
    write(`${IDEAS_DIR}/new.md`, "# new\n");
    commit("2026-11-30");
    writeStory(root, story("s", { epic: "n.md" }));
    writeStory(root, story("t", { epic: null, priority: null }));
    const lines = report();
    assert.deepEqual(sectionOf(lines, "no priority"), ["epic n.md (ready/)", "story t"]);
    assert.deepEqual(sectionOf(lines, "ready epics with no story"), ["empty.md"]);
    assert.deepEqual(sectionOf(lines, "ideas older than 30 days"), ["old.md (64 days, since 2026-10-01)"]);
  });

  it("bug Q: lists finished epics, with Decided by agent entries or not, and the audit log's sections", () => {
    repo();
    write(`${EPICS_READY_DIR}/fin.md`, "# fin\n\n**Status:** READY, 2026-12-01. Plan `fin.md` landed 2026-12-02.\n\n**Priority:** 1\n");
    write(`${EPICS_READY_DIR}/kept.md`, "# kept\n\n**Status:** READY, 2026-12-01. *Decided by agent* (`kept.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n**Priority:** 2\n");
    write(`${EPICS_READY_DIR}/open.md`, "# open\n\n**Status:** READY\n\n**Priority:** 3\n");
    write(`${EPICS_READY_DIR}/empty.md`, "# empty\n\n**Status:** READY\n\n**Priority:** 4\n");
    for (const s of [story("a", { epic: "fin.md", status: "done" }), story("b", { epic: "kept.md", status: "done" }), story("c", { epic: "open.md", status: "done" }), story("d", { epic: "open.md" })]) writeStory(root, s);
    assert.deepEqual(sectionOf(report(), "finished epics"), ["fin.md", "kept.md"]);
    assert.deepEqual(sectionOf(report(), "agent decisions to review"), ["none"]);
    write(AGENT_DECISIONS_FILE, "# Agent decisions to review\n\nIntro.\n\n## epic `old.md`, 2026-12-01\n\n*Decided by agent* (`old.md`): a choice.\n");
    assert.deepEqual(sectionOf(report(), "agent decisions to review"), ["epic `old.md`, 2026-12-01"]);
  });

  it("lists stories blocked for good and epics with every open story blocked", () => {
    repo();
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    write(`${EPICS_READY_DIR}/f.md`, "# f\n\n**Priority:** 2\n**Depends on:** `x.md`\n");
    write(`${REJECTED_DIR}/x.md`, "# x\n");
    for (const s of [story("a", { after: ["b"] }), story("b", { after: ["a"] }), story("c", { after: ["a"] }), story("d"), story("g", { epic: "f.md", after: ["d"] })]) writeStory(root, s);
    const lines = report();
    assert.deepEqual(sectionOf(lines, "stories blocked on what will never land"), [
      "a: an `after` cycle",
      "b: an `after` cycle",
      "c: an `after` cycle",
      "g: epic depends on x.md, rejected",
    ]);
    assert.deepEqual(sectionOf(lines, "epics whose open stories are all blocked"), ["f.md: 1 open, none ready"]);
  });

  it("sets each story's size beside what the done ones spent, and ends with the ledger's opportunities", () => {
    repo();
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    writeStory(root, story("a", { status: "done", size: 2 }));
    writeStory(root, story("b", { size: 3, priority: 2 }));
    writeStory(root, story("c", { status: "done", epic: null, size: null }));
    writeStoryState(root, "a", {
      costs: [
        { phase: "P1", units: 1, delta: 2 },
        { phase: "P2", units: 1, delta: 2 },
        { phase: "P2", units: 1, delta: 1 },
      ],
      spent: [
        { step: "plan", points: 1.5 },
        { step: "P1", points: 2 },
        { step: "P2", points: null },
      ],
    });
    const lines = report();
    const sizes = sectionOf(lines, "size against spent").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(sizes, ["epic e.md (p1)", " a done size 2 spent 2 phases, 3.5 points", " b todo size 3", "lone stories", " c done size none spent unknown"]);
    assert.equal(lines.at(-1), "opportunities: none");
  });
});

const STANDING = (priority: string) => `# s\n\n${priority}**Standing:** stories 5\n\n## Kinds\n\n| Kind | Tier | Rules |\n|---|---|---|\n| \`move\` | auto | x |\n`;

/** Commits everything with message `subject`. */
function commitAs(subject: string, trailer?: string): void {
  git("add", "-A");
  git("commit", "-q", "-m", trailer ? `${subject}\n\n${trailer}` : subject);
}

const CLAUDE = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

describe("backlog-refine: standing epics and priorities", () => {
  afterEach(cleanup);

  it("gives each standing epic's ready and awaiting counts, its open refill and its last refill's outcome", () => {
    repo();
    write(`${EPICS_READY_DIR}/s.md`, STANDING("**Priority:** 9\n"));
    write(`${EPICS_READY_DIR}/t.md`, STANDING("**Priority:** 8\n"));
    write(`${EPICS_READY_DIR}/u.md`, STANDING(""));
    write(`${EPICS_READY_DIR}/v.md`, STANDING("**Priority:** 7\n"));
    writeStory(root, story("r", { epic: "t.md", kind: "refill", priority: 0, status: "done" }));
    writeStoryState(root, "r", { refill: { at: "2026-12-01", written: 0, auto: 0 } });
    writeStory(root, story("r2", { epic: null, standing: "t.md", kind: "refill", priority: null, status: "done" }));
    writeStoryState(root, "r2", { refill: { at: "2026-12-03T10:00:00Z", written: 4, auto: 1 } });
    writeStory(root, story("r3", { epic: null, standing: "t.md", kind: "refill", priority: null }));
    writeStory(root, story("q", { epic: null, standing: "u.md", kind: "refill", priority: null }));
    writeStory(root, story("w", { epic: "v.md" }));
    for (const id of ["x", "y"]) writeStory(root, story(id, { epic: "u.md", priority: null }));
    assert.deepEqual(sectionOf(report(), "standing epics"), [
      "s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet",
      "t.md (p8): 0 ready, 0 awaiting review; open refill r3; last refill 2026-12-03: 4 written, 1 auto",
      "u.md (no priority, never next until it has one): 0 ready, 2 awaiting review; open refill q; no refill yet",
      "v.md (p7): 1 ready, 0 awaiting review; no open refill; no refill yet",
    ]);
  });

  it("lists a standing epic's stories with no priority, with kind and audit label", () => {
    repo();
    write(`${EPICS_READY_DIR}/s.md`, STANDING("**Priority:** 9\n"));
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    writeStory(root, story("b", { epic: "s.md", priority: null, kind: "move", audit: "auto" }));
    writeStory(root, story("a", { epic: "s.md", priority: null }));
    writeStory(root, story("c", { epic: "s.md", priority: null, status: "done" }));
    writeStory(root, story("d", { epic: "s.md", priority: 2 }));
    writeStory(root, story("n", { priority: null }));
    const lines = sectionOf(report(), "awaiting review").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(lines, ["a s.md, kind none, no audit label", "b s.md, kind move, auto"]);
  });

  it("lists each open story whose priority an AI commit set last, other than the runner's carryover and the auditor's", () => {
    repo();
    write(`${EPICS_READY_DIR}/e.md`, "# e\n\n**Priority:** 1\n");
    const ids = ["user", "agent", "legacy", "runner", "refill", "audit", "carry", "body", "done", "none"];
    for (const id of ids) writeStory(root, story(id, { priority: null, status: id === "done" ? "done" : "todo" }));
    commitAs("add stories");
    const set = (id: string, subject: string, trailer?: string, priority = 2) => {
      writeStory(root, story(id, { priority, status: id === "done" ? "done" : "todo" }));
      commitAs(subject, trailer);
    };
    set("user", "the user's priorities");
    set("agent", "refine: a suggestion", CLAUDE);
    set("legacy", "an older AI commit [skip-cd]");
    set("runner", "runner: running");
    set("refill", "refill refill: written for e.md", CLAUDE, 0);
    set("audit", "audit audit: passes", CLAUDE);
    set("carry", "parent: planned: P1, carryover story written as carry");
    set("body", "planner: priorities", CLAUDE);
    writeStory(root, story("body", { priority: 2, body: "A new part.\n" }));
    commitAs("the user edits a part");
    set("done", "a slip on a done story", CLAUDE);
    const lines = sectionOf(report(), "agent-set priorities");
    assert.equal(lines.length, 4, lines.join("\n"));
    assert.match(lines[0]!, /^agent \(p2\): [0-9a-f]+ refine: a suggestion$/);
    assert.match(lines[1]!, /^body \(p2\): [0-9a-f]+ planner: priorities$/);
    assert.match(lines[2]!, /^legacy \(p2\): [0-9a-f]+ an older AI commit \[skip-cd\]$/);
    assert.match(lines[3]!, /^refill \(p0\): [0-9a-f]+ refill refill: written for e\.md$/, "a refill commit no longer sets a priority by rule");
  });
});
