import assert from "node:assert/strict";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import {
  type Backlog,
  closeFinishedEpic,
  epicDependencies,
  explainNext,
  finishedEpic,
  landed,
  loadBacklog,
  next,
  NO_DONE,
  parseStoryText,
  readiness,
  type Story,
  storyText,
  unblocks,
  validate,
} from "./backlog.ts";
import type { Block, BlockKind } from "./block-kinds.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import type { Park } from "./backlog-schemas.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud, seedDump, seedRoot, seedSettings } from "./backlog-store-seed.ts";
import { nextLines } from "./backlog-views.ts";
import { NO_RUN_KEYS, NO_STANDING } from "./run-queue-settings.ts";
import { holderOf } from "./live-process.mjs";
import { lockPath, type RunnerLock, writeLock } from "./runner-lock.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyFile, epicFile, storyId } from "./plan-paths.ts";
import { inCloud } from "./run-story-cloud.ts";
import { refillFileFront } from "./backlog-standing.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { GitRun } from "./git-run.ts";
import { replay } from "./git-replay.ts";
import { epic, fileOf, layBacklog, lone, SCENES, story, type StorySpec } from "./git-scenes/backlog.ts";

/** A git no test may reach: each case's order is settled before an epic's first commit is asked for. */
const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`git ${args.join(" ")} was asked`);
};

let root: MainCheckout;

/** A checkout with `files` and `stories`, as {@link layBacklog} lays them. */
function checkout(stories: Story[], files?: [string, string][]): Backlog {
  root = tempCheckout("backlog-");
  return layBacklog(root, stories, files);
}

/** Story `id` read back from `text`, a file `storyText` wrote, unchecked: the file schema's checks are `backlog-files.test.ts`'s. */
function fromText(id: string, text: string): Story {
  const { front, body } = parseStoryText(text);
  return { ...front, id, body } as Story;
}

/** Story `id`'s blocks, each with its kind and, for an `after` block, the story it names. */
const kindedOf = (b: Backlog, id: string): Block[] => {
  const r = readiness(b, b.stories.find((s) => s.id === id)!);
  return r.ready ? [] : r.blocks;
};

/** Story `id`'s block texts, as `next --explain` prints them. */
const blocksOf = (b: Backlog, id: string): string[] => kindedOf(b, id).map((block) => block.text);

/** Story `id`'s block kinds. */
const kindsOf = (b: Backlog, id: string): BlockKind[] => kindedOf(b, id).map((block) => block.kind);

function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  }
}

describe("backlog: story files", () => {
  afterEach(cleanup);

  it("round-trips the canonical shape, writes no `created`, and writes a compact frontmatter canonically", () => {
    const text = storyText(story("a", { after: ["b"], from: "b" }));
    assert.ok(text.startsWith('---\n{\n  "status": "todo",\n  "epic": "e.md",\n  "priority": 1,\n  "after": [\n    "b"\n  ],'));
    assert.equal(storyText(fromText("a", text)), text);
    assert.ok(!storyText(story("c")).includes("supersedes"));
    assert.equal(storyText(story("c", { created: "2026-01-01T00:00:00.000Z" })), storyText(story("c")));
    assert.equal(storyText(story("c", { created: null })), storyText(story("c")));
    const compact = '---\n{ "status": "todo", "epic": "e.md", "priority": 2,\n  "after": [], "related": [], "size": 4, "defer_until": null }\n---\nThe body.\n';
    const s = fromText("c", compact);
    assert.deepEqual([s.priority, s.body], [2, "The body.\n"]);
    assert.equal(storyText(s), storyText(story("c", { priority: 2, effort: undefined, size: 4, cloud: undefined, areas: undefined, body: "The body.\n" })));
  });

  it("writes kind, audit, opportunity, reload, skipRetro and standing in place, only when set, and reads them back", () => {
    const table: [StorySpec, RegExp][] = [
      [{ areas: undefined, cloud: undefined, kind: "dead-code", audit: "auto", opportunity: "tests-run-twice-at-phase-end" }, /"defer_until": null,\n {2}"kind": "dead-code",\n {2}"audit": "auto",\n {2}"opportunity": "tests-run-twice-at-phase-end"\n/],
      [{ areas: undefined, cloud: undefined, reload: true, kind: "move" }, /"defer_until": null,\n {2}"reload": true,\n {2}"kind": "move"\n/],
      [{ global: true, skipRetro: true, kind: "move" }, /"global": true,\n {2}"areas": \[\n {4}"tooling"\n {2}\],\n {2}"skipRetro": true,\n {2}"kind": "move"\n/],
      [{ epic: null, kind: "refill", standing: "opt.md", audit: "auto" }, /"kind": "refill",\n {2}"standing": "opt\.md",\n {2}"audit": "auto"\n/],
    ];
    for (const [spec, re] of table) {
      const text = storyText(story("a", spec));
      assert.match(text, re);
      const a = fromText("a", text);
      assert.deepEqual([a.kind, a.audit, a.opportunity, a.reload, a.skipRetro, a.standing], [spec.kind, spec.audit, spec.opportunity, spec.reload, spec.skipRetro, spec.standing]);
      assert.equal(storyText(a), text);
    }
    assert.doesNotMatch(storyText(story("b")), /kind|audit|opportunity|reload|skipRetro|standing/);
  });

  it("reads an epic's header lines", () => {
    const b = checkout([], [epic("e.md", "**Depends on:** `d.md` and `f.md`; not `x`\n"), epic("g.md", "")]);
    assert.deepEqual(epicDependencies(b.root, "e.md"), ["d.md", "f.md"]);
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
        [`${EPICS_DIR}/d.md`, "# d.md\n\n**Status:** READY, 2026-12-01. Plan `d.md` landed 2026-12-02.\n*Decided by agent* (`d.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n## Problem\n"],
        epic("s.md", "**Standing:** stories 1\n"),
        [`${EPICS_DIR}/r.md`, "# r.md\n\n**Status:** REFINING\n\n## Problem\n"],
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

  it("closes a finished epic: deletes its file, Decided by agent prose and all, and it has landed; an epic with no file changes nothing", () => {
    const status = "**Status:** READY, 2026-12-01. Plan `d.md` landed 2026-12-02. *Decided by agent* (`d.md`): 2026-12-02, a choice (high, not flagged, `abc123`).";
    const b = checkout([], [[`${EPICS_DIR}/d.md`, `# d.md\n\n${status}\n**Priority:** 1\n\n## Problem\n`], epic("e.md", "**Priority:** 1\n")]);
    assert.deepEqual(closeFinishedEpic(b.root, "d.md"), { files: [`${EPICS_DIR}/d.md`] });
    assert.deepEqual(closeFinishedEpic(b.root, "e"), { files: [`${EPICS_DIR}/e.md`] });
    assert.equal(landed(b.root, "d.md"), true);
    assert.equal(landed(b.root, "e.md"), true);
    assert.deepEqual(closeFinishedEpic(b.root, "gone.md"), { files: [] });
  });

  it("reads a missing stories folder as an empty backlog", () => {
    root = tempCheckout("backlog-");
    seedRoot(root, []);
    const b = loadBacklog(root, new Date());
    assert.deepEqual(b.stories, []);
    assert.deepEqual(validate(b), []);
    const n = next(b, { git: noGit });
    assert.equal(n.story, null);
    assert.equal(explainNext(n), "no story is ready");
  });
});

describe("backlog: readiness", () => {
  afterEach(cleanup);

  it("finds a story in a ready epic and a lone story ready, with no request", () => {
    const b = checkout([story("a"), lone("l")]);
    assert.equal(next(b, { git: noGit }).story?.id, "a");
    assert.deepEqual(readiness(b, b.stories[0]!), { ready: true });
    assert.deepEqual(blocksOf(b, "l"), []);
  });

  it("gives the reason `exclude` holds a story back the kind `waiting`", () => {
    const b = checkout([story("a"), lone("l")]);
    const result = next(b, { git: noGit, exclude: (s) => (s.id === "a" ? "held by another slot" : null) });
    assert.equal(result.story?.id, "l");
    assert.deepEqual(result.passedOver.flatMap((i) => i.stories.map((s) => s.blocks)), [[{ kind: "waiting", text: "held by another slot" }]]);
  });

  it("names each block of a story, an open decision under a **User decision** line or none, and a missing top-level Definition of Done bullet", () => {
    const decided = "**Design authority:** *none*.\n\n## Definition of Done\n\n- Decided.\n\n## Open decisions\n\n1. **First?** (part 1)\n   - **(a)** this.\n\n   **User decision (2026-12-06):** (a).\n\n   **Recommendation (medium):** (a).\n\n2. **Second?**\n   **User decision (2026-12-06):** (b).\n";
    const half = decided.replace("   **User decision (2026-12-06):** (b).\n", "   **Recommendation (high):** (b).\n");
    const b = checkout(
      [
        story("planned", { status: "planned" }),
        story("nop", { priority: null }),
        story("nop-rest", { priority: null, from: "nop", capSplit: true }),
        story("after", { after: ["planned", "gone", "done"] }),
        story("done", { status: "done" }),
        story("later", { defer_until: "2026-12-06" }),
        story("past", { defer_until: "2026-12-05" }),
        story("refining", { epic: "r.md" }),
        story("nopri", { epic: "n.md" }),
        story("waits", { epic: "w.md" }),
        story("lifted", { epic: "x.md" }),
        story("missing", { epic: "m.md" }),
        story("nostatus", { epic: "q.md" }),
        story("partdecision", { body: "The part.\n\n## Definition of Done\n\n- Done.\n\n## Open decisions\n\n1. Which rewrite?\n" }),
        lone("noauth", { body: "The spec.\n" }),
        lone("decision", { body: "**Design authority:** *none*.\n\n## Definition of Done\n\n- Done.\n\n## Open decisions\n\n1. Which one?\n" }),
        lone("settled", { body: "**Design authority:** *none*.\n\n## Definition of Done\n\n- Done.\n\n## Open decisions\n\n*None.*\n" }),
        lone("decided", { body: decided }),
        lone("half", { body: half }),
        story("inline", { body: "The part.\n\n**Definition of Done:** the part holds.\n" }),
        story("h3", { body: "The part.\n\n### Definition of Done\n\n- The part holds.\n" }),
        story("empty", { body: "The part.\n\n## Definition of Done\n\nNothing listed yet.\n" }),
        story("fenced", { body: "The part.\n\n```\n## Definition of Done\n\n- In a fence.\n```\n" }),
      ],
      [
        epic("e.md", "**Priority:** 1\n"),
        [`${EPICS_DIR}/r.md`, "# r\n\n**Status:** REFINING\n**Priority:** 1\n"],
        [`${EPICS_DIR}/q.md`, "# q\n\n**Priority:** 1\n"],
        epic("n.md", "**Depends on:** none\n"),
        epic("w.md", "**Priority:** 1\n**Depends on:** `e.md`\n"),
        epic("x.md", "**Priority:** 1\n**Depends on:** `landed-long-ago.md`\n"),
      ],
    );
    assert.deepEqual(blocksOf(b, "planned"), ["status planned"]);
    assert.deepEqual(blocksOf(b, "nop"), ["no priority"]);
    assert.deepEqual(blocksOf(b, "nop-rest"), ["no priority: split from nop at the phase cap, it waits on one"], "a cap split whose parent had no priority");
    assert.deepEqual(blocksOf(b, "after"), ["after planned (planned)", "after gone (no such story)"]);
    assert.deepEqual(blocksOf(b, "later"), ["deferred until 2026-12-06"]);
    assert.deepEqual(blocksOf(b, "past"), []);
    assert.deepEqual(blocksOf(b, "refining"), ["epic refining"]);
    assert.deepEqual(blocksOf(b, "nopri"), ["epic has no priority"]);
    assert.deepEqual(blocksOf(b, "waits"), ["epic depends on e.md (not landed)"]);
    assert.deepEqual(blocksOf(b, "lifted"), []);
    assert.deepEqual(blocksOf(b, "missing"), ["epic m.md not found"]);
    assert.deepEqual(blocksOf(b, "nostatus"), ["epic q.md has no **Status:** keyword"]);
    assert.deepEqual(blocksOf(b, "partdecision"), ["user decision open"]);
    assert.deepEqual(blocksOf(b, "noauth"), [NO_DONE, "no **Design authority:** line"]);
    assert.deepEqual(blocksOf(b, "decision"), ["user decision open"]);
    assert.deepEqual(blocksOf(b, "settled"), []);
    assert.deepEqual(blocksOf(b, "decided"), []);
    assert.deepEqual(blocksOf(b, "half"), ["user decision open"]);
    for (const id of ["inline", "h3", "empty", "fenced"]) assert.deepEqual(blocksOf(b, id), [NO_DONE], id);
    const kinds: [string, BlockKind[]][] = [
      ["planned", ["status"]],
      ["nop", ["priority"]],
      ["after", ["waiting", "broken"]],
      ["later", ["deferred"]],
      ["refining", ["incomplete"]],
      ["nopri", ["priority"]],
      ["waits", ["waiting"]],
      ["missing", ["broken"]],
      ["nostatus", ["broken"]],
      ["noauth", ["incomplete", "incomplete"]],
      ["decision", ["decision"]],
    ];
    for (const [id, want] of kinds) assert.deepEqual(kindsOf(b, id), want, id);
    assert.deepEqual(kindedOf(b, "after").map((block) => block.on), ["planned", "gone"]);
    cleanup();
    const n = next(checkout([story("listed"), story("inline", { priority: 0.5, body: "The part.\n\n**Definition of Done:** the part holds.\n" })]), { git: noGit });
    assert.equal(n.story?.id, "listed");
    assert.match(explainNext(n), /^ {2}inline +blocked no Definition of Done$/m);
  });

  it("counts a refill story's standing epic's `### Definition of Done` under `## Refill` as its Done list", () => {
    const standing = (done: string): [string, string] => epic("opt.md", `**Priority:** 1\n**Standing:** stories 5\n\n## Refill\n\nWrite stories.\n${done}`);
    const refill = (id: string): Story => ({ ...refillFileFront("opt.md"), status: "todo", id: storyId(id), priority: 1, body: "Refill opt.md.\n\n**Design authority:** none\n" });
    let b = checkout([refill("opt-refill-2026-12-05")], [standing("\n### Definition of Done\n\n- The stories for `{story}` are written.\n")]);
    assert.deepEqual(blocksOf(b, "opt-refill-2026-12-05"), []);
    cleanup();
    b = checkout([refill("opt-refill-2026-12-05")], [standing("")]);
    assert.deepEqual(blocksOf(b, "opt-refill-2026-12-05"), [NO_DONE]);
  });

  /** `b`'s backlog read again once `change` has edited the records of its store. */
  function reseeded(b: Backlog, change: (records: { stories: Record<string, StoryRecord>; epics: Record<string, EpicRecord> }) => void): Backlog {
    const records = structuredClone(storeFor(b.root).all());
    change(records);
    seedDump(b.root, records);
    const again = loadBacklog(b.root, new Date());
    again.today = b.today;
    return again;
  }

  const PARK: Park = { at: SEED_AT, by: "planner", decisions: [{ n: 1, text: "Which one?", recommendation: null, confidence: null }, { n: 2, text: "And then?", recommendation: "this", confidence: "high" }] };

  it("holds every story of a parked epic back while the epic is READY, and a story with a park by its open decisions, and none once the park goes or is lifted", () => {
    const b = checkout([story("a"), story("b"), story("c", { epic: "f.md" }), lone("l")], [epic("e.md", "**Priority:** 1\n"), epic("f.md", "**Priority:** 1\n")]);
    const parked = reseeded(b, (records) => {
      records.epics["e.md"] = { ...records.epics["e.md"]!, park: PARK };
    });
    assert.deepEqual(parked.epics.get(epicFile("e.md"))?.status, "READY");
    assert.deepEqual(blocksOf(parked, "a"), ["epic e.md parked: 2 open decisions"]);
    assert.deepEqual(kindsOf(parked, "a"), ["decision"]);
    assert.deepEqual(blocksOf(parked, "b"), ["epic e.md parked: 2 open decisions"]);
    assert.deepEqual(blocksOf(parked, "c"), []);
    assert.deepEqual(blocksOf(parked, "l"), []);
    assert.notEqual(next(parked, { git: noGit }).story?.id, "a");
    const freed = reseeded(parked, (records) => {
      delete records.epics["e.md"]!.park;
    });
    assert.deepEqual(blocksOf(freed, "a"), []);
    assert.deepEqual(blocksOf(freed, "b"), []);
    cleanup();
    const sb = checkout([story("p"), lone("l"), story("q")]);
    const answer = { text: "That one.", accepted: false, at: SEED_AT };
    const sparked = reseeded(sb, (records) => {
      records.stories["p"]!.life = { ...records.stories["p"]!.life, park: { ...PARK, decisions: [{ ...PARK.decisions[0]!, answer }, PARK.decisions[1]!] } } as StoryRecord["life"];
      records.stories["l"]!.life = { ...records.stories["l"]!.life, park: PARK } as StoryRecord["life"];
      records.stories["q"]!.life = { ...records.stories["q"]!.life, park: { ...PARK, decisions: PARK.decisions.map((d) => ({ ...d, answer })), lifted: SEED_AT } } as StoryRecord["life"];
    });
    assert.deepEqual(blocksOf(sparked, "p"), ["parked: 1 open decisions"]);
    assert.deepEqual(kindsOf(sparked, "p"), ["decision"]);
    assert.deepEqual(blocksOf(sparked, "l"), ["parked: 2 open decisions"]);
    assert.deepEqual(blocksOf(sparked, "q"), []);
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
      [[`${EPICS_DIR}/feelings.md`, "# f\n\n**Status:** REFINING\n**Priority:** 1\n"], epic("later.md", "**Priority:** 2\n"), epic("glossary.md", "")],
    );
    const n = next(b, { git: noGit });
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
        "  feelings                         blocked epic refining",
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

  it("runs a low-priority story of the next epic before a high-priority story of a later one, and ranks a lone story between two epics by decimal priorities", () => {
    const b = checkout([story("late", { epic: "b.md", priority: 1 }), story("low", { epic: "a.md", priority: 9 })], [epic("a.md", "**Priority:** 1\n"), epic("b.md", "**Priority:** 2\n")]);
    assert.equal(next(b, { git: noGit }).story?.id, "low");
    const stories = [story("a1", { epic: "a.md", after: ["x"] }), story("x", { epic: "a.md", status: "planned" }), lone("l", { priority: 1.5 }), story("b1", { epic: "b.md" })];
    cleanup();
    const l = checkout(stories, [epic("a.md", "**Priority:** 1.25\n"), epic("b.md", "**Priority:** 2\n")]);
    const n = next(l, { git: noGit });
    assert.equal(n.story?.id, "l");
    assert.deepEqual(
      n.passedOver.map((i) => i.name),
      ["a.md"],
    );
    const c = checkout([lone("l", { priority: 2.5 }), story("b1", { epic: "b.md", priority: 0.5 }), story("b2", { epic: "b.md", priority: 0.25 })], [epic("b.md", "**Priority:** 2\n")]);
    assert.equal(next(c, { git: noGit }).story?.id, "b2");
  });

  it("breaks a top-level tie by the older first commit, then the name", () => {
    // z.md is first committed on 2026-01-01 and a.md on 2026-02-01; with the records' times no git is asked.
    const { withTimes, byCommit, calls } = replay(SCENES, "olderFirst").result;
    assert.deepEqual(withTimes, { next: "a1", calls: 0 });
    // An epic whose record has no time is ordered by its file's first commit.
    assert.equal(byCommit, "z1");
    assert.deepEqual(calls.sort(), ["a.md", "z.md"].map((f) => `log --follow --format=%ct -- ${EPICS_DIR}/${f}`));
  });

  it("gives a tie on priority to a carryover, then the story that unblocks most, then `created` where it is set and the id, and a top-level one by the first commit where it is not", () => {
    const of = (b: Backlog, id: string): Story => b.stories.find((s) => s.id === id)!;
    const p = checkout([story("parent", { status: "done" }), story("aa"), story("carry", { from: "parent", after: ["parent"] })]);
    assert.equal(next(p, { git: noGit }).story?.id, "carry");
    cleanup();
    const u = checkout([story("aa"), story("bb"), story("cc", { after: ["bb"] })]);
    assert.equal(next(u, { git: noGit }).story?.id, "bb");
    cleanup();
    const d = checkout([story("bb"), story("aa"), story("cc")]);
    assert.equal(next(d, { git: noGit }).story?.id, "aa");
    // A story with no time counts as newest, so one with a time is older.
    of(d, "cc").created = "2026-01-01T00:00:00.000Z";
    assert.equal(next(d, { git: noGit }).story?.id, "cc");
    of(d, "bb").created = "2025-06-01T00:00:00.000Z";
    of(d, "aa").created = null;
    assert.equal(next(d, { git: noGit }).story?.id, "bb");
    of(d, "bb").created = "not a time";
    assert.equal(next(d, { git: noGit }).story?.id, "cc");

    cleanup();
    const l = checkout([lone("la"), lone("lb")]);
    assert.equal(next(l, { git: noGit }).story?.id, "la");
    of(l, "lb").created = "2026-01-01T00:00:00.000Z";
    assert.equal(next(l, { git: noGit }).story?.id, "lb");

    // Both epic files' first commit is 2026-02-01: the tie goes to the name.
    const sameDay = replay(SCENES, "sameDay").result;
    assert.equal(sameDay.tie, "a1");
    // One `git log` a file, each followed (an epic may have moved).
    assert.deepEqual(sameDay.tieCalls.sort(), ["a.md", "z.md"].map((f) => `log --follow --format=%ct -- ${EPICS_DIR}/${f}`));
    // z.md's time (2026-01-15), then a.md's own before it (2026-01-10), then after it (2026-02-02).
    assert.deepEqual([sameDay.zTime, sameDay.aEarlier, sameDay.aLater], ["z1", "a1", "z1"]);
  });

  it("never returns an item with no priority, and validate finds nothing wrong with one", () => {
    assert.deepEqual(replay(SCENES, "noPriority").result, { story: null, noPriority: ["l", "n.md"], problems: [] });
  });

  it("passes over a story the exclusion holds, chooses the next ready one, and logs the reason", () => {
    const b = checkout([story("aa"), story("bb"), lone("l", { priority: 2 })]);
    assert.equal(next(b, { git: noGit }).story?.id, "aa");
    const held = next(b, { git: noGit, exclude: (s) => (s.epic === "e.md" ? "epic e.md under way" : null) });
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
    assert.equal(next(b, { git: noGit, exclude: (s) => (s.id === "aa" ? "after aa-parent under way" : null) }).story?.id, "bb");
  });

  it("passes over a story in the cloud, its launch held or not, and names it in cloud", () => {
    const b = checkout([story("aa"), story("bb")]);
    seedCloud(b.root, "aa");
    const held = next(b, { git: noGit, exclude: inCloud(b) });
    assert.equal(held.story?.id, "bb");
    assert.match(explainNext(held), /^ {2}aa +blocked in cloud$/m);
    cleanup();
    const h = checkout([story("aa"), story("bb")]);
    const launch = { by: ["bb"], why: "epic e.md under way", since: "2026-12-05T00:00:00Z", ceiling: null };
    seedCloud(h.root, "aa", { held: launch });
    const n = next(h, { git: noGit, exclude: inCloud(h) });
    assert.equal(n.story?.id, "bb");
    assert.match(explainNext(n), /^ {2}aa +blocked in cloud$/m);
  });

  it("passes over a standing epic with nothing ready, and names no refill", () => {
    const b = checkout([], [epic("opt.md", "**Priority:** 1\n**Standing:** stories 5\n")]);
    const n = next(b, { git: noGit });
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
    assert.equal(next(b, { git: noGit }).story?.id, "first");
    const done = (ids: string[]): Backlog => ({ ...b, stories: b.stories.map((s) => (ids.includes(s.id) ? { ...s, status: "done" } : s)) });
    const n = next(done(["first"]), { git: noGit });
    assert.equal(n.story?.id, "opt-refill-2026-12-05");
    assert.equal(n.item?.kind, "story");
    assert.equal(next(done(["first", "opt-refill-2026-12-05"]), { git: noGit }).story?.id, "e1");
  });
});

describe("backlog: validate", () => {
  afterEach(cleanup);

  it("reports each check, a duplicate id among them", () => {
    const b = checkout(
      [story("a", { after: ["b"] }), story("b", { after: ["a"] }), story("c", { related: ["nope"], from: "gone", supersedes: ["old"] }), story("d", { epic: "landed.md" }), story("e", { epic: "landed.md", status: "done" }), story("f"), story("ab")],
    );
    mkdirSync(join(b.root, STORIES_DIR), { recursive: true });
    writeFileSync(storyFile(b.root, "bad"), "---\n{ not json }\n---\n");
    writeFileSync(storyFile(b.root, "nofront"), "Just a body.\n");
    writeFileSync(storyFile(b.root, "extra"), '---\n{ "epic": null, "colour": "red" }\n---\n');
    writeFileSync(storyFile(b.root, "AB"), storyFileText(fileOf(story("AB"))));
    writeFileSync(storyFile(b.root, "Upper"), storyFileText(fileOf(story("Upper"))));
    writeFileSync(storyFile(b.root, "f"), readFileSync(storyFile(b.root, "f"), "utf8").replace('"epic"', '"id": "g",\n  "epic"'));
    const again = loadBacklog(b.root, new Date());
    const messages = validate(again);
    const expect = [
      /^story `bad`: frontmatter is not JSON/,
      /^story `nofront`: does not open with a `---` line$/,
      /^story `extra`: `colour` is not a key of a story file$/,
      /^story `ab`: the id is not unique \(`AB`\)$/,
      /^story `AB`: the id is not a plan file name/,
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

  it("reports a story with a file in both folders, and none whose folder is not its status's", () => {
    const b = checkout([story("a", { status: "done" }), story("b"), story("c")]);
    renameSync(storyFile(b.root, "a"), join(b.root, STORIES_DIR, "a.md"));
    renameSync(storyFile(b.root, "b"), join(b.root, DONE_STORIES_DIR, "b.md"));
    writeFileSync(join(b.root, DONE_STORIES_DIR, "c.md"), storyFileText(fileOf(story("c", { status: "done" }))));
    const messages = validate(loadBacklog(b.root, new Date()));
    assert.deepEqual(messages, ["story `c`: a file in both `docs/backlog/stories/` and `docs/backlog/done/`"]);
  });

  const opt = epic("opt.md", "**Priority:** 1\n**Standing:** stories 5\n");
  const refill = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, priority: null, kind: "refill", standing: "opt.md", ...spec });

  it("passes a well-formed refill story, and a done one that still carries its epic, and reports each refill rule", () => {
    const refining: [string, string] = [`${EPICS_DIR}/ref.md`, "# ref.md\n\n**Status:** REFINING\n**Standing:** stories 5\n\n## Problem\n"];
    const b = checkout(
      [
        refill("r1"),
        refill("r2"),
        refill("r3", { status: "done" }),
        refill("old", { status: "done", epic: "opt.md" }),
        refill("older", { status: "done", epic: "gone.md", standing: "gone.md" }),
        refill("withepic", { epic: "e.md", standing: "e.md" }),
        refill("nostanding", { standing: undefined }),
        refill("refining", { standing: "ref.md" }),
        refill("gone", { standing: "gone.md" }),
        story("plain", { standing: "opt.md" }),
        story("fix", { kind: "fix", standing: "opt.md" }),
        story("plaindone", { status: "done", standing: "opt.md" }),
      ],
      [opt, epic("e.md", "**Priority:** 1\n"), refining],
    );
    assert.deepEqual(validate(b), [
      "story `fix`: only a refill story has standing",
      "story `gone`: standing names no standing epic that is READY",
      "story `nostanding`: a refill story names its standing epic",
      "story `plain`: only a refill story has standing",
      "story `refining`: standing names no standing epic that is READY",
      "story `withepic`: a refill story has no epic",
      "story `withepic`: standing names no standing epic that is READY",
      "story `r1`: standing epic `opt.md` has more than one refill story not done: `r1`, `r2`",
    ]);
  });
});

describe("backlog: loadBacklog over a store", () => {
  const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";
  let setting: string | undefined;
  beforeEach(() => {
    setting = process.env[DEFAULT_ENV];
    root = tempCheckout("backlog-join-");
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
    const backlog = loadBacklog(root, new Date());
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
    assert.deepEqual([...backlog.epics.values()].map((e) => [e.name, e.status, e.priority, e.created]), [["e.md", "READY", 2, SEED_AT]]);
    assert.deepEqual(validate(backlog), []);
    assert.equal(next(backlog, { git: noGit }).story?.id, "a");
  });

  it("reads past the state a file still holds, and lists the file as a problem", () => {
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "a.md"), storyText(story("a", { status: "finishing", priority: 9, skipRetro: true })));
    putFile(story("b"));
    putEpic("e.md", "**Priority:** 5\n");
    putEpic("f.md");
    seedRoot(root, [story("a", { priority: 2 })]);
    const backlog = loadBacklog(root, new Date());
    assert.deepEqual(backlog.stories.map((s) => [s.id, s.status, s.priority, s.skipRetro ?? null]), [["a", "todo", 2, null], ["b", "todo", null, null]]);
    assert.equal(backlog.epics.get(epicFile("e.md"))?.priority, null);
    assert.deepEqual(backlog.problems.map((p) => p.replace(/: holds state .*$/, "")), ["`docs/backlog/stories/a.md`", "`docs/backlog/epics/e.md`"]);
    assert.deepEqual(validate(backlog), backlog.problems);
  });

  it("reports a record that does not parse, and leaves its story out", () => {
    for (const s of [story("a"), story("bad"), story("worse", { epic: "f.md" })]) putFile(s);
    putEpic("e.md");
    putEpic("f.md");
    const good = seedRoot(root, [story("a", { priority: 3 })], {}, { "f.md": 6 }).dump();
    seedDump(root, { stories: { ...good.stories, bad: { life: "nope" }, worse: 7 }, epics: { ...good.epics, "e.md": { priority: "high" } } });
    const backlog = loadBacklog(root, new Date());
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
    putFile(story("a"));
    assert.throws(() => loadBacklog(root, new Date()), /BACKLOG_STORE_DEFAULT=none/);
    seedRoot(root, [story("a")]);
    assert.deepEqual(loadBacklog(root, new Date()).stories.map((s) => s.id), ["a"]);
  });
});

describe("backlog: next --explain's cloud lines", () => {
  afterEach(cleanup);
  const lines = (b: Backlog): string[] => nextLines(b, true).filter((l) => l.startsWith("cloud"));
  /**
   * A backlog of a local story, a lone cloud-safe one and one in the cloud (`zz`), with `cloudCap` set; a landed
   * story's launch left in the store (`yy`, no file) counts for nothing, as for the runner (`cloudCounted`).
   */
  const cloudBacklog = (cloudCap: number): Backlog => {
    const b = checkout([story("aa"), lone("cc", { cloud: true }), lone("zz", { cloud: true })]);
    seedSettings(b.root, { ...NO_STANDING, ...NO_RUN_KEYS, ceiling: 40, stories: 2, cloudCap });
    seedCloud(b.root, "zz");
    seedCloud(b.root, "yy");
    return b;
  };
  const runnerLock = (extra: Partial<RunnerLock>): void => writeLock(root, { ...holderOf(process.pid), started: "2026-12-06T10:00:00.000Z", merged: [], stories: [], ...extra });

  it("names nothing of the cloud while cloudCap is 0", () => {
    assert.deepEqual(lines(cloudBacklog(0)), []);
  });

  it("counts the cloud against cloudCap, names the runner's launches still there and the story its cloud fill launches next", () => {
    const b = cloudBacklog(2);
    assert.deepEqual(lines(b), ["cloud: 1 story of cloudCap 2", "cloud next: cc (lone, p1)"]);
    // A landed launch (`gone`) is in the lock, not in the cloud.
    runnerLock({ cloudLaunched: ["gone", "zz"] });
    assert.deepEqual(lines(b), ["cloud: 1 story of cloudCap 2, launched by the runner: zz", "cloud next: cc (lone, p1)"]);
    seedCloud(b.root, "cc");
    assert.deepEqual(lines(b), ["cloud: 2 stories of cloudCap 2, full, launched by the runner: zz"]);
  });

  it("says why the runner's cloud launches stopped while the runner runs, and not once it has stopped", () => {
    const b = cloudBacklog(2);
    runnerLock({ cloudLaunched: ["zz"], cloudStop: { seq: 1, why: "the fire failed: HTTP 500" } });
    assert.deepEqual(lines(b), ["cloud: 1 story of cloudCap 2, launched by the runner: zz", "cloud: the runner's launches stopped: the fire failed: HTTP 500; set cloudCap to start them again"]);
    rmSync(lockPath(root));
    assert.deepEqual(lines(b), ["cloud: 1 story of cloudCap 2", "cloud next: cc (lone, p1)"]);
  });
});
