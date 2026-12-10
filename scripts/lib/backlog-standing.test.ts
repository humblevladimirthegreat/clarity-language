import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import { type Backlog, explainNext, loadBacklog, next, type Story, type StoryState } from "./backlog.ts";
import { type StoryFile, storyFileText, writeStoryFile } from "./backlog-files.ts";
import {
  epicKinds,
  epicStanding,
  lastRefill,
  openRefill,
  refillFileFront,
  refillFront,
  refillId,
  refillPlanText,
  refillUnits,
  refillRefusal,
  refillStoriesOf,
  setsPriorityByRule,
} from "./backlog-standing.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { parsePlan } from "./brief-plan.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR } from "./plan-paths.ts";

let root = mainCheckout("");

function cleanup(): void {
  if (root) forgetStore(root);
  if (root) rmSync(root, { recursive: true, force: true });
  root = mainCheckout("");
}

const STANDING = "**Standing:** stories 5";

const REFILL = [
  "## Refill",
  "",
  "### Phases",
  "",
  "- **P1, the scouts and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "**May edit:** `tmp/scratch/{story}.md`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "**May edit:** `docs/backlog/stories/`.",
  "",
  "### Rule digest",
  "",
  "> - Write at most the **Standing:** line's stories.",
  ">",
  "> *Reserved:* `AGENTS.md`.",
  "",
  "### Checks",
  "",
  "`npm run backlog -- validate`.",
  "",
  "### Commits",
  "",
  "One commit per unit.",
  "",
].join("\n");

/** The text of standing epic `name`, with `header` lines after its **Status:** line. */
function epicText(name: string, header: string): string {
  return [
    `# ${name}`,
    "",
    "**Status:** READY, 2026-12-01.",
    header,
    "**Design authority:** none",
    "",
    "## Charter",
    "",
    "Make the tools faster.",
    "",
    "## Kinds",
    "",
    "| Kind | Tier | Rules |",
    "|------|------|-------|",
    "| `dead-code` | auto | No output changes. |",
    "| test-speed | review | Same tests, same verdicts. |",
    "",
    "## Turned down",
    "",
    "None yet.",
    "",
    REFILL,
  ].join("\n");
}

function story(id: string, spec: Partial<Story> = {}): Story {
  return { status: "todo", epic: "opt.md", priority: 1, after: [], related: [], size: 1, defer_until: null, id, body: "The part.\n", ...spec };
}

/** What the store of `root` is seeded from: the stories put so far, the refills' states, and `opt.md`'s priority. */
let seeded = new Map<string, Story>();
let states: Record<string, StoryState> = {};
let epics: Record<string, number | null> = {};

/** Writes story `s`'s file in the folder its status belongs in, and seeds the store with it. */
function put(s: Story): void {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, parked: _parked, ...front } = s;
  // A story's optional keys may be undefined, which a file's may not; the writer leaves those out.
  const file = { ...front, done: status === "done" } as StoryFile;
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${s.id}.md`), { force: true });
  if (file.done) {
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, `${s.id}.md`), storyFileText(file));
  } else writeStoryFile(root, file);
  seeded.set(s.id, s);
  seedRoot(root, [...seeded.values()], states, epics);
}

/** A checkout with standing epic `opt.md` (priority `priority`, or none), `stories`, and each refill outcome of `refills`. */
function checkout(stories: Story[], priority: number | null = 9, refills: Record<string, { at: string; written: number; auto: number }> = {}): Backlog {
  cleanup();
  root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-standing-")));
  mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_READY_DIR, "opt.md"), epicText("opt.md", STANDING));
  seeded = new Map();
  states = Object.fromEntries(Object.entries(refills).map(([id, refill]) => [id, { refill }]));
  epics = { "opt.md": priority };
  // Every story is in the store before the first seed, which refuses a state for a story it does not list.
  for (const s of stories) seeded.set(s.id, s);
  seedRoot(root, stories, states, epics);
  for (const s of stories) put(s);
  const backlog = loadBacklog(root);
  backlog.today = "2026-12-05";
  return backlog;
}

/** A done refill story of the old shape, its `epic` naming the standing epic. */
const refill = (id: string): Story => story(id, { kind: "refill", status: "done" });
const reason = (b: Backlog): string | undefined => next(b).passedOver.find((i) => i.name === "opt.md")?.standing?.reason;

describe("backlog-standing: the epic", () => {
  afterEach(cleanup);

  it("reads the Standing line and the Kinds table", () => {
    const text = epicText("opt.md", STANDING);
    assert.deepEqual(epicStanding(text), { stories: 5 });
    assert.equal(epicStanding(epicText("opt.md", "**Priority:** 1")), null);
    const example = "# Epic\n\n**Priority:** 1\n\n## The standing line\n\n```\n**Standing:** stories 5\n```\n";
    assert.equal(epicStanding(example), null, "a Standing line under a heading or in a code block is an example");
    assert.equal(epicStanding(epicText("opt.md", "**Standing:** stories 5, back-off 7")), null, "a Standing line with a back-off does not parse");
    assert.deepEqual(epicKinds(text), [
      { kind: "dead-code", tier: "auto", rules: "No output changes." },
      { kind: "test-speed", tier: "review", rules: "Same tests, same verdicts." },
    ]);
  });

  it("loads a standing epic no story names", () => {
    const b = checkout([]);
    assert.deepEqual(b.epics.get("opt.md")?.standing, { stories: 5 });
  });

  it("builds the refill story's id", () => {
    assert.equal(refillId("opt.md", "2026-12-05"), "opt-refill-2026-12-05");
    assert.equal(refillId("opt", "2026-12-05", ["opt-refill-2026-12-05", "opt-refill-2026-12-05-2"]), "opt-refill-2026-12-05-3");
  });

  it("writes a refill plan that npm run brief's parser reads", () => {
    const text = refillPlanText("opt.md", epicText("opt.md", STANDING), "opt-refill-2026-12-05", "2026-12-05");
    assert.match(text, /^# opt\.md: refill `opt-refill-2026-12-05`\n\n\*\*Status:\*\* READY, 2026-12-05\.\n\n\*\*Epic:\*\* `opt\.md` \(refill\)\n\n## Implementation plan\n\n### Phases\n/);
    assert.doesNotMatch(text, /\{story\}|## Charter|## Refill/);
    const plan = parsePlan(text);
    assert.deepEqual(plan.phases, [{ id: "1", wave: ["R1", "R2"], tail: [] }]);
    assert.deepEqual(
      plan.units.map((u) => [u.id, u.items.length, u.mayEdit]),
      [
        ["R1", 1, ["tmp/scratch/opt-refill-2026-12-05.md"]],
        ["R2", 1, ["docs/backlog/stories/"]],
      ],
    );
    assert.equal(plan.digest?.reserved, "*Reserved:* `AGENTS.md`.");
    assert.throws(() => refillPlanText("x.md", "# x\n", "x-refill", "2026-12-05"), /no `## Refill` section/);
  });

  it("sizes a refill by its plan's units, and gives null for an epic with no refill plan", () => {
    assert.equal(refillUnits("opt.md", epicText("opt.md", STANDING)), 2);
    assert.equal(refillUnits("x.md", "# x\n"), null);
  });
});

describe("backlog-standing: next passes a standing epic over", () => {
  afterEach(cleanup);

  it("passes over an empty standing epic with a priority, names no refill, and writes nothing", () => {
    const b = checkout([]);
    const n = next(b);
    assert.equal(n.story, null);
    assert.equal(reason(b), "standing, nothing ready");
    assert.equal(explainNext(n), ["epic opt.md (p9, standing): passed over, standing, nothing ready", "no story is ready"].join("\n"));
    assert.deepEqual(loadBacklog(root).stories, []);
  });

  it("runs a ready story of a standing epic", () => {
    const b = checkout([story("a")]);
    assert.equal(next(b).story?.id, "a");
    assert.equal(reason(b), undefined);
  });

  it("passes over a standing epic with open stories but none ready, one awaiting review or one blocked", () => {
    const pile = [story("a", { priority: null }), story("b", { priority: null, after: ["a"] }), story("c", { priority: null })];
    const b = checkout(pile);
    assert.equal(next(b).story, null);
    assert.equal(reason(b), "standing, nothing ready");
    assert.equal(next(b).passedOver[0]?.standing?.awaiting, 2);
    assert.equal(explainNext(next(b)).split("\n")[0], "epic opt.md (p9, standing): passed over, standing, nothing ready");
    const blocked = checkout([story("a", { after: ["elsewhere"] }), story("elsewhere", { epic: null, priority: null })]);
    assert.equal(reason(blocked), "standing, nothing ready");
  });

  it("runs a written refill story with a priority while its epic sorts first", () => {
    const written = story("opt-refill-2026-12-05", { ...refillFront("opt"), priority: 2, body: "Refill opt.md.\n\n**Design authority:** none\n" });
    const b = checkout([written], 1);
    const n = next(b);
    assert.equal(n.story?.id, "opt-refill-2026-12-05");
    assert.equal(n.item?.kind, "story");
    assert.equal(reason(b), "standing, nothing ready");
    assert.doesNotMatch(explainNext(n), /refill {2}<- next/);
  });

  it("lists a standing epic with no priority under no priority", () => {
    const b = checkout([], null);
    const n = next(b);
    assert.equal(n.story, null);
    assert.deepEqual(
      n.noPriority.map((i) => i.name),
      ["opt.md"],
    );
    assert.equal(explainNext(n), ["no story is ready", "epic opt.md (no priority, standing): 0 open, not ready yet"].join("\n"));
  });

  it("refuses a new refill in order: not a standing epic, an open refill, no follow-up items", () => {
    const source = "docs/backlog/follow-ups.md";
    checkout([]);
    mkdirSync(join(root, EPICS_REFINING_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_READY_DIR, "plain.md"), epicText("plain.md", "**Depends on:** none"));
    writeFileSync(join(root, EPICS_REFINING_DIR, "early.md"), epicText("early.md", STANDING));
    const load = (): Backlog => loadBacklog(root);
    for (const epic of ["missing.md", "plain.md", "early.md"]) assert.equal(refillRefusal(load(), epic), "not a standing epic", epic);
    assert.equal(refillRefusal(load(), "opt"), null);
    writeFileSync(join(root, EPICS_READY_DIR, "opt.md"), epicText("opt.md", `${STANDING}\n**Source:** \`${source}\``));
    assert.equal(refillRefusal(load(), "opt.md"), "no follow-up items", "a missing Source file holds no items");
    put(story("opt-refill-2026-12-05", refillFront("opt.md")));
    assert.equal(refillRefusal(load(), "opt.md"), "open refill opt-refill-2026-12-05", "an open refill is named before the empty Source");
    writeFileSync(join(root, source), "# Follow-ups\n\n## Items\n\n- 2026-12-05 (`x.md` P1): fix the dead link in `y.md`\n");
    assert.equal(refillRefusal(load(), "opt.md"), "open refill opt-refill-2026-12-05");
    put(story("opt-refill-2026-12-05", { ...refillFront("opt.md"), status: "done" }));
    assert.equal(refillRefusal(load(), "opt.md"), null);
  });

  it("finds the open refill by its standing field, and skips a done one", () => {
    const b = checkout([story("opt-refill-2026-12-01", { ...refillFront("opt"), status: "done" }), story("opt-refill-2026-12-05", refillFront("opt")), story("a")]);
    assert.equal(openRefill(b, "opt")?.id, "opt-refill-2026-12-05");
    assert.deepEqual(
      refillStoriesOf(b, "opt.md").map((s) => s.id),
      ["opt-refill-2026-12-01", "opt-refill-2026-12-05"],
    );
    assert.equal(openRefill(checkout([story("opt-refill-2026-12-01", { ...refillFront("opt"), status: "done" })]), "opt"), null);
  });

  it("reads the last refill's outcome from the newest done refill, old epic field or new standing field", () => {
    const states = { "opt-refill-2026-11-20": { at: "2026-11-20", written: 3, auto: 1 }, "opt-refill-2026-12-02": { at: "2026-12-02", written: 0, auto: 0 } };
    const old = refill("opt-refill-2026-11-20");
    const recent = story("opt-refill-2026-12-02", { ...refillFront("opt"), status: "done" });
    assert.deepEqual(lastRefill(checkout([recent, old], 9, states), "opt"), { id: "opt-refill-2026-12-02", at: "2026-12-02", written: 0, auto: 0 });
    const older = { ...states, "opt-refill-2026-12-02": { at: "2026-11-01", written: 0, auto: 0 } };
    assert.deepEqual(lastRefill(checkout([recent, old], 9, older), "opt"), { id: "opt-refill-2026-11-20", at: "2026-11-20", written: 3, auto: 1 });
    assert.equal(lastRefill(checkout([]), "opt"), null);
  });

  it("builds the writer's refill front matter", () => {
    assert.deepEqual(refillFront("opt"), { status: "todo", epic: null, standing: "opt.md", priority: null, after: [], related: [], size: null, defer_until: null, kind: "refill" });
    assert.equal("cloud" in refillFront("opt"), false);
    assert.deepEqual(refillFileFront("opt", 2), { epic: null, standing: "opt.md", after: [], related: [], size: 2, defer_until: null, kind: "refill" }, "the file's front has no status and no priority");
  });
});

describe("backlog-standing: commits that set a priority by rule", () => {
  it("knows the audit and carryover commits and no other, a refill commit included", () => {
    assert.equal(setsPriorityByRule("refill optimization-refill-2026-12-05: written for optimization.md"), false);
    assert.equal(setsPriorityByRule("audit ledger-foo: passed, priority 0"), true);
    assert.equal(setsPriorityByRule("story-a: planned: 2 phase(s), carryover story written as story-a-rest"), true);
    assert.equal(setsPriorityByRule("story-b: set priority 3"), false);
  });
});
