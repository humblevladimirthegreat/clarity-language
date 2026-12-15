import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-refine.ts";
import { IDEAS_DIR, STORIES_DIR } from "./plan-paths.ts";

/** Noon of ISO day `day`, in seconds: when a scene's commits are made. */
const noon = (day: string): number => Date.parse(`${day}T12:00:00Z`) / 1000;

/** The lines under the report heading that starts with `title`, without their indent. */
function sectionOf(lines: string[], title: string): string[] {
  const start = lines.findIndex((l) => l.startsWith(title));
  assert.ok(start >= 0, `no section ${title}`);
  const out: string[] = [];
  for (let i = start + 1; i < lines.length && lines[i]!.startsWith("  "); i++) out.push(lines[i]!.slice(2));
  return out;
}

describe("backlog-refine: git dates", () => {
  it("takes each file's last edit from one log, and an idea's first commit through its renames", () => {
    assert.deepEqual(replay(SCENES, "dates").result, {
      edits: [[`${STORIES_DIR}/a.md`, noon("2026-11-01")]],
      added: [
        [`${IDEAS_DIR}/i.md`, noon("2026-09-01")],
        [`${IDEAS_DIR}/none.md`, null],
      ],
    });
  });
});

describe("backlog-refine: the report", () => {
  it("lists stories to recheck: epic changed after the story, refining, or rejected, passing over the migration's and the epic move's commits", () => {
    assert.deepEqual(sectionOf(replay(SCENES, "recheck").result, "stories to recheck"), [
      "a: epic e.md changed 2026-11-20, after the story (2026-11-10)",
      "c: epic r.md refining",
      "d: epic x.md in rejected/",
    ]);
  });

  it("lists each story not done that carries skipRetro, with its epic or lone", () => {
    const { before, after } = replay(SCENES, "skipRetro").result;
    assert.deepEqual(sectionOf(before, "no retro (skipRetro):"), ["a (e.md)", "b (lone)"]);
    assert.deepEqual(sectionOf(after, "no retro (skipRetro):"), ["none"]);
  });

  it("lists each todo story with no Definition of Done, with its epic or lone", () => {
    assert.deepEqual(sectionOf(replay(SCENES, "noDefinitionOfDone").result, "no Definition of Done, not ready until they get one:"), ["a (e.md)", "b (lone)"]);
  });

  it("lists items with no priority, ready epics with no story, and old ideas with no epic", () => {
    const lines = replay(SCENES, "noPriority").result;
    assert.deepEqual(sectionOf(lines, "no priority"), ["epic n.md (READY)", "story t"]);
    assert.deepEqual(sectionOf(lines, "ready epics with no story"), ["empty.md"]);
    assert.deepEqual(sectionOf(lines, "ideas older than 30 days"), ["old.md (64 days, since 2026-10-01)"]);
  });

  it("bug Q: lists finished epics, with Decided by agent entries or not, and the audit log's sections", () => {
    const { before, after } = replay(SCENES, "finished").result;
    assert.deepEqual(sectionOf(before, "finished epics"), ["fin.md", "kept.md"]);
    assert.deepEqual(sectionOf(before, "agent decisions to review"), ["none"]);
    assert.deepEqual(sectionOf(after, "agent decisions to review"), ["epic `old.md`, 2026-12-01"]);
  });

  it("lists stories blocked for good and epics with every open story blocked", () => {
    const lines = replay(SCENES, "blocked").result;
    assert.deepEqual(sectionOf(lines, "stories blocked on what will never land"), [
      "a: an `after` cycle",
      "b: an `after` cycle",
      "c: an `after` cycle",
      "g: epic depends on x.md, rejected",
    ]);
    assert.deepEqual(sectionOf(lines, "epics whose open stories are all blocked"), ["f.md: 1 open, none ready"]);
  });

  it("sets each story's size and effort beside what the done ones spent and their phases' efforts, lists the efforts above high, and ends with the ledger's opportunities", () => {
    const lines = replay(SCENES, "sizes").result;
    const sizes = sectionOf(lines, "size against spent").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(sizes, [
      "epic e.md (p1)",
      " a done size 2 effort none spent 3 units in 2 phases, 4.7 points; phases at high, high/xhigh",
      " b todo size 3 effort high",
      " d todo size 1 effort xhigh",
      "lone stories",
      " c done size none effort none spent unknown; phases at ?",
      " g todo size 1 effort max",
    ]);
    assert.deepEqual(sectionOf(lines, "above high"), ["d (xhigh, e.md)", "g (max, lone)"]);
    assert.equal(lines.at(-1), "opportunities: none");
  });
});

describe("backlog-refine: standing epics and priorities", () => {
  it("gives each standing epic's ready and awaiting counts, its open refill and its last refill's outcome", () => {
    assert.deepEqual(sectionOf(replay(SCENES, "standing").result, "standing epics"), [
      "s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet",
      "t.md (p8): 0 ready, 0 awaiting review; open refill r3; last refill 2026-12-03: 4 written, 1 auto",
      "u.md (no priority, never next until it has one): 0 ready, 2 awaiting review; open refill q; no refill yet",
      "v.md (p7): 1 ready, 0 awaiting review; no open refill; no refill yet",
    ]);
  });

  it("lists a standing epic's stories with no priority, with kind and audit label", () => {
    const lines = sectionOf(replay(SCENES, "awaiting").result, "awaiting review").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(lines, ["a s.md, kind none, no audit label", "b s.md, kind move, auto"]);
  });

  it("lists each open story whose priority an agent set last, with the day, and no other writer's", () => {
    const { before, after } = replay(SCENES, "agentSet").result;
    assert.deepEqual(sectionOf(before, "agent-set priorities"), ["agent (p2): set 2026-01-02", "planner (p0.5): set 2026-11-20"]);
    assert.deepEqual(sectionOf(after, "agent-set priorities"), ["none"]);
  });
});
