import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { type Backlog, loadBacklog, type Story, type StoryState } from "./backlog.ts";
import { EPIC_MOVE_SUBJECT, MIGRATION_SUBJECT, type StoryFile, storyFileText, writeStoryFile } from "./backlog-files.ts";
import { firstAdded, lastEdits, refineReport } from "./backlog-refine.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedPriority, seedRoot } from "./backlog-store-seed.ts";
import { AGENT_DECISIONS_FILE, DONE_STORIES_DIR, EPICS_DIR, IDEAS_DIR, REJECTED_DIR, STORIES_DIR, phaseName, storyId } from "./plan-paths.ts";
import { git, gitWithEnv } from "./git-run.ts";
import { gitCalls, type GitMock, mockGit } from "./git-mock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { phaseStep } from "./backlog-schemas.ts";

let root: MainCheckout;

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

function write(rel: string, text: string): void {
  mkdirSync(join(root, rel, ".."), { recursive: true });
  writeFileSync(join(root, rel), text);
}

/** Runs git in `root`, at ISO date `date` when given, and asserts it succeeds. */
function must(date: string | null, ...args: string[]): void {
  const run = date ? gitWithEnv({ GIT_AUTHOR_DATE: `${date}T12:00:00Z`, GIT_COMMITTER_DATE: `${date}T12:00:00Z` }).git : git;
  const r = run(root, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args);
  assert.equal(r.ok, true, r.out);
}

/** Commits everything at ISO date `date`. */
function commit(date: string): void {
  must(null, "add", "-A");
  must(date, "commit", "-q", "-m", date);
}

/** A commit's time in `git log --format=%x00%ct` output: noon of ISO date `date`, in seconds. */
const at = (date: string): number => Date.parse(`${date}T12:00:00Z`) / 1000;

/** One commit of a `git log --format=%x00%ct --name-only` (or `--name-status`) answer, at ISO date `date`. */
const logged = (date: string, ...lines: string[]): string => `\0${at(date)}\n\n${lines.join("\n")}\n`;

/** Epic `name`'s file, relative to the root. */
const inEpics = (name: string): string => `${EPICS_DIR}/${name}`;

/** The `git log` the report's last edits run, before its `--` and paths. */
const LAST_EDITS = `log --relative --format=%x00%ct --name-only --fixed-strings --invert-grep --grep=${MIGRATION_SUBJECT} --grep=${EPIC_MOVE_SUBJECT} --`;

/** The `git log` the report's ideas' first commits run. */
const FIRST_ADDED = "log --relative -M --diff-filter=AR --name-status --format=%x00%ct";

/** What the store of `root` is seeded from: the stories put so far, their states, and the epics' priorities. */
let stories = new Map<string, Story>();
let states: Record<string, StoryState> = {};
let epics: Record<string, number | null> = {};

const seed = (): void => void seedRoot(root, [...stories.values()], states, epics);

/** A checkout with an empty store; the report's git is mocked, and only the dates test inits a repository. */
function repo(): void {
  root = tempCheckout("backlog-refine-");
  stories = new Map();
  states = {};
  epics = {};
  seed();
}

/** Writes story `s`'s file in the folder its status belongs in, and seeds its record, with `state` as its lifecycle. */
function put(s: Story, state?: StoryState): void {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = s;
  // A story's optional keys may be undefined, which a file's may not; the writer leaves those out.
  const file = { ...front, done: status === "done" } as StoryFile;
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${s.id}.md`), { force: true });
  if (file.done) write(`${DONE_STORIES_DIR}/${s.id}.md`, storyFileText(file));
  else writeStoryFile(root, file);
  stories.set(s.id, s);
  if (state) states[s.id] = state;
  seed();
}

/** Seeds each epic's priority in the store. */
function priorities(of: Record<string, number | null>): void {
  Object.assign(epics, of);
  seed();
}

function load(): Backlog {
  const backlog = loadBacklog(root, new Date());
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

/** The report, its git answered by `run`: by default every `git log` is empty, as in a repository with no commit. */
const report = (run: GitMock = mockGit({}, "")): string[] => refineReport(load(), join(root, "no-ledger.md"), run);

function cleanup(): void {
  if (root) forgetStore(root);
  if (root) rmSync(root, { recursive: true, force: true });
}

describe("backlog-refine: git dates", () => {
  afterEach(cleanup);

  it("takes each file's last edit from one log, and an idea's first commit through its renames", () => {
    repo();
    must(null, "init", "-q");
    write("old/i.md", "# i\n");
    write(`${STORIES_DIR}/a.md`, "one\n");
    commit("2026-09-01");
    mkdirSync(join(root, IDEAS_DIR), { recursive: true });
    must(null, "mv", "old/i.md", `${IDEAS_DIR}/i.md`);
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

  it("lists stories to recheck: epic changed after the story, refining, or rejected", () => {
    repo();
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    write(`${EPICS_DIR}/f.md`, "# f\n\n**Status:** READY\n");
    write(`${EPICS_DIR}/r.md`, "# r\n\n**Status:** REFINING\n");
    write(`${REJECTED_DIR}/x.md`, "# x\n");
    priorities({ "e.md": 1, "f.md": 2, "r.md": 3 });
    for (const s of [story("a"), story("b", { epic: "f.md" }), story("c", { epic: "r.md" }), story("d", { epic: "x.md" })]) put(s);
    // The stories were last edited on 2026-11-10; epic e.md on 2026-11-20, after them, and f.md before them.
    const epicsLog = logged("2026-11-20", inEpics("e.md")) + logged("2026-11-01", ...["e.md", "f.md", "r.md"].map(inEpics));
    const run = mockGit({ log: (args) => (args.at(-1) === STORIES_DIR ? logged("2026-11-10", ...["a", "b", "c", "d"].map((id) => `${STORIES_DIR}/${id}.md`)) : epicsLog) });
    const recheck = sectionOf(report(run), "stories to recheck");
    assert.deepEqual(recheck, ["a: epic e.md changed 2026-11-20, after the story (2026-11-10)", "c: epic r.md refining", "d: epic x.md in rejected/"]);
    // Two logs, each passing over the migration's and the epic move's commits, which touched every file at once.
    assert.deepEqual(gitCalls(run), [`${LAST_EDITS} ${STORIES_DIR}`, `${LAST_EDITS} ${["e.md", "f.md", "r.md"].map(inEpics).join(" ")}`]);
  });

  it("lists each story not done that carries skipRetro, with its epic or lone", () => {
    repo();
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    priorities({ "e.md": 1 });
    for (const s of [story("a", { skipRetro: true }), story("b", { epic: null, skipRetro: true }), story("c", { status: "done", skipRetro: true }), story("d")]) put(s);
    assert.deepEqual(sectionOf(report(), "no retro (skipRetro):"), ["a (e.md)", "b (lone)"]);
    put(story("a"));
    put(story("b", { epic: null }));
    assert.deepEqual(sectionOf(report(), "no retro (skipRetro):"), ["none"]);
  });

  it("lists each todo story with no Definition of Done, with its epic or lone", () => {
    repo();
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    priorities({ "e.md": 1 });
    for (const s of [story("a", { body: "The part.\n\n**Definition of Done:** it holds.\n" }), story("b", { epic: null, body: "The spec.\n" }), story("c"), story("d", { status: "done", body: "The part.\n" })]) put(s);
    assert.deepEqual(sectionOf(report(), "no Definition of Done, not ready until they get one:"), ["a (e.md)", "b (lone)"]);
  });

  it("lists items with no priority, ready epics with no story, and old ideas with no epic", () => {
    repo();
    write(`${EPICS_DIR}/n.md`, "# n\n\n**Status:** READY\n");
    write(`${EPICS_DIR}/empty.md`, "# empty\n\n**Status:** READY\n");
    priorities({ "empty.md": 1 });
    write(`${IDEAS_DIR}/old.md`, "# old\n");
    write(`${IDEAS_DIR}/new.md`, "# new\n");
    put(story("s", { epic: "n.md" }));
    put(story("t", { epic: null, priority: null }));
    const run = mockGit({ [FIRST_ADDED]: logged("2026-11-30", `A\t${IDEAS_DIR}/new.md`) + logged("2026-10-01", `A\t${IDEAS_DIR}/old.md`) }, "");
    const lines = report(run);
    assert.deepEqual(sectionOf(lines, "no priority"), ["epic n.md (READY)", "story t"]);
    assert.deepEqual(sectionOf(lines, "ready epics with no story"), ["empty.md"]);
    assert.deepEqual(sectionOf(lines, "ideas older than 30 days"), ["old.md (64 days, since 2026-10-01)"]);
  });

  it("bug Q: lists finished epics, with Decided by agent entries or not, and the audit log's sections", () => {
    repo();
    write(`${EPICS_DIR}/fin.md`, "# fin\n\n**Status:** READY, 2026-12-01. Plan `fin.md` landed 2026-12-02.\n");
    write(`${EPICS_DIR}/kept.md`, "# kept\n\n**Status:** READY, 2026-12-01. *Decided by agent* (`kept.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n");
    write(`${EPICS_DIR}/open.md`, "# open\n\n**Status:** READY\n");
    write(`${EPICS_DIR}/empty.md`, "# empty\n\n**Status:** READY\n");
    priorities({ "fin.md": 1, "kept.md": 2, "open.md": 3, "empty.md": 4 });
    for (const s of [story("a", { epic: "fin.md", status: "done" }), story("b", { epic: "kept.md", status: "done" }), story("c", { epic: "open.md", status: "done" }), story("d", { epic: "open.md" })]) put(s);
    assert.deepEqual(sectionOf(report(), "finished epics"), ["fin.md", "kept.md"]);
    assert.deepEqual(sectionOf(report(), "agent decisions to review"), ["none"]);
    write(AGENT_DECISIONS_FILE, "# Agent decisions to review\n\nIntro.\n\n## epic `old.md`, 2026-12-01\n\n*Decided by agent* (`old.md`): a choice.\n");
    assert.deepEqual(sectionOf(report(), "agent decisions to review"), ["epic `old.md`, 2026-12-01"]);
  });

  it("lists stories blocked for good and epics with every open story blocked", () => {
    repo();
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    write(`${EPICS_DIR}/f.md`, "# f\n\n**Status:** READY\n\n**Depends on:** `x.md`\n");
    priorities({ "e.md": 1, "f.md": 2 });
    write(`${REJECTED_DIR}/x.md`, "# x\n");
    for (const s of [story("a", { after: ["b"] }), story("b", { after: ["a"] }), story("c", { after: ["a"] }), story("d"), story("g", { epic: "f.md", after: ["d"] })]) put(s);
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
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    priorities({ "e.md": 1 });
    put(story("b", { size: 3, priority: 2 }));
    put(story("c", { status: "done", epic: null, size: null }));
    put(story("a", { status: "done", size: 2 }), {
      costs: [
        { phase: phaseName("1"), units: 1, delta: 2 },
        { phase: phaseName("2"), units: 1, delta: 2 },
        { phase: phaseName("2"), units: 1, delta: 1 },
      ],
      spent: [
        { step: "planning", points: 1.5 },
        { step: phaseStep(phaseName("1")), points: 2 },
        { step: phaseStep(phaseName("2")), points: null },
        { step: "retro", before: { used: 20, resets_at: "2026-12-14T00:00:00.000Z" }, after: { used: 21.2, resets_at: "2026-12-14T00:00:00.000Z" } },
        { step: "optimize", before: { used: 90, resets_at: "2026-12-14T00:00:00.000Z" }, after: { used: 1, resets_at: "2026-12-21T00:00:00.000Z" } },
      ],
    });
    const lines = report();
    const sizes = sectionOf(lines, "size against spent").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(sizes, ["epic e.md (p1)", " a done size 2 spent 3 units in 2 phases, 4.7 points", " b todo size 3", "lone stories", " c done size none spent unknown"]);
    assert.equal(lines.at(-1), "opportunities: none");
  });
});

const STANDING = `# s\n\n**Status:** READY\n**Standing:** stories 5\n\n## Kinds\n\n| Kind | Tier | Rules |\n|---|---|---|\n| \`move\` | auto | x |\n`;

describe("backlog-refine: standing epics and priorities", () => {
  afterEach(cleanup);

  it("gives each standing epic's ready and awaiting counts, its open refill and its last refill's outcome", () => {
    repo();
    for (const name of ["s", "t", "u", "v"]) write(`${EPICS_DIR}/${name}.md`, STANDING);
    priorities({ "s.md": 9, "t.md": 8, "v.md": 7 });
    put(story("r", { epic: "t.md", kind: "refill", priority: 0, status: "done" }), { refill: { at: "2026-12-01", written: 0, auto: 0 } });
    put(story("r2", { epic: null, standing: "t.md", kind: "refill", priority: null, status: "done" }), { refill: { at: "2026-12-03T10:00:00Z", written: 4, auto: 1 } });
    put(story("r3", { epic: null, standing: "t.md", kind: "refill", priority: null }));
    put(story("q", { epic: null, standing: "u.md", kind: "refill", priority: null }));
    put(story("w", { epic: "v.md" }));
    for (const id of ["x", "y"]) put(story(id, { epic: "u.md", priority: null }));
    assert.deepEqual(sectionOf(report(), "standing epics"), [
      "s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet",
      "t.md (p8): 0 ready, 0 awaiting review; open refill r3; last refill 2026-12-03: 4 written, 1 auto",
      "u.md (no priority, never next until it has one): 0 ready, 2 awaiting review; open refill q; no refill yet",
      "v.md (p7): 1 ready, 0 awaiting review; no open refill; no refill yet",
    ]);
  });

  it("lists a standing epic's stories with no priority, with kind and audit label", () => {
    repo();
    write(`${EPICS_DIR}/s.md`, STANDING);
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    priorities({ "s.md": 9, "e.md": 1 });
    put(story("b", { epic: "s.md", priority: null, kind: "move", audit: "auto" }));
    put(story("a", { epic: "s.md", priority: null }));
    put(story("c", { epic: "s.md", priority: null, status: "done" }));
    put(story("d", { epic: "s.md", priority: 2 }));
    put(story("n", { priority: null }));
    const lines = sectionOf(report(), "awaiting review").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(lines, ["a s.md, kind none, no audit label", "b s.md, kind move, auto"]);
  });

  it("lists each open story whose priority an agent set last, with the day, and no other writer's", () => {
    repo();
    write(`${EPICS_DIR}/e.md`, "# e\n\n**Status:** READY\n");
    priorities({ "e.md": 1 });
    const writers = { user: "user", ui: "ui", agent: "agent", planner: "agent", runner: "runner", carry: "runner-carryover", audit: "auditor", watch: "watcher", done: "agent" } as const;
    for (const id of [...Object.keys(writers), "none"]) put(story(id, { priority: null, status: id === "done" ? "done" : "todo" }));
    for (const [id, by] of Object.entries(writers)) seedPriority(root, { kind: "story", id: storyId(id) }, id === "planner" ? 0.5 : 2, by, id === "planner" ? "2026-11-20T08:00:00.000Z" : undefined);
    assert.deepEqual(sectionOf(report(), "agent-set priorities"), ["agent (p2): set 2026-01-02", "planner (p0.5): set 2026-11-20"]);
    seedPriority(root, { kind: "story", id: storyId("agent") }, 3, "user");
    seedPriority(root, { kind: "story", id: storyId("planner") }, null, "agent");
    assert.deepEqual(sectionOf(report(), "agent-set priorities"), ["none"]);
  });
});
