import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { loadBacklog, type Story } from "./backlog.ts";
import { type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { ROOT_CAUSE_DIR, sharedCauseLines, standingLines } from "./backlog-refine.ts";
import { refillFileFront } from "./backlog-standing.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-refine.ts";
import { AGENT_DECISIONS_LEDGER, EPICS_DIR, IDEAS_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";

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

  it("bug Q: lists finished epics; counts the agent decisions ledger's unreviewed lines and lists those an agent reviewed, and refuses a checkout with no ledger", () => {
    const { before, after, missing } = replay(SCENES, "finished").result;
    assert.deepEqual(sectionOf(before, "finished epics"), ["fin.md", "kept.md"]);
    const title = (n: number) => `agent decisions: ${n} unreviewed in ${AGENT_DECISIONS_LEDGER} (\`npm run backlog -- review\` lists them); reviewed by an agent:`;
    assert.deepEqual(sectionOf(before, title(0)), ["none"]);
    assert.deepEqual(sectionOf(after, title(1)), ["b-3 agent's: revert, 2026-12-04"]);
    assert.match(missing, /^cannot read \S*\/docs\/backlog\/agent-decisions\.tsv: ENOENT/);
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

  it("sets each story's size and effort beside what the done ones spent, their size against their run and their phases' efforts, lists the efforts above high, and ends with the ledger's opportunities", () => {
    const lines = replay(SCENES, "sizes").result;
    const sizes = sectionOf(lines, "size against spent").map((l) => l.replace(/\s+/g, " "));
    assert.deepEqual(sizes, [
      "epic e.md (p1)",
      " a done size 2 effort none spent 3 units in 2 phases, 4.7 points; first estimate 4, map forecast 3, final size 2, ran 2; phases at high, high/xhigh",
      " b todo size 3 effort high",
      " d todo size 1 effort xhigh",
      "lone stories",
      " c done size none effort none spent unknown; first estimate none, final size none, ran ?; phases at ?",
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

describe("backlog-refine: urgent follow-ups and passes", () => {
  const source = "docs/backlog/follow-ups.md";
  const passes = "docs/backlog/passes.json";
  const epic = (more = "") => `# s\n\n**Status:** READY\n**Standing:** stories 5\n**Source:** \`${source}\`\n${more}\n## Kinds\n\n| Kind | Tier | Rules |\n|---|---|---|\n| \`move\` | auto | x |\n`;

  /** Standing epic `s.md` (p9) whose Source file holds `items` under `## Items`, with the open refills `refills` and, when `passed` is given, a **Passes:** file of that text: its standing lines on 2026-12-15. */
  function lines(items: string[], refills: Story[] = [], passed?: string): string[] {
    const root = tempCheckout("backlog-refine-");
    try {
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_DIR, "s.md"), epic(passed === undefined ? "" : `**Passes:** \`${passes}\`\n`));
      if (passed !== undefined) writeFileSync(join(root, passes), passed);
      writeFileSync(join(root, source), `# Follow-ups\n\n## Items\n\n${items.join("\n")}\n`);
      for (const r of refills) {
        const { status: _status, priority: _priority, ...front } = r;
        // A story's optional keys may be undefined, which a file's may not; the writer leaves those out.
        writeStoryFile(root, { ...front, done: false } as StoryFile);
      }
      seedRoot(root, refills, {}, { "s.md": 9 });
      const backlog = loadBacklog(root, new Date());
      backlog.today = "2026-12-15";
      return standingLines(backlog);
    } finally {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    }
  }

  const refill = (id: string, scope: "full" | "urgent"): Story => ({ ...refillFileFront("s.md", null, "high", scope), id: storyId(id), status: "todo", priority: null, body: "The refill.\n" });

  it("appends the urgent count and the oldest item's age, and lists each tagged item first under the epic's line", () => {
    const items = [
      "- 2026-12-10 (`a.md` P1): **urgent:** a check fails on `main`. `x --check` exits 1.",
      "- 2026-12-09 (b): fix the dead link.",
      "- 2026-12-08 (retro): **urgent:** it hides a failure. Fix it.",
    ];
    assert.deepEqual(lines(items), [
      "s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet, 2 urgent, oldest 7 days",
      "  urgent 2026-12-10: a check fails on `main`",
      "  urgent 2026-12-08: it hides a failure",
    ]);
  });

  it("appends how old the last full pass is after the urgent count", () => {
    const passed = '{ "a": { "commit": "c", "date": "2026-12-06" } }';
    const urgent = "- 2026-12-14 (a): **urgent:** a check fails on main. Fix it.";
    assert.equal(lines([urgent], [], passed)[0], "s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet, 1 urgent, oldest 1 day, last full pass 9 days ago");
  });

  it("adds nothing with no tagged item", () => {
    assert.deepEqual(lines(["- 2026-12-09 (b): fix the dead link."]), ["s.md (p9): 0 ready, 0 awaiting review; no open refill; no refill yet"]);
  });

  it("shows an open urgent refill beside the open full refill", () => {
    const items = ["- 2026-12-14 (a): **urgent:** a check fails on main. Fix it."];
    assert.deepEqual(lines(items, [refill("s-refill-2026-12-12", "full"), refill("s-urgent-refill-2026-12-15", "urgent")]), [
      "s.md (p9): 0 ready, 0 awaiting review; open refill s-refill-2026-12-12; open urgent refill s-urgent-refill-2026-12-15; no refill yet, 1 urgent, oldest 1 day",
      "  urgent 2026-12-14: a check fails on main",
    ]);
    assert.deepEqual(lines([], [refill("s-urgent-refill-2026-12-15", "urgent")]), ["s.md (p9): 0 ready, 0 awaiting review; no open refill; open urgent refill s-urgent-refill-2026-12-15; no refill yet"]);
  });
});

describe("backlog-refine: shared causes", () => {
  it("lists each root-cause idea no epic names, whatever its age, and each cluster of the follow-up items", () => {
    const root = tempCheckout("backlog-refine-");
    try {
      const source = "docs/backlog/follow-ups.md";
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      mkdirSync(join(root, ROOT_CAUSE_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), `# Follow-ups\n\n**Status:** READY\n**Standing:** stories 5\n**Source:** \`${source}\`\n`);
      writeFileSync(join(root, EPICS_DIR, "reply-splices.md"), "# Reply splices\n\n**Status:** READY\n\nFrom the idea `splices.md`.\n");
      for (const name of ["labels.md", "splices.md"]) writeFileSync(join(root, ROOT_CAUSE_DIR, name), "# An idea\n\n**Status:** IDEA\n");
      const item = (n: number) => `- 2026-12-1${n} (user): extend \`spliceReply\` in \`src/interpret/read-reply.ts\` for frame ${n}`;
      writeFileSync(join(root, source), `# Follow-ups\n\n## Items\n\n${[1, 2, 3].map(item).join("\n")}\n`);
      seedRoot(root, [], {}, { "follow-ups.md": 9 });
      const backlog = loadBacklog(root, new Date());
      assert.deepEqual(sharedCauseLines(backlog), ["idea root-cause/labels.md", "cluster src/interpret/read-reply.ts: 3 items, sharing `spliceReply`"]);
    } finally {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    }
  });
});
