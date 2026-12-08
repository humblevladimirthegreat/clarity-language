import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import { type Backlog, explainNext, loadBacklog, next, type Story, writeStory, writeStoryState } from "./backlog.ts";
import { epicKinds, epicStanding, refillDue, refillId, refillPlanText, refillStoryFront, setsPriorityByRule } from "./backlog-standing.ts";
import { parsePlan } from "./brief-plan.ts";
import { EPICS_READY_DIR } from "./plan-paths.ts";

let root = mainCheckout("");

function cleanup(): void {
  if (root) rmSync(root, { recursive: true, force: true });
  root = mainCheckout("");
}

const STANDING = "**Standing:** stories 5, back-off 7";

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

/** A checkout with standing epic `opt.md` (priority `priority`, or none), `stories`, and each refill state of `states`. */
function checkout(stories: Story[], priority: number | null = 9, states: Record<string, { at: string; written: number; auto: number }> = {}): Backlog {
  root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-standing-")));
  mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_READY_DIR, "opt.md"), epicText("opt.md", `${priority === null ? "" : `**Priority:** ${priority}\n`}${STANDING}`));
  for (const s of stories) writeStory(root, s);
  for (const [id, refill] of Object.entries(states)) writeStoryState(root, id, { refill });
  const backlog = loadBacklog(root);
  backlog.today = "2026-12-05";
  return backlog;
}

const refill = (id: string, status: Story["status"] = "done"): Story => story(id, { ...refillStoryFront("opt.md"), status });
const reason = (b: Backlog): string | undefined => next(b).passedOver.find((i) => i.name === "opt.md")?.standing?.reason;

describe("backlog-standing: the epic", () => {
  afterEach(cleanup);

  it("reads the Standing line and the Kinds table", () => {
    const text = epicText("opt.md", STANDING);
    assert.deepEqual(epicStanding(text), { stories: 5, backOff: 7 });
    assert.equal(epicStanding(epicText("opt.md", "**Priority:** 1")), null);
    const example = "# Epic\n\n**Priority:** 1\n\n## The standing line\n\n```\n**Standing:** stories 5, back-off 7\n```\n";
    assert.equal(epicStanding(example), null, "a Standing line under a heading or in a code block is an example");
    assert.deepEqual(epicKinds(text), [
      { kind: "dead-code", tier: "auto", rules: "No output changes." },
      { kind: "test-speed", tier: "review", rules: "Same tests, same verdicts." },
    ]);
  });

  it("loads a standing epic no story names", () => {
    const b = checkout([]);
    assert.deepEqual(b.epics.get("opt.md")?.standing, { stories: 5, backOff: 7 });
  });

  it("builds the refill story's id and frontmatter", () => {
    assert.equal(refillId("opt.md", "2026-12-05"), "opt-refill-2026-12-05");
    assert.equal(refillId("opt", "2026-12-05", ["opt-refill-2026-12-05", "opt-refill-2026-12-05-2"]), "opt-refill-2026-12-05-3");
    assert.deepEqual(refillStoryFront("opt"), { status: "todo", epic: "opt.md", priority: 0, after: [], related: [], size: 1, defer_until: null, kind: "refill" });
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
});

describe("backlog-standing: the trigger", () => {
  afterEach(cleanup);

  it("refills an empty standing epic with a priority, and writes nothing", () => {
    const b = checkout([]);
    const n = next(b);
    assert.equal(n.story, null);
    assert.deepEqual(n.refill, { epic: "opt.md", id: "opt-refill-2026-12-05" });
    assert.equal(explainNext(n), ["epic opt.md (p9, standing): 0 ready, 0 awaiting review", "  opt-refill-2026-12-05            refill  <- next"].join("\n"));
    assert.deepEqual(loadBacklog(root).stories, []);
  });

  it("runs a ready story of a standing epic before any refill", () => {
    const b = checkout([story("a")]);
    const n = next(b);
    assert.equal(n.story?.id, "a");
    assert.equal(n.refill, null);
  });

  it("passes over a standing epic with an open refill", () => {
    const b = checkout([refill("opt-refill-2026-12-04", "running")]);
    assert.equal(next(b).refill, null);
    assert.equal(reason(b), "refill opt-refill-2026-12-04 open (running)");
  });

  it("passes over a standing epic with any open story, one awaiting review or one blocked", () => {
    const pile = [story("a", { priority: null }), story("b", { priority: null, after: ["a"] }), story("c", { priority: null })];
    const b = checkout(pile);
    assert.equal(next(b).refill, null);
    assert.equal(reason(b), "3 open stories (2 awaiting review)");
    assert.equal(explainNext(next(b)).split("\n")[0], "epic opt.md (p9, standing): passed over, 3 open stories (2 awaiting review)");
    const blocked = checkout([story("a", { after: ["elsewhere"] }), story("elsewhere", { epic: null })]);
    assert.equal(next(blocked).refill, null);
    assert.equal(reason(blocked), "1 open story (0 awaiting review)");
    const done = checkout([story("a", { status: "done" })]);
    assert.equal(next(done).refill?.epic, "opt.md");
  });

  it("passes over a standing epic within its back-off after an empty refill", () => {
    const b = checkout([refill("opt-refill-2026-12-01")], 9, { "opt-refill-2026-12-01": { at: "2026-12-01", written: 0, auto: 0 } });
    assert.equal(reason(b), "back-off until 2026-12-08 (empty refill)");
    b.today = "2026-12-08";
    assert.equal(next(b).refill?.epic, "opt.md");
  });

  it("passes over a standing epic whose Source file has no items, and refills it once an item is there", () => {
    const source = "docs/backlog/follow-ups.md";
    checkout([]);
    writeFileSync(join(root, EPICS_READY_DIR, "opt.md"), epicText("opt.md", `**Priority:** 9\n${STANDING}\n**Source:** \`${source}\``));
    const load = (): Backlog => Object.assign(loadBacklog(root), { today: "2026-12-05" });
    assert.equal(load().epics.get("opt.md")!.standing!.source, source);
    assert.equal(reason(load()), `no items in ${source}`, "a missing file holds no items");
    writeFileSync(join(root, source), "# Follow-ups\n\nHow to add one.\n\n- an example outside the section\n\n## Items\n\n");
    assert.equal(reason(load()), `no items in ${source}`);
    writeFileSync(join(root, source), "# Follow-ups\n\n## Items\n\n- 2026-12-05 (`x.md` P1): fix the dead link in `y.md`\n");
    assert.equal(next(load()).refill?.epic, "opt.md");
  });

  it("keeps the back-off flat after two empty refills in a row, and sets 2 days after a refill that wrote a story", () => {
    const states = {
      "opt-refill-2026-11-01": { at: "2026-11-01", written: 3, auto: 1 },
      "opt-refill-2026-11-20": { at: "2026-11-20", written: 0, auto: 0 },
      "opt-refill-2026-12-01": { at: "2026-12-01", written: 0, auto: 0 },
    };
    const b = checkout(Object.keys(states).map((id) => refill(id)), 9, states);
    assert.deepEqual(refillDue(b, "opt.md", b.epics.get("opt.md")!.standing!), { due: false, awaiting: 0, reason: "back-off until 2026-12-08 (empty refill)" });
    assert.equal(explainNext(next(b)).split("\n")[0], "epic opt.md (p9, standing): passed over, back-off until 2026-12-08 (empty refill)");
    const wrote = checkout([refill("opt-refill-2026-12-04")], 9, { "opt-refill-2026-12-04": { at: "2026-12-04", written: 2, auto: 1 } });
    assert.equal(reason(wrote), "back-off until 2026-12-06 (refill wrote stories)");
    wrote.today = "2026-12-06";
    assert.equal(next(wrote).refill?.epic, "opt.md");
  });

  it("lists a standing epic with no priority under no priority, and never refills it", () => {
    const b = checkout([], null);
    const n = next(b);
    assert.equal(n.refill, null);
    assert.deepEqual(
      n.noPriority.map((i) => i.name),
      ["opt.md"],
    );
    assert.equal(explainNext(n), ["no story is ready", "epic opt.md (no priority, standing): 0 open, not ready yet"].join("\n"));
  });
});

describe("backlog-standing: commits that set a priority by rule", () => {
  it("knows the refill, audit and carryover commits and no other", () => {
    assert.equal(setsPriorityByRule("refill optimization-refill-2026-12-05: written for optimization.md"), true);
    assert.equal(setsPriorityByRule("audit ledger-foo: passed, priority 0"), true);
    assert.equal(setsPriorityByRule("story-a: planned: 2 phase(s), carryover story written as story-a-rest"), true);
    assert.equal(setsPriorityByRule("story-b: set priority 3"), false);
  });
});
