import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import {
  type Backlog,
  agentDecisionSections,
  closeFinishedEpic,
  epicDependencies,
  epicPriority,
  explainNext,
  finishedEpic,
  landed,
  loadBacklog,
  next,
  readiness,
  readStory,
  readStoryState,
  setStorySkipRetro,
  setStoryStatus,
  type Story,
  PARKED_BLOCK,
  storyFront,
  storyParked,
  storyText,
  unblocks,
  validate,
  writeStory,
  writeStoryState,
} from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { SEED_AT, seedDump, seedRoot } from "./backlog-store-seed.ts";
import { AGENT_DECISIONS_FILE, DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyFile } from "./plan-paths.ts";
import { inCloud, writeCloudRecord } from "./run-story-record.ts";

let root = mainCheckout("");

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in an epic unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The part.\n" };
}

const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n", ...spec });

function epic(name: string, header: string): [string, string] {
  return [`${EPICS_READY_DIR}/${name}`, `# ${name}\n\n**Status:** READY\n${header}\n## Problem\n`];
}

/** A checkout with `files` and `stories`. */
function checkout(stories: Story[], files: [string, string][] = [epic("e.md", "**Priority:** 1\n")]): Backlog {
  root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-")));
  for (const [rel, text] of files) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  for (const s of stories) writeStory(root, s);
  const backlog = loadBacklog(root);
  backlog.today = "2026-12-05";
  return backlog;
}

const blocksOf = (b: Backlog, id: string): string[] => {
  const r = readiness(b, b.stories.find((s) => s.id === id)!);
  return r.ready ? [] : r.blocks;
};

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
  root = mainCheckout("");
}

describe("backlog: story files", () => {
  afterEach(cleanup);

  it("round-trips the canonical shape and keeps unknown keys", () => {
    const s = story("a", { after: ["b"], from: "b", note: "kept" });
    const b = checkout([s, story("b", { status: "done" })]);
    const text = readFileSync(storyFile(b.root, "a"), "utf8");
    assert.ok(text.startsWith('---\n{\n  "status": "todo",\n  "epic": "e.md",\n  "priority": 1,\n  "after": [\n    "b"\n  ],'));
    assert.equal(storyText(readStory(b.root, "a")), text);
    assert.equal(readStory(b.root, "a").note, "kept");
    assert.ok(!storyText(story("c")).includes("supersedes"));
  });

  it("writes no `created` into a story file", () => {
    assert.equal(storyText(story("c", { created: "2026-01-01T00:00:00.000Z" })), storyText(story("c")));
    assert.equal(storyText(story("c", { created: null })), storyText(story("c")));
  });

  it("reads a compact frontmatter and writes it canonically", () => {
    const b = checkout([]);
    mkdirSync(join(b.root, STORIES_DIR), { recursive: true });
    const compact = '---\n{ "status": "todo", "epic": "e.md", "priority": 2,\n  "after": [], "related": [], "size": 4, "defer_until": null }\n---\nThe body.\n';
    writeFileSync(storyFile(b.root, "c"), compact);
    const s = readStory(b.root, "c");
    assert.equal(s.priority, 2);
    assert.equal(s.body, "The body.\n");
    writeStory(b.root, s);
    const text = readFileSync(storyFile(b.root, "c"), "utf8");
    assert.equal(storyText(readStory(b.root, "c")), text);
    assert.notEqual(text, compact);
  });

  it("setStoryStatus rewrites only the status", () => {
    const b = checkout([]);
    mkdirSync(join(b.root, STORIES_DIR), { recursive: true });
    const compact = '---\n{ "status": "todo", "epic": null, "priority": 2, "after": [] }\n---\nBody "status": "todo".\n';
    writeFileSync(storyFile(b.root, "c"), compact);
    setStoryStatus(root, "c", "running");
    assert.equal(readFileSync(storyFile(b.root, "c"), "utf8"), compact.replace('"status": "todo", "epic"', '"status": "running", "epic"'));
    assert.throws(() => setStoryStatus(root, "c", "bogus" as never), /bogus/);
  });

  it("setStoryStatus moves a story and its state file to done/ and back, naming the paths they left", () => {
    const b = checkout([story("a")]);
    writeStoryState(root, "a", { phases: ["P1"] });
    assert.deepEqual(setStoryStatus(root, "a", "finishing"), []);
    const open = [join(b.root, STORIES_DIR, "a.md"), join(b.root, STORIES_DIR, "a.state.json")];
    assert.deepEqual(setStoryStatus(root, "a", "done"), open);
    assert.ok(open.every((f) => !existsSync(f)));
    assert.equal(storyFile(b.root, "a"), join(b.root, DONE_STORIES_DIR, "a.md"));
    assert.deepEqual(readStoryState(b.root, "a"), { phases: ["P1"] });
    assert.equal(readStory(b.root, "a").status, "done");
    assert.deepEqual(setStoryStatus(root, "a", "todo"), [join(b.root, DONE_STORIES_DIR, "a.md"), join(b.root, DONE_STORIES_DIR, "a.state.json")]);
    assert.ok(open.every((f) => existsSync(f)));
  });

  it("writeStory writes a done story in done/", () => {
    const b = checkout([story("a", { status: "done" }), story("b")]);
    assert.equal(storyFile(b.root, "a"), join(b.root, DONE_STORIES_DIR, "a.md"));
    assert.equal(storyFile(b.root, "b"), join(b.root, STORIES_DIR, "b.md"));
    assert.deepEqual(b.stories.map((s) => s.id), ["a", "b"]);
    assert.deepEqual(validate(b), []);
  });

  it("reads and writes a state file, empty when missing", () => {
    const b = checkout([story("a")]);
    assert.deepEqual(readStoryState(b.root, "a"), {});
    const state = { phases: ["P1", "P2"], phase: "P2", rest: true, spent: [{ step: "plan", points: 1.5 }], stop: { reason: "window", at: "x" } };
    writeStoryState(root, "a", state);
    assert.deepEqual(readStoryState(b.root, "a"), state);
  });

  it("reads a state file with a stop count, a carryover and a skipped retro, and one written before them", () => {
    const b = checkout([story("a")]);
    const file = join(b.root, STORIES_DIR, "a.state.json");
    const spent = [{ step: "planning", points: 1, usd: 1.2 }, { step: "retro", points: 0, usd: 0, skipped: "small: $1.20, no incident" }];
    const state = { spent, stops: 2, carryover: "a-rest" };
    writeFileSync(file, JSON.stringify(state));
    assert.deepEqual(readStoryState(b.root, "a"), state);
    const before = { spent: [{ step: "planning", points: 1 }], stop: { reason: "window", at: "x" } };
    writeFileSync(file, JSON.stringify(before));
    assert.deepEqual(readStoryState(b.root, "a"), before);
  });

  it("refuses a state file the schema does not take, naming the file and the issue paths", () => {
    const b = checkout([story("a")]);
    const file = join(STORIES_DIR, "a.state.json");
    writeFileSync(join(b.root, file), JSON.stringify({ phase: 3, stop: { reason: "x" }, extra: true }));
    assert.throws(() => readStoryState(b.root, "a"), (e: Error) => {
      assert.ok(e.message.startsWith(`${file}: `), e.message);
      for (const path of ["phase:", "stop.at:", "(root):"]) assert.ok(e.message.includes(path), `${path} in ${e.message}`);
      return true;
    });
    writeFileSync(join(b.root, file), "{ not json");
    assert.throws(() => readStoryState(b.root, "a"), new RegExp(`${file.replace(/\./g, "\\.")}: not JSON`));
    assert.throws(() => writeStoryState(root, "a", { held: { by: "b", paths: [], why: "later", at: "2026-12-05" } } as never), new RegExp(`${file.replace(/\./g, "\\.")}: held\\.why: `));
    assert.equal(readFileSync(join(b.root, file), "utf8"), "{ not json", "a refused write leaves the file alone");
  });

  it("writes kind, audit and opportunity after the model's other keys, only when set", () => {
    const b = checkout([story("a", { kind: "dead-code", audit: "auto", opportunity: "tests-run-twice-at-phase-end", note: "kept" }), story("b")]);
    const text = readFileSync(storyFile(b.root, "a"), "utf8");
    assert.match(text, /"defer_until": null,\n {2}"kind": "dead-code",\n {2}"audit": "auto",\n {2}"opportunity": "tests-run-twice-at-phase-end",\n {2}"note": "kept"\n/);
    const a = readStory(b.root, "a");
    assert.deepEqual([a.kind, a.audit, a.opportunity], ["dead-code", "auto", "tests-run-twice-at-phase-end"]);
    assert.equal(storyText(a), text);
    assert.doesNotMatch(readFileSync(storyFile(b.root, "b"), "utf8"), /kind|audit|opportunity/);
  });

  it("writes a reload flag back in place, after defer_until", () => {
    const b = checkout([story("a", { reload: true, kind: "move" })]);
    const text = readFileSync(storyFile(b.root, "a"), "utf8");
    assert.match(text, /"defer_until": null,\n {2}"reload": true,\n {2}"kind": "move"\n/);
    const a = readStory(b.root, "a");
    assert.equal(a.reload, true);
    assert.equal(storyText(a), text);
  });

  it("writes a skipRetro flag back in place, after global", () => {
    const b = checkout([story("a", { global: true, skipRetro: true, kind: "move" })]);
    const text = readFileSync(storyFile(b.root, "a"), "utf8");
    assert.match(text, /"global": true,\n {2}"skipRetro": true,\n {2}"kind": "move"\n/);
    const a = readStory(b.root, "a");
    assert.equal(a.skipRetro, true);
    assert.equal(storyText(a), text);
  });

  it("sets and clears skipRetro, returning the old value", () => {
    const b = checkout([story("a", { kind: "move" })]);
    const before = readFileSync(storyFile(b.root, "a"), "utf8");
    assert.equal(setStorySkipRetro(b.root, "a", true), false);
    assert.match(readFileSync(storyFile(b.root, "a"), "utf8"), /"defer_until": null,\n {2}"skipRetro": true,\n {2}"kind": "move"\n/);
    assert.equal(readStory(b.root, "a").skipRetro, true);
    assert.equal(setStorySkipRetro(b.root, "a", true), true);
    assert.equal(setStorySkipRetro(b.root, "a", false), true);
    assert.equal(readFileSync(storyFile(b.root, "a"), "utf8"), before);
    assert.equal(setStorySkipRetro(b.root, "a", false), false);
    assert.equal(readFileSync(storyFile(b.root, "a"), "utf8"), before);
  });

  it("rejects a bad kind, audit or opportunity", () => {
    const b = checkout([]);
    mkdirSync(join(b.root, STORIES_DIR), { recursive: true });
    const bad: [string, RegExp][] = [
      ['"kind": ""', /`kind` must be a kind's name/],
      ['"kind": 3', /`kind` must be a kind's name/],
      ['"audit": "later"', /`audit` must be one of auto, review/],
      ['"opportunity": "Not A Key"', /`opportunity` must be a ledger cause key/],
      ['"reload": "yes"', /`reload` must be true or false/],
      ['"skipRetro": "yes"', /`skipRetro` must be true or false, or left out/],
    ];
    for (const [field, re] of bad) {
      writeFileSync(storyFile(b.root, "x"), `---\n{ "status": "todo", "epic": null, "priority": 1, ${field} }\n---\n`);
      assert.throws(() => readStory(b.root, "x"), re);
    }
  });

  it("keeps a refill story's standing epic, written after kind, and rejects one that is not an epic file name", () => {
    const front = { status: "todo", epic: null, priority: null, kind: "refill", standing: "opt.md" };
    assert.equal(storyFront(front).standing, "opt.md");
    const b = checkout([story("a", { epic: null, kind: "refill", standing: "opt.md", audit: "auto" })]);
    assert.match(readFileSync(storyFile(b.root, "a"), "utf8"), /"kind": "refill",\n {2}"standing": "opt\.md",\n {2}"audit": "auto"\n/);
    for (const standing of ["opt", 3, ""]) assert.throws(() => storyFront({ ...front, standing }), /standing must be an epic file name/);
  });

  it("reads and writes a refill's state", () => {
    const b = checkout([story("a")]);
    const state = { refill: { at: "2026-12-05", written: 3, auto: 1 } };
    writeStoryState(root, "a", state);
    assert.deepEqual(readStoryState(b.root, "a"), state);
  });

  it("reads an epic's header lines", () => {
    const b = checkout([], [epic("e.md", "**Priority:** 2.5\n**Depends on:** `d.md` and `f.md`; not `x`\n"), epic("g.md", "")]);
    assert.equal(epicPriority(b.root, "e"), 2.5);
    assert.deepEqual(epicDependencies(b.root, "e.md"), ["d.md", "f.md"]);
    assert.equal(epicPriority(b.root, "g.md"), null);
    assert.deepEqual(epicDependencies(b.root, "g.md"), []);
    assert.equal(landed(b.root, "e.md"), false);
    assert.equal(landed(b.root, "d.md"), true);
    const r = checkout([], [epic("e.md", ""), ["docs/backlog/rejected/d.md", "# D\n"]]);
    assert.equal(landed(r.root, "d.md"), false);
  });

  it("bug Q: tells a finished epic, Decided by agent entries or not, and not one that is open, empty, refining or standing", () => {
    const b = checkout(
      [
        story("a", { status: "done" }),
        story("b", { status: "planned" }),
        story("c", { epic: "d.md", status: "done" }),
        story("s1", { epic: "s.md", status: "done" }),
        story("r1", { epic: "r.md", status: "done" }),
        story("g1", { epic: "gone.md", status: "done" }),
      ],
      [
        epic("e.md", "**Priority:** 1\n"),
        [`${EPICS_READY_DIR}/d.md`, "# d.md\n\n**Status:** READY, 2026-12-01. Plan `d.md` landed 2026-12-02.\n*Decided by agent* (`d.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n## Problem\n"],
        epic("s.md", "**Standing:** stories 1\n"),
        [`${EPICS_REFINING_DIR}/r.md`, "# r.md\n\n**Status:** REFINING\n\n## Problem\n"],
        epic("n.md", "**Priority:** 1\n"),
      ],
    );
    assert.equal(finishedEpic(b, "e.md"), false);
    assert.equal(finishedEpic(b, "e", "b"), true);
    assert.equal(finishedEpic(b, "e.md", "a"), false);
    assert.equal(finishedEpic(b, "d.md"), true);
    assert.equal(finishedEpic(b, "s.md"), false);
    assert.equal(finishedEpic(b, "r.md"), false);
    assert.equal(finishedEpic(b, "n.md"), false);
    assert.equal(finishedEpic(b, "gone.md"), false);
  });

  it("closes a finished epic: its Decided by agent entries go to the audit log, its file is deleted, and it has landed", () => {
    const status = "**Status:** READY, 2026-12-01. Plan `d.md` landed 2026-12-02. *Decided by agent* (`d.md`): 2026-12-02, a choice (high, not flagged, `abc123`).";
    const b = checkout([], [[`${EPICS_READY_DIR}/d.md`, `# d.md\n\n${status}\n**Priority:** 1\n\n## Problem\n`], epic("e.md", "**Priority:** 1\n")]);
    assert.deepEqual(closeFinishedEpic(b.root, "d.md", "2026-12-03"), { files: [AGENT_DECISIONS_FILE, `${EPICS_READY_DIR}/d.md`], moved: true });
    assert.deepEqual(closeFinishedEpic(b.root, "e", "2026-12-04"), { files: [`${EPICS_READY_DIR}/e.md`], moved: false });
    assert.equal(landed(b.root, "d.md"), true);
    assert.equal(landed(b.root, "e.md"), true);
    const log = readFileSync(join(b.root, AGENT_DECISIONS_FILE), "utf8");
    assert.ok(log.startsWith("# Agent decisions to review\n"), log);
    assert.ok(log.endsWith("## epic `d.md`, 2026-12-03\n\n*Decided by agent* (`d.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n"), log);
    assert.deepEqual(agentDecisionSections(b.root), ["epic `d.md`, 2026-12-03"]);
    assert.deepEqual(closeFinishedEpic(b.root, "gone.md", "2026-12-03"), { files: [], moved: false });
  });

  it("reads a missing stories folder as an empty backlog", () => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-")));
    const b = loadBacklog(root);
    assert.deepEqual(b.stories, []);
    assert.deepEqual(validate(b), []);
    const n = next(b);
    assert.equal(n.story, null);
    assert.equal(explainNext(n), "no story is ready");
  });
});

describe("backlog: readiness", () => {
  afterEach(cleanup);

  it("finds a story with a priority ready, with no request", () => {
    const b = checkout([story("a"), lone("l")]);
    assert.equal(next(b).story?.id, "a");
    assert.deepEqual(blocksOf(b, "l"), []);
  });

  it("finds a story in a ready epic and a lone story ready", () => {
    const b = checkout([story("a"), lone("l")]);
    assert.deepEqual(readiness(b, b.stories[0]!), { ready: true });
    assert.deepEqual(blocksOf(b, "l"), []);
  });

  it("names each block of a story", () => {
    const b = checkout(
      [
        story("planned", { status: "planned" }),
        story("nop", { priority: null }),
        story("after", { after: ["planned", "gone", "done"] }),
        story("done", { status: "done" }),
        story("later", { defer_until: "2026-12-06" }),
        story("past", { defer_until: "2026-12-05" }),
        story("refining", { epic: "r.md" }),
        story("nopri", { epic: "n.md" }),
        story("waits", { epic: "w.md" }),
        story("lifted", { epic: "x.md" }),
        story("missing", { epic: "m.md" }),
        lone("noauth", { body: "The spec.\n" }),
        lone("decision", { body: "**Design authority:** *none*.\n\n## Open decisions\n\n1. Which one?\n" }),
        lone("settled", { body: "**Design authority:** *none*.\n\n## Open decisions\n\n*None.*\n" }),
      ],
      [
        epic("e.md", "**Priority:** 1\n"),
        [`${EPICS_REFINING_DIR}/r.md`, "# r\n\n**Priority:** 1\n"],
        epic("n.md", "**Depends on:** none\n"),
        epic("w.md", "**Priority:** 1\n**Depends on:** `e.md`\n"),
        epic("x.md", "**Priority:** 1\n**Depends on:** `landed-long-ago.md`\n"),
      ],
    );
    assert.deepEqual(blocksOf(b, "planned"), ["status planned"]);
    assert.deepEqual(blocksOf(b, "nop"), ["no priority"]);
    assert.deepEqual(blocksOf(b, "after"), ["after planned (planned)", "after gone (no such story)"]);
    assert.deepEqual(blocksOf(b, "later"), ["deferred until 2026-12-06"]);
    assert.deepEqual(blocksOf(b, "past"), []);
    assert.deepEqual(blocksOf(b, "refining"), ["epic in refining/"]);
    assert.deepEqual(blocksOf(b, "nopri"), ["epic has no priority"]);
    assert.deepEqual(blocksOf(b, "waits"), ["epic depends on e.md (not landed)"]);
    assert.deepEqual(blocksOf(b, "lifted"), []);
    assert.deepEqual(blocksOf(b, "missing"), ["epic m.md not found"]);
    assert.deepEqual(blocksOf(b, "noauth"), ["no **Design authority:** line"]);
    assert.deepEqual(blocksOf(b, "decision"), ["user decision open"]);
    assert.deepEqual(blocksOf(b, "settled"), []);
  });

  it("settles numbered decisions by an indented **User decision** line under each", () => {
    const decided = "**Design authority:** *none*.\n\n## Open decisions\n\n1. **First?** (part 1)\n   - **(a)** this.\n\n   **User decision (2026-12-06):** (a).\n\n   **Recommendation (medium):** (a).\n\n2. **Second?**\n   **User decision (2026-12-06):** (b).\n";
    const half = decided.replace("   **User decision (2026-12-06):** (b).\n", "   **Recommendation (high):** (b).\n");
    const b = checkout([lone("decided", { body: decided }), lone("half", { body: half })]);
    assert.deepEqual(blocksOf(b, "decided"), []);
    assert.deepEqual(blocksOf(b, "half"), ["user decision open"]);
  });

  it("reads a story's `parked` flag from its file on disk, whatever its body or its epic's folder", () => {
    const b = checkout([story("p", { parked: true }), story("q")]);
    const p = b.stories.find((s) => s.id === "p")!;
    assert.equal(storyParked(b.root, "p"), true);
    assert.equal(storyParked(b.root, "q"), false);
    assert.equal(storyParked(b.root, "gone"), false);
    assert.match(readFileSync(storyFile(b.root, "p"), "utf8"), /\n  "parked": true\n/);
    // A settled body does not clear the flag: only deleting it does.
    writeStory(b.root, { ...p, body: "## Open decisions\n\n1. **Which?**\n   **User decision (2026-12-06):** (a).\n" });
    assert.equal(storyParked(b.root, "p"), true);
    const { parked: _parked, ...cleared } = p;
    writeStory(b.root, cleared);
    assert.equal(storyParked(b.root, "p"), false);
  });

  it("holds a parked story back from being ready, in an epic or lone", () => {
    const b = checkout([story("p", { parked: true }), lone("l", { parked: true })]);
    assert.ok(blocksOf(b, "p").includes(PARKED_BLOCK));
    assert.ok(blocksOf(b, "l").includes(PARKED_BLOCK));
  });

  it("refuses a `parked` value other than true", () => {
    assert.throws(() => storyFront({ status: "todo", epic: null, priority: 1, parked: false }), /`parked` must be true, or left out/);
  });

  it("counts the open stories a story unblocks, directly or through others", () => {
    const b = checkout([story("a"), story("b", { after: ["a"] }), story("c", { after: ["b"] }), story("d", { after: ["a"], status: "done" }), story("e")]);
    assert.deepEqual(unblocks(b, "a").sort(), ["b", "c"]);
    assert.deepEqual(unblocks(b, "e"), []);
  });
});

describe("backlog: next", () => {
  afterEach(cleanup);

  it("passes over blocked items and logs their blocks", () => {
    const b = checkout(
      [
        story("feelings", { epic: "feelings.md" }),
        lone("cite", { priority: 1.5, after: ["numbers"] }),
        story("spans", { epic: "later.md", priority: 2 }),
        story("numbers", { epic: "later.md", priority: 2, after: ["spans"] }),
        story("pronouns", { epic: "later.md", priority: 2, after: ["spans"] }),
        story("gloss", { epic: "glossary.md" }),
        story("finished", { epic: "later.md", status: "done" }),
      ],
      [[`${EPICS_REFINING_DIR}/feelings.md`, "# f\n\n**Priority:** 1\n"], epic("later.md", "**Priority:** 2\n"), epic("glossary.md", "")],
    );
    const n = next(b);
    assert.equal(n.story?.id, "spans");
    assert.deepEqual(
      n.passedOver.map((i) => i.name),
      ["feelings.md", "cite"],
    );
    assert.deepEqual(
      n.noPriority.map((i) => i.name),
      ["glossary.md"],
    );
    assert.equal(
      explainNext(n),
      [
        "epic feelings.md (p1): 1 open, passed over",
        "  feelings                         blocked epic in refining/",
        "story cite (p1.5): passed over",
        "  cite                             blocked after numbers (todo)",
        "epic later.md (p2): 3 open",
        "  spans                            ready   p2  unblocks 3   <- next",
        "  numbers                          blocked after spans (todo)",
        "  pronouns                         blocked after spans (todo)",
        "epic glossary.md (no priority): 1 open, not ready yet",
      ].join("\n"),
    );
  });

  it("runs a low-priority story of the next epic before a high-priority story of a later one", () => {
    const b = checkout([story("late", { epic: "b.md", priority: 1 }), story("low", { epic: "a.md", priority: 9 })], [epic("a.md", "**Priority:** 1\n"), epic("b.md", "**Priority:** 2\n")]);
    assert.equal(next(b).story?.id, "low");
  });

  it("ranks a lone story between two epics, by decimal priorities", () => {
    const stories = [story("a1", { epic: "a.md", after: ["x"] }), story("x", { epic: "a.md", status: "planned" }), lone("l", { priority: 1.5 }), story("b1", { epic: "b.md" })];
    const b = checkout(stories, [epic("a.md", "**Priority:** 1.25\n"), epic("b.md", "**Priority:** 2\n")]);
    const n = next(b);
    assert.equal(n.story?.id, "l");
    assert.deepEqual(
      n.passedOver.map((i) => i.name),
      ["a.md"],
    );
    const c = checkout([lone("l", { priority: 2.5 }), story("b1", { epic: "b.md", priority: 0.5 }), story("b2", { epic: "b.md", priority: 0.25 })], [epic("b.md", "**Priority:** 2\n")]);
    assert.equal(next(c).story?.id, "b2");
  });

  it("gives a tie on priority to a carryover, then the story that unblocks most, then the id", () => {
    const b = checkout([story("parent", { status: "done" }), story("aa"), story("carry", { from: "parent", after: ["parent"] })]);
    assert.equal(next(b).story?.id, "carry");
    const c = checkout([story("aa"), story("bb"), story("cc", { after: ["bb"] })]);
    assert.equal(next(c).story?.id, "bb");
    const d = checkout([story("bb"), story("aa")]);
    assert.equal(next(d).story?.id, "aa");
  });

  it("breaks a top-level tie by the older first commit, then the name", () => {
    const files = [epic("a.md", "**Priority:** 1\n\nThe first epic's own design, unlike any other.\n"), epic("z.md", "**Priority:** 1\n\nA second, quite different body of text.\n")];
    const b = checkout([story("a1", { epic: "a.md" }), story("z1", { epic: "z.md" })], files);
    assert.equal(next(b).story?.id, "a1");
    const git = (date: string, ...args: string[]) =>
      spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: b.root, env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date } });
    git("", "init", "-q");
    git("", "add", `${EPICS_READY_DIR}/z.md`);
    git("2026-01-01T00:00:00Z", "commit", "-q", "-m", "z");
    git("", "add", "-A");
    git("2026-02-01T00:00:00Z", "commit", "-q", "-m", "a");
    const again = loadBacklog(b.root);
    again.today = "2026-12-05";
    assert.equal(next(again).story?.id, "z1");
  });

  it("breaks a tie by `created` where it is set, and by the first commit where it is not", () => {
    const of = (b: Backlog, id: string): Story => b.stories.find((s) => s.id === id)!;
    const d = checkout([story("bb"), story("aa"), story("cc")]);
    assert.equal(next(d).story?.id, "aa");
    // A story git has no commit of counts as newest, so one with a time is older.
    of(d, "cc").created = "2026-01-01T00:00:00.000Z";
    assert.equal(next(d).story?.id, "cc");
    of(d, "bb").created = "2025-06-01T00:00:00.000Z";
    of(d, "aa").created = null;
    assert.equal(next(d).story?.id, "bb");
    of(d, "bb").created = "not a time";
    assert.equal(next(d).story?.id, "cc");

    cleanup();
    const l = checkout([lone("la"), lone("lb")]);
    assert.equal(next(l).story?.id, "la");
    of(l, "lb").created = "2026-01-01T00:00:00.000Z";
    assert.equal(next(l).story?.id, "lb");

    const files = [epic("a.md", "**Priority:** 1\n\nThe first epic's own design, unlike any other.\n"), epic("z.md", "**Priority:** 1\n\nA second, quite different body of text.\n")];
    cleanup();
    const b = checkout([story("a1", { epic: "a.md" }), story("z1", { epic: "z.md" })], files);
    const date = "2026-02-01T00:00:00Z";
    const git = (...args: string[]) =>
      spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: b.root, env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date } });
    assert.equal(git("init", "-q").status, 0);
    assert.equal(git("add", "-A").status, 0);
    assert.equal(git("commit", "-q", "-m", "all").status, 0);
    const again = loadBacklog(b.root);
    again.today = "2026-12-05";
    assert.equal(next(again).story?.id, "a1");
    // A time and a first commit are compared as one clock: z.md's time is before a.md's commit, then a.md's own is before it.
    again.epics.get("z.md")!.created = "2026-01-15T00:00:00.000Z";
    assert.equal(next(again).story?.id, "z1");
    again.epics.get("a.md")!.created = "2026-01-10T00:00:00.000Z";
    assert.equal(next(again).story?.id, "a1");
    again.epics.get("a.md")!.created = "2026-02-02T00:00:00.000Z";
    assert.equal(next(again).story?.id, "z1");
  });

  it("never returns an item with no priority, and validate finds nothing wrong with one", () => {
    const b = checkout([story("s", { epic: "n.md" }), lone("l", { priority: null })], [epic("n.md", "")]);
    const n = next(b);
    assert.equal(n.story, null);
    assert.deepEqual(
      n.noPriority.map((i) => i.name),
      ["l", "n.md"],
    );
    assert.deepEqual(validate(b), []);
  });

  it("passes over a story the exclusion holds, chooses the next ready one, and logs the reason", () => {
    const b = checkout([story("aa"), story("bb"), lone("l", { priority: 2 })]);
    assert.equal(next(b, {}).story?.id, "aa");
    const held = next(b, { exclude: (s) => (s.epic === "e.md" ? "epic e.md under way" : null) });
    assert.equal(held.story?.id, "l");
    assert.equal(
      explainNext(held),
      [
        "epic e.md (p1): 2 open, passed over",
        "  aa                               blocked epic e.md under way",
        "  bb                               blocked epic e.md under way",
        "story l (p2):",
        "  l                                ready   p2  unblocks 0   <- next",
      ].join("\n"),
    );
    assert.equal(next(b, { exclude: (s) => (s.id === "aa" ? "after aa-parent under way" : null) }).story?.id, "bb");
  });

  it("passes over a story with a cloud record and names it in cloud", () => {
    const b = checkout([story("aa"), story("bb")]);
    writeCloudRecord(b.root, "aa", { session: "s", url: "https://example.test/s", fired: "2026-12-05T00:00:00Z", watcher: null });
    const held = next(b, { exclude: inCloud(b.root) });
    assert.equal(held.story?.id, "bb");
    assert.match(explainNext(held), /^ {2}aa +blocked in cloud$/m);
  });

  it("names a story with a held cloud record in cloud", () => {
    const b = checkout([story("aa"), story("bb")]);
    const held = { by: ["bb"], why: "epic e.md under way", since: "2026-12-05T00:00:00Z", ceiling: null };
    writeCloudRecord(b.root, "aa", { session: null, url: null, fired: null, watcher: null, held });
    const n = next(b, { exclude: inCloud(b.root) });
    assert.equal(n.story?.id, "bb");
    assert.match(explainNext(n), /^ {2}aa +blocked in cloud$/m);
  });

  it("passes over a standing epic with nothing ready, and names no refill", () => {
    const b = checkout([], [epic("opt.md", "**Priority:** 1\n**Standing:** stories 5\n")]);
    const n = next(b);
    assert.equal(n.story, null);
    assert.equal(n.passedOver[0]?.standing?.reason, "standing, nothing ready");
    assert.equal(explainNext(n), ["epic opt.md (p1, standing): passed over, standing, nothing ready", "no story is ready"].join("\n"));
    assert.doesNotMatch(explainNext(n), /refill/);
  });

  it("ranks a refill story at the top level by its own priority", () => {
    const opt = epic("opt.md", "**Priority:** 3\n**Standing:** stories 5\n");
    const refill = lone("opt-refill-2026-12-05", { priority: 1, kind: "refill", standing: "opt.md" });
    const stories = [lone("first", { priority: 0.5 }), refill, story("e1", { epic: "e.md", priority: 1 })];
    const b = checkout(stories, [opt, epic("e.md", "**Priority:** 2\n")]);
    assert.equal(next(b).story?.id, "first");
    const done = (ids: string[]): Backlog => ({ ...b, stories: b.stories.map((s) => (ids.includes(s.id) ? { ...s, status: "done" } : s)) });
    const n = next(done(["first"]));
    assert.equal(n.story?.id, "opt-refill-2026-12-05");
    assert.equal(n.item?.kind, "story");
    assert.equal(next(done(["first", "opt-refill-2026-12-05"])).story?.id, "e1");
  });
});

describe("backlog: validate", () => {
  afterEach(cleanup);

  it("reports each check", () => {
    const b = checkout(
      [story("a", { after: ["b"] }), story("b", { after: ["a"] }), story("c", { related: ["nope"], from: "gone", supersedes: ["old"] }), story("d", { epic: "landed.md" }), story("e", { epic: "landed.md", status: "done" }), story("f")],
    );
    mkdirSync(join(b.root, STORIES_DIR), { recursive: true });
    writeFileSync(storyFile(b.root, "bad"), "---\n{ not json }\n---\n");
    writeFileSync(storyFile(b.root, "nofront"), "Just a body.\n");
    writeFileSync(storyFile(b.root, "status"), '---\n{ "status": "doing", "epic": null, "priority": 1 }\n---\n');
    writeFileSync(storyFile(b.root, "Upper"), storyText(story("Upper")));
    writeFileSync(storyFile(b.root, "f"), readFileSync(storyFile(b.root, "f"), "utf8").replace('"status"', '"id": "g",\n  "status"'));
    const again = loadBacklog(b.root);
    const messages = validate(again);
    const expect = [
      /^story `bad`: frontmatter is not JSON/,
      /^story `nofront`: does not open with a `---` line$/,
      /^story `status`: status `doing` is not one of/,
      /^story `Upper`: the id is not a plan file name/,
      /^story `f`: frontmatter `id` `g` does not match the file name$/,
      /^story `c`: `related` names `nope`, no story$/,
      /^story `c`: `supersedes` names `old`, no story$/,
      /^story `c`: `from` names `gone`, no story$/,
      /^story `d`: epic `landed.md` is in no epic folder$/,
      /^story `a`: `after` links form a cycle: a -> b -> a$/,
    ];
    for (const re of expect) assert.ok(messages.some((m) => re.test(m)), `${re} in\n${messages.join("\n")}`);
    assert.equal(messages.length, expect.length, messages.join("\n"));
  });

  it("reports a duplicate id", () => {
    const b = checkout([story("ab")]);
    writeFileSync(storyFile(b.root, "AB"), storyText(story("AB")));
    const messages = validate(loadBacklog(b.root));
    assert.ok(messages.some((m) => /^story `ab`: the id is not unique \(`AB`\)$/.test(m)), messages.join("\n"));
  });

  it("reports a story in the wrong folder for its status, and one in both", () => {
    const b = checkout([story("a", { status: "done" }), story("b"), story("c")]);
    renameSync(storyFile(b.root, "a"), join(b.root, STORIES_DIR, "a.md"));
    mkdirSync(join(b.root, DONE_STORIES_DIR), { recursive: true });
    renameSync(storyFile(b.root, "b"), join(b.root, DONE_STORIES_DIR, "b.md"));
    writeFileSync(join(b.root, DONE_STORIES_DIR, "c.md"), storyText(story("c", { status: "done" })));
    const messages = validate(loadBacklog(b.root));
    assert.deepEqual(messages, [
      "story `a`: status `done` belongs in `docs/backlog/done/`, not `docs/backlog/stories/` (move it and its state file with `git mv`)",
      "story `b`: status `todo` belongs in `docs/backlog/stories/`, not `docs/backlog/done/` (move it and its state file with `git mv`)",
      "story `c`: a file in both `docs/backlog/stories/` and `docs/backlog/done/`",
    ]);
  });

  const opt = epic("opt.md", "**Priority:** 1\n**Standing:** stories 5\n");
  const refill = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, priority: null, kind: "refill", standing: "opt.md", ...spec });

  it("passes a well-formed refill story, and a done one that still carries its epic", () => {
    const b = checkout([refill("r"), refill("old", { status: "done", epic: "opt.md" }), refill("older", { status: "done", epic: "gone.md", standing: "gone.md" })], [opt]);
    assert.deepEqual(validate(b), []);
  });

  it("reports a refill story with an epic, and one with no standing", () => {
    const b = checkout([refill("r", { epic: "opt.md" }), refill("s", { standing: undefined })], [opt]);
    assert.deepEqual(validate(b), ["story `r`: a refill story has no epic", "story `s`: a refill story names its standing epic"]);
  });

  it("reports a refill story whose standing names no standing epic in ready/", () => {
    const refining: [string, string] = [`${EPICS_REFINING_DIR}/ref.md`, "# ref.md\n\n**Status:** REFINING\n**Standing:** stories 5\n\n## Problem\n"];
    const b = checkout([refill("a", { standing: "e.md" }), refill("b", { standing: "ref.md" }), refill("c", { standing: "gone.md" })], [opt, epic("e.md", "**Priority:** 1\n"), refining]);
    assert.deepEqual(validate(b), ["a", "b", "c"].map((id) => `story \`${id}\`: standing names no standing epic in ready/`));
  });

  it("reports standing on a story that is not a refill, unless it is done", () => {
    const b = checkout([story("a", { standing: "opt.md" }), story("b", { kind: "fix", standing: "opt.md" }), story("c", { status: "done", standing: "opt.md" })], [opt, epic("e.md", "")]);
    assert.deepEqual(validate(b), ["story `a`: only a refill story has standing", "story `b`: only a refill story has standing"]);
  });

  it("reports a standing epic with more than one refill story not done, naming each", () => {
    const b = checkout([refill("r1"), refill("r2"), refill("r3", { status: "done" }), refill("r4")], [opt]);
    assert.deepEqual(validate(b), ["story `r1`: standing epic `opt.md` has more than one refill story not done: `r1`, `r2`, `r4`"]);
  });
});

describe("backlog: loadBacklog over a store", () => {
  const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";
  let setting: string | undefined;
  beforeEach(() => {
    setting = process.env[DEFAULT_ENV];
    root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-join-")));
  });
  afterEach(() => {
    forgetStore(root);
    if (setting === undefined) delete process.env[DEFAULT_ENV];
    else process.env[DEFAULT_ENV] = setting;
    cleanup();
  });

  /** Writes `s` as a story file with no state in it, in `done/` when `done`. */
  function putFile(s: Story, done = false): void {
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${s.id}.md`), storyFileText({ ...s, done } as unknown as StoryFile));
  }

  function putEpic(name: string, header = ""): void {
    const [rel, text] = epic(name, header);
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  }

  const RUNNING = { phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };

  it("joins each story file with its record, and each epic with its own", () => {
    const [a, b, c, d] = [story("a", { priority: 3 }), story("b", { status: "running", priority: null, skipRetro: true }), story("c"), story("d", { status: "done", priority: 7 })];
    for (const s of [a, b, c]) putFile(s);
    putFile(d, true);
    putEpic("e.md");
    seedRoot(root, [a, b, d, story("gone", { priority: 9 })], { b: RUNNING }, { "e.md": 2 });
    assert.ok(!readFileSync(storyFile(root, "b"), "utf8").includes("status"));
    const backlog = loadBacklog(root);
    assert.deepEqual(backlog.problems, []);
    assert.deepEqual(
      backlog.stories.map((s) => [s.id, s.status, s.priority, s.skipRetro ?? null, s.created]),
      [
        ["a", "todo", 3, null, SEED_AT],
        ["b", "running", null, true, SEED_AT],
        // A file with no record is a story not started, with no priority.
        ["c", "todo", null, null, null],
        ["d", "done", 7, null, SEED_AT],
      ],
    );
    assert.deepEqual([...backlog.epics.values()].map((e) => [e.name, e.folder, e.priority, e.created]), [["e.md", "ready", 2, SEED_AT]]);
    assert.deepEqual(validate(backlog), []);
    assert.equal(next(backlog).story?.id, "a");
  });

  it("reads past the state a file still holds", () => {
    writeStory(root, story("a", { status: "finishing", priority: 9, skipRetro: true }));
    putEpic("e.md", "**Priority:** 5\n");
    seedRoot(root, [story("a", { priority: 2 })]);
    const backlog = loadBacklog(root);
    assert.deepEqual(backlog.problems, []);
    assert.deepEqual(backlog.stories.map((s) => [s.id, s.status, s.priority, s.skipRetro ?? null]), [["a", "todo", 2, null]]);
    assert.equal(backlog.epics.get("e.md")?.priority, null);
  });

  it("reads the folder's files while its store is the fallback, and the store once one is provided", () => {
    delete process.env[DEFAULT_ENV];
    writeStory(root, story("a", { status: "planned", priority: 4 }));
    putEpic("e.md", "**Priority:** 5\n");
    const fromFiles = loadBacklog(root);
    assert.deepEqual(fromFiles.stories.map((s) => [s.id, s.status, s.priority]), [["a", "planned", 4]]);
    assert.equal(fromFiles.epics.get("e.md")?.priority, 5);
    seedRoot(root, [story("a", { priority: 1 })], {}, { "e.md": 3 });
    const joined = loadBacklog(root);
    assert.deepEqual(joined.stories.map((s) => [s.id, s.status, s.priority]), [["a", "todo", 1]]);
    assert.equal(joined.epics.get("e.md")?.priority, 3);
  });

  it("reports a record that does not parse, and leaves its story out", () => {
    for (const s of [story("a"), story("bad"), story("worse", { epic: "f.md" })]) putFile(s);
    putEpic("e.md");
    putEpic("f.md");
    const good = seedRoot(root, [story("a", { priority: 3 })], {}, { "f.md": 6 }).dump();
    seedDump(root, { stories: { ...good.stories, bad: { life: "nope" }, worse: 7 }, epics: { ...good.epics, "e.md": { priority: "high" } } });
    const backlog = loadBacklog(root);
    assert.deepEqual(backlog.stories.map((s) => [s.id, s.status, s.priority]), [["a", "todo", 3]]);
    assert.deepEqual(backlog.unparsed, ["bad", "worse"]);
    assert.deepEqual(backlog.problems.map((p) => p.replace(/(does not parse): [^]*$/, "$1")), ["story `bad`: its record does not parse", "story `worse`: its record does not parse", "epic `e.md`: its record does not parse"]);
    assert.ok(backlog.problems.every((p) => /does not parse: \S/.test(p)), backlog.problems.join("\n"));
    // An epic whose record does not parse has no priority; one that does keeps its own.
    assert.deepEqual([...backlog.epics.values()].map((e) => [e.name, e.priority]), [["e.md", null], ["f.md", 6]]);
    assert.deepEqual(validate(backlog).filter((m) => /does not parse/.test(m)), backlog.problems);
  });

  it("throws when no store was provided and the default is set to none", () => {
    process.env[DEFAULT_ENV] = "none";
    writeStory(root, story("a"));
    assert.throws(() => loadBacklog(root), /BACKLOG_STORE_DEFAULT=none/);
    seedRoot(root, [story("a")]);
    assert.deepEqual(loadBacklog(root).stories.map((s) => s.id), ["a"]);
  });
});
