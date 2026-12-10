import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  BriefError,
  briefText,
  checksWarnings,
  citedSections,
  DEFAULT_RESERVED,
  jobsFor,
  largeAdvice,
  linkedSections,
  main,
  planSource,
  sourceCites,
  reservedLines,
  storeAdvice,
  splitShape,
  stubFiles,
  TURN_CAP,
  unitSize,
  unitWarnings,
} from "./brief.ts";
import { findPhase, parsePlan, type PlanUnit } from "./lib/brief-plan.ts";
import { NO_PROCEDURE, PROCEDURE_LIMIT_TOKENS, PROCEDURE_OPENER } from "./lib/brief-procedure.ts";
import { BRIEF_RULES, briefRules, editPaths, runScripts, type RuleContext } from "./lib/brief-rules.ts";
import { EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR } from "./lib/plan-paths.ts";
import { unitPaths } from "./unit-worktree.ts";

const PHASED = `# A plan

## Design

### The widget
<a id="widget"></a>

The widget does one thing.

#### Its flag

It takes \`--flag\`.

### Other

Not linked.

## Implementation plan

### Phases

- **Phase 1, the widget.** Wave: A1, A2 (only when asked), A3. After the merge, O1 (*orchestrator*). Tail: S1, the style gate.
- **P2, the rest.** Wave: B1.
- **Phase 3, no workers.** No wave: O2 (*orchestrator*) does it.

### Units

**A1 The widget.**
Agent \`worker\`, \`model: opus\`, effort \`high\`. Procedure [conducting.md](../../meta/procedures/conducting.md#running-with-subagents) (*Running with subagents*, step 2) and [code-layout.md](../../meta/code-layout.md#browser-entries).
Build [the widget](#the-widget), and see [its flag](#its-flag) and [the note](#note).
(1) The parser.
(2) The CLI.
(3) The test.
**May edit:** \`src/widget.ts\` (new), \`src/widget.test.ts\`, \`docs/backlog/x.md\`.

**A2 Docs.**
Agent \`worker\`, effort \`high\`.
Write the page.
**May edit:** \`docs/grammar/widget.md\`, \`src/widget.ts\` (that line only).

**A3 Research.**
Agent \`worker\`, \`model: opus\`.
Look around.

**O1 Merge** (*orchestrator*).
**May edit:** \`AGENTS.md\`.

**S1 Style gate.**
Agent \`style-editor\`, \`model: fable\`, effort \`high\`. No procedure.
**May edit:** the changed sections.

**B1 Later.**
Agent \`worker\`, \`model: sonnet\`, effort \`low\`.
1. One thing.
**May edit:** none.

### Rule digest (pasted into every brief)

> - Read \`AGENTS.md\` first.
> - Reserved (the orchestrator's): \`AGENTS.md\`, this proposal, and every file on another wave unit's list.
> - Report: **done**, **left**.

<a id="note"></a>**A note.** It says one thing.

More of the note.

<a id="other-note"></a>**Another.**
`;

const NO_WAVE = `# Small plan

## Implementation plan

### Phases

- **One session.** Everything at once.

### Units

**U1 First.**
Agent \`worker\`, \`model: opus\`, effort \`high\`.
**May edit:** \`a.ts\`.

**U2 Second.**
Agent \`worker\`, \`model: opus\`, effort \`high\`.
**May edit:** \`b.ts\`.

**O1 Close** (*orchestrator*).
**May edit:** \`AGENTS.md\`.

### Rule digest

> - Do the work.
`;

const unit = (id: string, over: Partial<PlanUnit> = {}): PlanUnit => ({
  id,
  paragraph: `**${id} X.**`,
  agentLine: "Agent `worker`, `model: opus`, effort `high`.",
  items: [],
  mayEdit: [],
  conductor: false,
  ...over,
});

const ruleText = (id: string): string => BRIEF_RULES.find((rule) => rule.id === id)!.text;

describe("parsePlan", () => {
  const plan = parsePlan(PHASED);

  it("reads phases with their wave and tail, dropping parentheticals and non-IDs", () => {
    assert.deepEqual(plan.phases, [
      { id: "1", wave: ["A1", "A2", "A3"], tail: ["S1"] },
      { id: "2", wave: ["B1"], tail: [] },
      { id: "3", wave: [], tail: [], noWave: true },
    ]);
    assert.equal(plan.hasWaveLine, true);
    assert.equal(findPhase(plan, "P1")?.id, "1");
    assert.equal(findPhase(plan, "2")?.id, "2");
    assert.equal(findPhase(plan, "4"), undefined);
  });

  it("reads units: agent line, items, May edit list, conductor mark", () => {
    const a1 = plan.units.find((u) => u.id === "A1")!;
    assert.match(a1.agentLine, /^Agent `worker`/);
    assert.equal(a1.items.length, 3);
    assert.deepEqual(a1.mayEdit, ["src/widget.ts", "src/widget.test.ts", "docs/backlog/x.md"]);
    assert.equal(plan.units.find((u) => u.id === "A3")!.mayEdit, null);
    assert.deepEqual(plan.units.find((u) => u.id === "B1")!.mayEdit, []);
    assert.deepEqual(plan.units.find((u) => u.id === "B1")!.items, ["1. One thing."]);
    assert.equal(plan.units.find((u) => u.id === "O1")!.conductor, true);
    assert.equal(a1.paragraph.split("\n")[0], "**A1 The widget.**");
  });

  it("reads the digest blockquote and its Reserved line", () => {
    assert.match(plan.digest!.text, /^> - Read `AGENTS.md` first\.\n/);
    assert.match(plan.digest!.text, /\*\*done\*\*, \*\*left\*\*\.$/);
    assert.match(plan.digest!.reserved!, /^Reserved \(the orchestrator's\): `AGENTS.md`/);
  });

  it("keeps a wrapped Reserved entry whole, fenced or in a blockquote", () => {
    const fenced = [
      "### Rule digest",
      "",
      "```",
      "- Read AGENTS.md first.",
      "- Reserved (the orchestrator's): AGENTS.md, .claude/, data/,",
      "  design-decisions.md, the round-trip",
      "  ratchet, this proposal, and every file on another",
      "  wave unit's list.",
      "- **Report:** done.",
      "```",
      "",
    ].join("\n");
    const quoted = fenced.replace("```\n", "").replace(/\n```\n/, "\n").replace(/^(- |  )/gm, "> $1");
    for (const text of [fenced, quoted]) {
      const wrapped = parsePlan(text);
      assert.equal(
        wrapped.digest!.reserved,
        "Reserved (the orchestrator's): AGENTS.md, .claude/, data/, design-decisions.md, the round-trip ratchet, this proposal, and every file on another wave unit's list.",
      );
      assert.deepEqual(reservedLines(wrapped, unit("W1"), [], "docs/plans/active/w.md").slice(2), [
        "- from the plan's digest: AGENTS.md, .claude/, data/, design-decisions.md, the round-trip ratchet, this proposal, and every file on another wave unit's list.",
        "- this proposal is `docs/plans/active/w.md`",
      ]);
    }
  });

  it("reads the new words beside the old: Units:, Tail:, then the tail, no units, *conductor*", () => {
    const text = [
      "### Phases",
      "",
      "- **Phase 1, the widget.** Units: A1, A2. Tail: S1.",
      "- **Phase 2, the rest.** units: B1, then the tail S2.",
      "- **Phase 3, no workers.** No units: C1 (*conductor*) does it.",
      "",
      "### Units",
      "",
      "**C1 Close** (*conductor*).",
      "Commit.",
      "",
      "**A1 One.**",
      "Agent `worker`, `model: opus`, effort `high`.",
      "",
    ].join("\n");
    const parsed = parsePlan(text);
    assert.deepEqual(parsed.phases, [
      { id: "1", wave: ["A1", "A2"], tail: ["S1"] },
      { id: "2", wave: ["B1"], tail: ["S2"] },
      { id: "3", wave: [], tail: [], noWave: true },
    ]);
    assert.deepEqual(jobsFor(parsed, "3", []), []);
    assert.equal(parsed.units.find((u) => u.id === "C1")!.conductor, true);
    assert.equal(parsed.units.find((u) => u.id === "A1")!.conductor, false);
    const small = parsePlan(text.replace(/### Phases[^]*?### Units/, "### Units"));
    assert.deepEqual(small.phases, [{ id: "1", wave: ["A1"], tail: [] }]);
  });

  it("gives a plan with no wave line one wave of every unit not marked conductor", () => {
    const small = parsePlan(NO_WAVE);
    assert.equal(small.hasWaveLine, false);
    assert.deepEqual(small.phases, [{ id: "1", wave: ["U1", "U2"], tail: [] }]);
    assert.deepEqual(
      jobsFor(small, "P1", []).map((j) => [j.unit.id, j.tail]),
      [
        ["U1", false],
        ["U2", false],
      ],
    );
    assert.equal(small.digest!.reserved, null);
  });

  it("refuses a phase whose wave line names no units, unless it says no wave or no units", () => {
    const text = [
      "### Phases",
      "",
      "- **Phase 1, the widget.** Units: A1.",
      "- **Phase 2, the fixes.** Wave: one fix unit per area.",
      "",
      "### Units",
      "",
      "**A1 One.**",
      "Agent `worker`, `model: opus`, effort `high`.",
      "",
    ].join("\n");
    const parsed = parsePlan(text);
    assert.throws(() => jobsFor(parsed, "2", []), (error: Error) => error instanceof BriefError && /^phase 2: no units in its wave line/.test(error.message));
    assert.deepEqual(jobsFor(plan, "3", []), []);
  });

  it("reads past a units: line that names no unit to the bullet's wave", () => {
    const nested = parsePlan(["### Phases", "", "- **Phase 1, two units (wave: A1, A2).** Text.", "  The units: each edits one file.", ""].join("\n"));
    assert.deepEqual(nested.phases, [{ id: "1", wave: ["A1", "A2"], tail: [] }]);
    const first = parsePlan(["### Phases", "", "- **Phase 1, one unit.** Units: B1. The units: below.", ""].join("\n"));
    assert.deepEqual(first.phases, [{ id: "1", wave: ["B1"], tail: [] }]);
  });
});

describe("linked sections", () => {
  const plan = parsePlan(PHASED);
  const a1 = plan.units.find((u) => u.id === "A1")!;
  const { sections, missing } = linkedSections(PHASED, a1);

  it("resolves a heading to the next heading of the same or a higher level, keeping subheadings below it", () => {
    const widget = sections.find((s) => s.id === "the-widget")!;
    assert.equal(widget.heading, "The widget");
    assert.match(widget.text, /The widget does one thing\.\n\n#### Its flag\n\nIt takes `--flag`\.$/);
    assert.doesNotMatch(widget.text, /Not linked/);
  });

  it("drops a section inside one already linked", () => {
    assert.deepEqual(
      sections.map((s) => s.id),
      ["the-widget", "note"],
    );
    assert.deepEqual(missing, []);
  });

  it("resolves an <a id> that opens a paragraph, to the next <a id> or heading", () => {
    const note = sections.find((s) => s.id === "note")!;
    assert.equal(note.text, "**A note.** It says one thing.\n\nMore of the note.");
  });

  it("reports an id that names nothing", () => {
    const lost = unit("Z1", { paragraph: "**Z1 Lost.** See [nowhere](#nowhere)." });
    assert.deepEqual(linkedSections(PHASED, lost).missing, ["nowhere"]);
  });
});

describe("warnings", () => {
  const plan = parsePlan(PHASED);
  const wave = jobsFor(plan, "1", [])
    .filter((j) => !j.tail)
    .map((j) => j.unit);
  const get = (id: string): PlanUnit => plan.units.find((u) => u.id === id)!;

  const split = (u: PlanUnit): boolean => splitShape(unitSize(u));

  it("split shape: more than two items and more than one file outside the editor notes, never a warning", () => {
    assert.ok(split(get("A1")));
    assert.ok(!unitWarnings(get("A1"), []).includes("split"));
    const two = unit("X1", { items: ["(1) a", "(2) b", "(3) c"], mayEdit: ["a.ts", "docs/backlog/p.md"] });
    assert.ok(!split(two));
    const notes = unit("X2", { items: ["(1) a", "(2) b", "(3) c"], mayEdit: ["a.ts", "docs/meta/m.md", "docs/plans/p.md"] });
    assert.ok(!split(notes));
  });

  it("split shape: two reproduction lines and more than five files outside docs/backlog/", () => {
    const paragraph = "**S4 Two rows.**\n(1) row B: `npm run realize -- view 'x'` → gap\n(2) row C: `npm run realize -- view 'y'` → gap";
    const six = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "src/realize/f.ts"];
    assert.ok(split(unit("S4", { paragraph, mayEdit: six })));
    assert.deepEqual(unitSize(unit("S4", { paragraph, mayEdit: six })), { items: 0, files: 6, reproductions: 2 });
    assert.ok(!split(unit("S5", { paragraph, mayEdit: six.slice(1) })));
    const english = "**S6 Two items.**\n(1) English → Ageben items: the greetings\n(2) English → Ageben items: the farewells";
    assert.ok(!split(unit("S6", { paragraph: english, mayEdit: six })));
    const one = "**S1 One row.**\n(1) row A: `npm run realize -- view 'x'` → gap\n(2) its test";
    assert.ok(!split(unit("S1", { paragraph: one, mayEdit: six })));
  });

  it("large: more than 15 files outside the editor notes", () => {
    const files = (n: number): string[] => Array.from({ length: n }, (_, i) => `scripts/f${i}.ts`);
    assert.ok(unitWarnings(unit("L1", { mayEdit: files(16) }), []).includes("large"));
    assert.ok(!unitWarnings(unit("L2", { mayEdit: files(15) }), []).includes("large"));
    const notes = unit("L3", { mayEdit: [...files(15), "docs/meta/m.md", "docs/plans/p.md"] });
    assert.ok(!unitWarnings(notes, []).includes("large"));
  });

  it("large: the advice line names the unit, its file count and the three answers", () => {
    const files = Array.from({ length: 26 }, (_, i) => `scripts/f${i}.ts`);
    assert.equal(
      largeAdvice(unit("R1", { mayEdit: [...files, "docs/plans/p.md"] })),
      "R1: 26 files on May edit. Units this wide have needed a second worker. Split it into units that share no file, " +
        "or move its tests to a unit of the next wave, or say on its line why one worker finishes it.",
    );
  });

  it("survey: items that each read different code, none of it on the May edit line", () => {
    const survey = unit("S3", {
      items: [
        "(1) The binding checks in `src/parse/enforce-binding.ts` and `src/parse/enforce-rows.ts:40`.",
        "(2) The word rules in `src/parse/word.ts#wordRules`.",
        "(3) The sets in `src/grammar/sets.generated.ts`.",
        "(4) The tables `scripts/realizer-tables.ts --write` writes.",
      ],
      mayEdit: ["tmp/state/close-tables/worklist.md"],
    });
    assert.deepEqual(unitWarnings(survey, []), ["survey"]);
    const dependent = unit("F1", {
      items: ["(1) The rejection ids in `src/parse/word.ts`.", "(2) Their messages, also in `src/parse/word.ts`."],
      mayEdit: ["tmp/state/word-rejection-ids/worklist.md"],
    });
    assert.deepEqual(unitWarnings(dependent, []), []);
    const code = unit("C1", {
      items: ["(1) A warning in `scripts/brief.ts`.", "(2) Its test in `scripts/brief.test.ts`."],
      mayEdit: ["scripts/brief.ts", "scripts/brief.test.ts"],
    });
    assert.deepEqual(unitWarnings(code, []), []);
  });

  it("realize: a reader or solver path with no src/realize/ path", () => {
    for (const file of ["src/interpret/reading.ts", "src/interpret/translate-or.ts", "src/grammar/joins/or.ts", "src/interpret/"]) {
      assert.deepEqual(unitWarnings(unit("R1", { mayEdit: [file] }), []), ["realize"], file);
      assert.deepEqual(unitWarnings(unit("R2", { mayEdit: [file, "src/realize/joins.ts"] }), []), [], file);
    }
    assert.deepEqual(unitWarnings(unit("R3", { mayEdit: ["src/interpret/solve.ts", "src/parse/"] }), []), []);
  });

  it("store: the backlog schemas with no store version file", () => {
    const schemas = "scripts/lib/backlog-schemas.ts";
    assert.deepEqual(unitWarnings(unit("S1", { mayEdit: [schemas] }), []), ["store"]);
    assert.deepEqual(unitWarnings(unit("S2", { mayEdit: [schemas, "scripts/lib/backlog-store-version.json"] }), []), []);
    assert.deepEqual(unitWarnings(unit("S3", { mayEdit: ["scripts/lib/backlog-schemas.ts", "scripts/lib/"] }), []), []);
    assert.deepEqual(unitWarnings(unit("S4", { mayEdit: ["scripts/lib/backlog-record.ts"] }), []), []);
    assert.match(storeAdvice(unit("S1", { mayEdit: [] })), /^S1: a schema change raises the store version .*backlog-store-version\.json/);
  });

  it("shared: a file on two wave units' lists", () => {
    assert.deepEqual(
      unitWarnings(get("A1"), wave).filter((w) => w.startsWith("shared")),
      ["shared src/widget.ts (A2)"],
    );
    const dir = unit("D1", { mayEdit: ["src/"] });
    assert.deepEqual(unitWarnings(dir, [dir, get("A1")]), [
      "shared src/ (A1)",
    ]);
  });

  it("shape: no May edit line, or an agent line without model or effort", () => {
    assert.deepEqual(unitWarnings(get("A3"), []), ["shape: no May edit line", "shape: agent line without effort"]);
    assert.deepEqual(unitWarnings(get("A2"), []), ["shape: agent line without model"]);
    assert.deepEqual(unitWarnings(get("B1"), []), []);
  });

  it("shape: an item that tells the worker to commit, unless the unit is the conductor's", () => {
    const tells = unit("K1", { paragraph: "**K1 Save.**\n(1) Write the file. Commit the file alone." });
    assert.deepEqual(unitWarnings(tells, []), ["shape: an item tells the worker to commit"]);
    assert.deepEqual(unitWarnings(unit("K2", { paragraph: "**K2 Save.**\n(1) Commit the file." }), []), ["shape: an item tells the worker to commit"]);
    assert.deepEqual(unitWarnings(unit("K3", { paragraph: "**K3 Save.**\n(1) Write the file; the conductor commits it." }), []), []);
    assert.deepEqual(unitWarnings(unit("K4", { paragraph: "**K4 Save.**\n(1) List the files. Commits name them." }), []), []);
    assert.deepEqual(unitWarnings({ ...tells, conductor: true }, []), []);
  });
  it("checks: round-trip --check after --lower, or npm test -- before the full verify, in one Checks step", () => {
    const withChecks = (steps: string): string => `# A plan\n\n## Implementation plan\n\n### Checks\n\n${steps}\n\n### Commits\n\nOne per unit.\n`;
    const repeats = withChecks(
      [
        "- **Each unit:** its tests, `npm run round-trip -- --check`, `npm run round-trip -- --variants --check` and `npm run verify -- --changed`, per its items.",
        "- **After each phase's merge** (the conductor):",
        "  2. `npm run round-trip -- --lower`, then `npm run round-trip -- --variants --lower`, then `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`: both pass. Commit the ratchet files alone.",
        "  3. `npm test -- src/realize` (the story's proof: it holds the phase's realizer cases).",
        "  4. One full `npm run verify -- --allow-generate` against the phase's baseline; it runs the build (the `docs/grammar/` edits) and the tests.",
      ].join("\n"),
    );
    assert.deepEqual(checksWarnings(repeats), [
      "checks: round-trip --check after --lower, which makes the same comparison (conducting.md#commits, step 3)",
      "checks: round-trip --variants --check after --variants --lower, which makes the same comparison (conducting.md#commits, step 3)",
      "checks: npm test -- before the full verify, whose test job runs it (conducting.md#commits, step 6)",
    ]);
    const clean = withChecks(
      [
        "- **Each unit:** `npm test -- src/realize`, `npm run round-trip -- --check` and `npm run verify -- --changed`.",
        "- **After each phase's merge:** `npm run round-trip -- --lower`, then `npm run verify -- --allow-generate`, and `npm test -- src/realize` only to rerun a failure.",
      ].join("\n"),
    );
    assert.deepEqual(checksWarnings(clean), []);
    assert.deepEqual(checksWarnings(PHASED), []);
  });
});

describe("the brief's parts", () => {
  const plan = parsePlan(PHASED);
  const jobs = jobsFor(plan, "P1", []);
  const a1 = jobs.find((j) => j.unit.id === "A1")!;

  it("briefs the wave, then the tail", () => {
    assert.deepEqual(
      jobs.map((j) => [j.unit.id, j.tail]),
      [
        ["A1", false],
        ["A2", false],
        ["A3", false],
        ["S1", true],
      ],
    );
    assert.deepEqual(
      jobsFor(plan, null, ["B1"]).map((j) => j.wave.map((u) => u.id)),
      [["B1"]],
    );
  });

  it("Reserved: the other wave units' files, the digest's line and the plan's path", () => {
    const lines = reservedLines(plan, a1.unit, a1.wave, "docs/plans/active/a.md");
    assert.deepEqual(lines.slice(2), [
      "- the other wave units' files: `docs/grammar/widget.md`, `src/widget.ts`",
      "- from the plan's digest: `AGENTS.md`, this proposal, and every file on another wave unit's list.",
      "- this proposal is `docs/plans/active/a.md`",
    ]);
    const small = parsePlan(NO_WAVE);
    const u1 = jobsFor(small, "1", [])[0]!;
    assert.deepEqual(reservedLines(small, u1.unit, u1.wave, "p.md").slice(2), [
      "- the other wave units' files: `b.ts`",
      `- the registry files: ${DEFAULT_RESERVED}`,
    ]);
  });

  it("puts the parts in order, with no worktree for a tail unit", () => {
    const text = briefText({
      planName: "a",
      planPath: "docs/plans/active/a.md",
      openDecisionsLine: 12,
      unit: a1.unit,
      worktree: "/wt/A1",
      stubs: ["/wt/A1/src/widget.ts"],
      linked: linkedSections(PHASED, a1.unit).sections,
      cited: { kind: "epic", sections: [{ id: "cited", heading: "Cited", text: "From the epic.", start: 0, end: 1 }] },
      procedure: ["- proc"],
      reserved: ["You may not edit these files:"],
      digest: plan.digest!.text,
      checks: null,
      notes: "Probe said yes.\n",
    });
    const order = [
      "# Brief: A1, a",
      "Read `/wt/A1/src/widget.ts` now, before anything else.",
      `\n${ruleText("stub")}\n`,
      "\n\nThe plan: `docs/plans/active/a.md`; its Open decisions start at line 12.\n\n",
      "## Worktree",
      "every Read, Edit and Write path starts `/wt/A1/`",
      "## Your unit (from the plan)",
      "## Linked sections",
      "### The widget",
      "## Epic sections\n\n### Cited\n\nFrom the epic.",
      "## Procedure",
      "## Reserved",
      `## Turn cap\n\n${TURN_CAP}`,
      "\n## Rule digest\n",
      `\n## Rules for this unit\n\n- ${ruleText("npm-test-file")}\n`,
      "## Conductor notes\n\nProbe said yes.\n",
    ].map((part) => text.indexOf(part));
    assert.ok(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1]!)), String(order));
    const tail = briefText({
      planName: "a",
      planPath: "p.md",
      openDecisionsLine: null,
      unit: a1.unit,
      worktree: null,
      stubs: [],
      linked: [],
      procedure: [],
      reserved: [],
      digest: null,
      checks: null,
      notes: null,
    });
    assert.doesNotMatch(tail, /## Worktree|## Linked sections|## (Epic|Story) sections|## Conductor notes|Read `/);
    assert.ok(!tail.includes(ruleText("stub")));
    assert.match(tail, /^# Brief: A1, a\n\nThe plan: `p\.md`\.\n\n## Your unit/);
  });

  it("names the plan's Open decisions heading line", () => {
    assert.equal(plan.openDecisionsLine, null);
    assert.equal(parsePlan("# P\n\nIntro.\n\n## Open decisions\n\n1. One.\n").openDecisionsLine, 5);
  });
});

describe("the Procedure part", () => {
  const THINGS = [
    "# Things",
    "",
    "| Task | When |",
    "|------|------|",
    "| `write` | You write a thing. |",
    "| `sort` | You sort things. |",
    "",
    "## Steps",
    "",
    "Always do this.",
    "",
    "## Writing",
    '<a id="write-it"></a>',
    "<!-- when: task=write; edits=src/things/** -->",
    "",
    "How to write.",
    "",
    "### Fields",
    "",
    "Field rules.",
    "",
    "## Sorting",
    "<!-- when: task=sort; runs=sorter -->",
    "",
    "How to sort.",
    "",
  ].join("\n");
  const PLAIN = "# Plain\n\n## One\n\nText.\n\n## Two\n\nMore.\n";
  const BIG = `# Big\n\n## Short\n\nA few words.\n\n## Long\n<!-- when: edits=src/big.ts -->\n\n${"Many words of one rule. ".repeat(800)}\n`;
  /** `lib/*` matches the folder `lib/sub` and no file under it; `lib/sub/*` matches the files. */
  const FOLDERS = "# Folders\n\n## Own\n<!-- when: edits=lib/* -->\n\nThe folder's own path.\n\n## Files\n<!-- when: edits=lib/sub/* -->\n\nThe files under it.\n";
  /** The files the fixture checkout tracks beside the plan and the pages. */
  const TRACKED = ["src/things/one.ts", "lib/sub/file.ts"];
  const THINGS_FILE = "docs/meta/procedures/things.md";
  const PLAIN_FILE = "docs/meta/plain.md";
  const agentLines: Record<string, string> = {
    T1: "Procedure: `things write`.",
    T2: "Procedure: `plain#two`; [writing](docs/meta/procedures/things.md#write-it) (*Writing*).",
    T3: "Procedure: `things.md` (*Steps*) and `plain.md`.",
    T4: "No procedure.",
    T5: "Procedure: `things wash`; `things#nowhere`; `docs/meta/gone.md sort`.",
    T6: "Procedure: `big#long`.",
    T7: "No procedure.",
    T8: "No procedure.",
    T9: "Procedure: `things write`; `things#sorting`.",
    T10: "No procedure.",
    T11: "Procedure: `plain#two`.",
  };
  /** What the matching units edit and run; any other unit may edit `src/<ID>.ts` and has no item. */
  const matching: Record<string, { item?: string; mayEdit: string[] }> = {
    T7: { mayEdit: ["src/things/one.ts"] },
    T8: { item: "Sort them, then `npm run -s sorter -- --check`.", mayEdit: ["src/T8.ts"] },
    T9: { item: "Write one, then `npm run sorter`.", mayEdit: ["src/things/two.ts"] },
    T10: { mayEdit: ["src/big.ts"] },
    T11: { mayEdit: ["lib/sub/", "src/things"] },
  };
  const PLAN = [
    "# Procedure plan",
    "",
    "## Implementation plan",
    "",
    "### Phases",
    "",
    `- **P1, all of it.** Wave: ${Object.keys(agentLines).join(", ")}.`,
    "",
    "### Units",
    "",
    ...Object.entries(agentLines).flatMap(([id, line]) => [
      `**${id} A unit.**`,
      `Agent \`worker\`, \`model: opus\`, effort \`high\`. ${line}`,
      ...(matching[id]?.item ? [`(1) ${matching[id].item}`] : []),
      `**May edit:** ${(matching[id]?.mayEdit ?? [`src/${id}.ts`]).map((path) => `\`${path}\``).join(", ")}.`,
      "",
    ]),
  ].join("\n");

  /** Briefs the units in a temporary checkout that tracks the plan, the pages and `TRACKED`: each brief's *Procedure* part, the summary lines and stderr. */
  const briefs = (t: TestContext, ids: string[], write = true): { parts: string[][]; out: string[]; err: string[] } => {
    const root = mkdtempSync(join(tmpdir(), "brief-procedure-"));
    try {
      spawnSync("git", ["init", "--quiet", "-b", "main"], { cwd: root });
      const files = { "plan.md": PLAN, [THINGS_FILE]: THINGS, [PLAIN_FILE]: PLAIN, "docs/meta/big.md": BIG, "docs/meta/folders.md": FOLDERS };
      for (const [file, text] of [...Object.entries(files), ...TRACKED.map((file) => [file, ""] as const)]) {
        mkdirSync(join(root, file, ".."), { recursive: true });
        writeFileSync(join(root, file), text);
      }
      spawnSync("git", ["add", "--all"], { cwd: root });
      const out: string[] = [];
      const err: string[] = [];
      const printed: string[] = [];
      t.mock.method(console, "log", (line: string) => out.push(line));
      t.mock.method(console, "error", (line: string) => err.push(line));
      t.mock.method(process.stdout, "write", (text: string) => (printed.push(text), true));
      assert.equal(main(["plan.md", ...ids, ...(write ? ["--write", "out"] : [])], root), 0);
      t.mock.restoreAll();
      const texts = write ? ids.map((id) => readFileSync(join(root, "out", `brief-${id}.md`), "utf8")) : printed;
      const parts = texts.map((text) => text.slice(text.indexOf("\n## Procedure\n\n") + 15, text.indexOf("\n\n## Reserved\n")).split("\n"));
      return { parts, out, err };
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  it("puts a page's core and the sections of a task its agent line cites into the brief", (t) => {
    const { parts, out } = briefs(t, ["T1"]);
    assert.equal(parts[0]![0], PROCEDURE_OPENER);
    assert.match(parts[0]![2]!, /^docs\/meta\/procedures\/things\.md: the core and write, ~\d+t of ~\d+t$/);
    assert.deepEqual(parts[0]!.filter((line) => line.startsWith("#")), ["### Things", "### Steps", "### Writing", "#### Fields"]);
    assert.ok(parts[0]!.includes("How to write.") && !parts[0]!.includes("How to sort.") && !parts[0]!.some((line) => line.includes("when:")));
    assert.match(out[0]!, /^out\/brief-T1\.md \d+ lines$/);
  });

  it("puts a section cited by id into the brief, as a span or as a link with an anchor, one block a page", (t) => {
    const { parts, out } = briefs(t, ["T2"]);
    const heads = parts[0]!.filter((line) => / of ~\d+t$/.test(line));
    assert.equal(heads.length, 2);
    assert.match(heads[0]!, /^docs\/meta\/plain\.md: #two, ~/);
    assert.match(heads[1]!, /^docs\/meta\/procedures\/things\.md: #write-it, ~/);
    assert.deepEqual(parts[0]!.filter((line) => line.startsWith("#")), ["### Two", "### Writing", "#### Fields"]);
    assert.match(out[0]!, /^out\/brief-T2\.md \d+ lines$/);
  });

  it("closes each block, and so the part, with the page's left-out list", (t) => {
    const { parts } = briefs(t, ["T1", "T2"]);
    assert.match(parts[0]!.at(-2)!, /^docs\/meta\/procedures\/things\.md: 1 section left out, ~\d+t; read one with `npm run -s procedure -- things#ID`$/);
    assert.match(parts[0]!.at(-1)!, /^  Sorting  #sorting  ~\d+t$/);
    assert.match(parts[1]!.at(-1)!, /^  Sorting  #sorting  ~\d+t$/);
    const two = parts[1]!.indexOf("More.");
    assert.match(parts[1]![two + 2]!, /^docs\/meta\/plain\.md: 1 section left out, /);
    assert.match(parts[1]![two + 3]!, /^  One  #one  ~\d+t$/);
  });

  it("gives a page named with no task and no id one line, by whether it has a task table", (t) => {
    const { parts, out } = briefs(t, ["T3"]);
    assert.deepEqual(parts[0], [
      `- \`${THINGS_FILE}\`, *Steps*: print its task table with \`npm run -s procedure -- things\`, then your task's sections, when the item that needs it starts.`,
      `- \`${PLAIN_FILE}\`: list its headings with \`npm run -s outline -- <wt>/${PLAIN_FILE}\`, then read only the ranges you need, when the item that needs it starts.`,
    ]);
    assert.match(out[0]!, /^out\/brief-T3\.md \d+ lines$/);
  });

  it("is one line for an agent line that cites nothing", (t) => {
    assert.deepEqual(briefs(t, ["T4"]).parts[0], [NO_PROCEDURE]);
  });

  it("warns cite for a procedure cite that does not resolve, on the summary line or stderr and never in the brief", (t) => {
    const cite = ["cite things wash: no such task wash", "cite things#nowhere: no such section #nowhere", "cite docs/meta/gone.md sort: no such page docs/meta/gone.md"];
    const written = briefs(t, ["T5"]);
    assert.match(written.out[0]!, /^out\/brief-T5\.md \d+ lines  /);
    assert.equal(written.out[0]!.split("  ")[1], cite.map((w) => `[${w}]`).join(" "));
    assert.deepEqual(written.parts[0], [NO_PROCEDURE]);
    const printed = briefs(t, ["T5"], false);
    assert.deepEqual(printed.err, [`warnings: ${cite.join("; ")}`]);
    assert.deepEqual(printed.parts[0], [NO_PROCEDURE]);
  });

  it("never warns on a part over the size limit: the retro pack names it", (t) => {
    const { parts, out } = briefs(t, ["T6", "T1"]);
    const size = Number(/ ~(\d+)t of ~/.exec(parts[0]![2]!)![1]);
    assert.ok(size > PROCEDURE_LIMIT_TOKENS, String(size));
    assert.match(out[0]!, /^out\/brief-T6\.md \d+ lines$/);
    assert.match(out[1]!, /^out\/brief-T1\.md \d+ lines$/);
  });

  /** The first lines of a part's blocks, and its headings. */
  const heads = (part: string[]): string[] => part.filter((line) => / of ~\d+t$/.test(line));
  const headings = (part: string[]): string[] => part.filter((line) => line.startsWith("#"));

  it("adds a section whose edits glob matches a May edit path, in a block for a page no cite names", (t) => {
    const { parts, out } = briefs(t, ["T7"]);
    assert.equal(parts[0]![0], PROCEDURE_OPENER);
    assert.equal(heads(parts[0]!).length, 1);
    assert.match(parts[0]![2]!, /^docs\/meta\/procedures\/things\.md: matched #write-it, ~\d+t of ~\d+t$/);
    assert.deepEqual(headings(parts[0]!), ["### Writing", "#### Fields"]);
    assert.ok(!parts[0]!.includes("Always do this.") && !parts[0]!.some((line) => line.includes("when:")));
    assert.match(parts[0]!.at(-3)!, /^docs\/meta\/procedures\/things\.md: 2 sections left out, /);
    assert.deepEqual(parts[0]!.slice(-2).map((line) => line.trim().split("  ")[1]), ["#steps", "#sorting"]);
    assert.match(out[0]!, /^out\/brief-T7\.md \d+ lines$/);
  });

  it("adds a section whose runs name is an npm run script an item names", (t) => {
    const { parts } = briefs(t, ["T8"]);
    assert.deepEqual(heads(parts[0]!).map((line) => line.replace(/, ~\d+t of ~\d+t$/, "")), [`${THINGS_FILE}: matched #sorting`]);
    assert.deepEqual(headings(parts[0]!), ["### Sorting"]);
    assert.ok(parts[0]!.includes("How to sort.") && !parts[0]!.includes("How to write."));
  });

  it("prints a section the unit both cites and matches once, and says on the block's first line which were cited and which matched", (t) => {
    const { parts, out } = briefs(t, ["T9", "T1"]);
    assert.deepEqual(heads(parts[0]!).map((line) => line.replace(/, ~\d+t of ~\d+t$/, "")), [`${THINGS_FILE}: the core and write, #sorting; matched #write-it, #sorting`]);
    assert.deepEqual(headings(parts[0]!), ["### Things", "### Steps", "### Writing", "#### Fields", "### Sorting"]);
    for (const line of ["How to write.", "Field rules.", "How to sort."]) assert.equal(parts[0]!.filter((l) => l === line).length, 1, line);
    assert.equal(parts[0]!.at(-1), `${THINGS_FILE}: no section left out`);
    const size = (part: string[]): number => Number(/ ~(\d+)t of ~/.exec(heads(part)[0]!)![1]);
    assert.ok(size(parts[0]!) > size(parts[1]!) && size(parts[0]!) < 2 * size(parts[1]!), `${size(parts[0]!)} against ${size(parts[1]!)}`);
    assert.match(out[0]!, /^out\/brief-T9\.md \d+ lines$/);
  });

  it("never warns on matched sections over the size limit", (t) => {
    const { parts, out } = briefs(t, ["T10"]);
    assert.match(parts[0]![2]!, /^docs\/meta\/big\.md: matched #long, ~\d+t of ~\d+t$/);
    const size = Number(/ ~(\d+)t of ~/.exec(parts[0]![2]!)![1]);
    assert.ok(size > PROCEDURE_LIMIT_TOKENS, String(size));
    assert.match(out[0]!, /^out\/brief-T10\.md \d+ lines$/);
  });

  it("matches a folder on the May edit list through its tracked files, never by its own path, after the cited pages' blocks", (t) => {
    const { parts } = briefs(t, ["T11"]);
    assert.deepEqual(
      heads(parts[0]!).map((line) => line.replace(/, ~\d+t of ~\d+t$/, "")),
      [`${PLAIN_FILE}: #two`, "docs/meta/folders.md: matched #files", `${THINGS_FILE}: matched #write-it`],
    );
    assert.ok(parts[0]!.includes("The files under it.") && !parts[0]!.includes("The folder's own path."));
  });

  it("leaves the part as cited when no tag matches the unit", (t) => {
    const { parts } = briefs(t, ["T1", "T4"]);
    assert.match(parts[0]![2]!, /^docs\/meta\/procedures\/things\.md: the core and write, ~\d+t of ~\d+t$/);
    assert.deepEqual(parts[1], [NO_PROCEDURE]);
  });
});

describe("conditional rules", () => {
  type Trigger = { items?: string[]; mayEdit?: string[]; paragraph?: string; checks?: string; digest?: string; stubs?: string[] };
  const ctx = (t: Trigger = {}): RuleContext => ({
    unit: unit("X", {
      ...(t.items ? { items: t.items } : {}),
      ...(t.mayEdit ? { mayEdit: t.mayEdit } : {}),
      ...(t.paragraph ? { paragraph: t.paragraph } : {}),
    }),
    checks: t.checks ?? null,
    digest: t.digest ?? null,
    stubs: t.stubs ?? [],
  });
  const ids = (t: Trigger): string[] => briefRules(ctx(t)).map((rule) => rule.id);

  it("runScripts gives the npm run scripts the items and the plan's checks name, each once, and none from the digest", () => {
    const named = ctx({
      items: ["(1) Run `npm run -s lint:things -- --all`, then `npm run sorter`.", "(2) Run `npm run sorter` again, or `npm run NAME`."],
      checks: "- `npm run verify -- --changed`\n- `npm run sorter`",
      digest: "> - Never `npm run build`.",
    });
    assert.deepEqual(runScripts(named), ["lint:things", "sorter", "verify"]);
    assert.deepEqual(runScripts(ctx({ paragraph: "**X A unit.**\nRun `npm run prose` first.\n**May edit:** `a.ts`, by `npm run never`." })), ["prose"]);
    assert.deepEqual(runScripts(ctx()), []);
    assert.deepEqual(editPaths(ctx({ mayEdit: ["src/a.ts", "docs/"] })), ["src/a.ts", "docs/"]);
  });
  /** Per rule: the triggers that apply it, and near misses that do not. */
  const cases: Record<string, { on: Trigger[]; off: Trigger[] }> = {
    "npm-test-file": {
      on: [{ mayEdit: ["src/a.test.ts"] }, { mayEdit: ["scripts/a.test.mjs"] }, { items: ["(1) Check with `npm test -- src/a.test.ts`."] }],
      off: [{ items: ["(1) Run `npm test`."] }, { checks: "- `npm test -- src/a.test.ts`" }],
    },
    "round-trip": {
      on: [{ items: ["(1) Run `npm run round-trip`."] }, { checks: "- `npm run round-trip -- --check`" }, { digest: "> - Lower with `round-trip -- --lower`." }],
      off: [{ mayEdit: ["scripts/round-trip.ts"] }, { checks: "- There is no engine item, so no `engine-diff` and no `round-trip`." }],
    },
    "grammar-markdown": { on: [{ mayEdit: ["docs/grammar/reference/a.md"] }], off: [{ mayEdit: ["docs/meta/a.md"] }, { items: ["(1) Edit `docs/grammar/a.md`."] }] },
    "forward-links": {
      on: [{ mayEdit: ["docs/grammar/beginner/a.md"] }, { mayEdit: ["docs/grammar/intermediate/a.md"] }, { mayEdit: ["docs/grammar/advanced/a.md"] }],
      off: [{ mayEdit: ["docs/grammar/reference/a.md"] }],
    },
    "grammar-rows-prose": { on: [{ mayEdit: ["docs/grammar/beginner/a.md"] }], off: [{ mayEdit: ["docs/grammar/a.json"] }] },
    "realizer-tables": {
      on: [{ mayEdit: ["src/realize/a.ts"] }, { mayEdit: ["src/parse/gloss-leaf.ts"] }, { mayEdit: ["src/parse/gloss-leaf-table.ts"] }],
      off: [{ mayEdit: ["src/parse/gloss.ts"] }],
    },
    "ageben-forms": {
      on: [
        { mayEdit: ["docs/grammar/a.md"] },
        { mayEdit: ["data/lexicon-roots.csv"] },
        { items: ["(1) Count them with `node scripts/find.mjs`."] },
        { items: ["(1) Gloss with `node scripts/parse.mjs`."] },
      ],
      off: [{ mayEdit: ["data/drills.json"] }],
    },
    "parser-with-grammar": { on: [{ mayEdit: ["src/parse/a.ts"] }], off: [{ mayEdit: ["src/interpret/a.ts"] }] },
    "source-size": {
      on: [{ mayEdit: ["src/a.ts"] }, { mayEdit: ["scripts/lib/a.mjs"] }],
      off: [{ mayEdit: ["docs/meta/a.md"] }, { mayEdit: ["data/a.ts"] }],
    },
    "browser-entries": { on: [{ mayEdit: ["src/parse/a.ts"] }, { mayEdit: ["src/interpret/a.ts"] }], off: [{ mayEdit: ["src/realize/a.ts"] }] },
    "data-json": { on: [{ mayEdit: ["data/a.json"] }], off: [{ mayEdit: ["data/a.csv"] }, { mayEdit: ["scripts/a.json"] }] },
    "split-code": {
      on: [
        { items: ["(1) Split `src/big.ts` along its seams."] },
        { items: ["(1) Run `npm run move-decl` on it."] },
        { items: ["(1) List them with `npm run -s deps`."] },
        { items: ["(1) Move the helper code to `src/lib.ts`."] },
      ],
      off: [{ items: ["(1) Move the section to `docs/meta/a.md`."] }],
    },
    sweep: {
      on: [{ items: ["(1) Run `npm run sweep`."] }, { checks: "- `npm run sweep -- --diff`" }],
      off: [{ digest: "> - The sweep is the conductor's." }],
    },
    "reading-probe": {
      on: [{ items: ["(1) Probe with `node scripts/reading.mjs probe`."] }, { mayEdit: ["src/interpret/a.ts"] }],
      off: [{ mayEdit: ["src/parse/a.ts"] }],
    },
    "data-tests": { on: [{ mayEdit: ["data/a.csv"] }, { mayEdit: ["data/a.json"] }], off: [{ mayEdit: ["docs/data/a.md"] }] },
    "engine-diff": {
      on: [{ items: ["(1) Save with `npm run engine-diff -- --save`."] }, { checks: "- `npm run engine-diff -- --diff`" }, { digest: "> - Run `engine-diff`." }],
      off: [{ mayEdit: ["scripts/engine-diff.ts"] }, { checks: "- There is no engine item, so no `engine-diff` and no `round-trip`." }],
    },
    flaky: { on: [{ items: ["(1) Fix the flaky test in `src/a.test.ts`."] }], off: [{ checks: "- a flaky check" }] },
    stub: { on: [{ stubs: ["/wt/a.ts"] }], off: [{ mayEdit: ["a.ts"] }] },
  };

  it("has a case for each rule, and each rule's text is one line", () => {
    assert.deepEqual(Object.keys(cases).sort(), BRIEF_RULES.map((rule) => rule.id).sort());
    for (const rule of BRIEF_RULES) assert.doesNotMatch(rule.text, /\n/, rule.id);
  });

  for (const [id, { on, off }] of Object.entries(cases))
    it(`${id}: applies on its trigger, not on a unit without it`, () => {
      for (const t of on) assert.ok(ids(t).includes(id), `${id} on ${JSON.stringify(t)}`);
      for (const t of [{}, ...off]) assert.ok(!ids(t).includes(id), `${id} off ${JSON.stringify(t)}`);
    });

  it("reads a prose unit's paragraph, without its agent and May edit lines, when it has no items", () => {
    const agentLine = "Agent `worker`, `model: opus`, effort `high`. Procedure: `round-trip.md`.";
    const paragraph = `**X Prose.**\n${agentLine}\nRun \`npm run engine-diff\` first.\n**May edit:** \`scripts/sweep.ts\`.`;
    const got = briefRules({ unit: { paragraph, agentLine, items: [], mayEdit: ["scripts/sweep.ts"] }, checks: null, digest: null, stubs: [] });
    assert.deepEqual(got.map((rule) => rule.id), ["source-size", "engine-diff"]);
  });

  const input = (over: Partial<Parameters<typeof briefText>[0]> = {}): string =>
    briefText({
      planName: "a",
      planPath: "p.md",
      openDecisionsLine: null,
      unit: unit("X"),
      worktree: null,
      stubs: [],
      linked: [],
      procedure: [],
      reserved: [],
      digest: "> - Do the work.",
      checks: null,
      notes: "Notes.",
      ...over,
    });

  it("a brief with no trigger has no rules heading and no stub rule", () => {
    const text = input();
    assert.doesNotMatch(text, /## Rules for this unit/);
    assert.ok(!text.includes(ruleText("stub")));
  });

  it("prints the triggered rules after the digest, and the stub rule beside the stub lines", () => {
    const text = input({ unit: unit("X", { mayEdit: ["data/a.json"] }), stubs: ["/wt/data/a.json"], checks: "- `npm run engine-diff -- --diff`" });
    assert.ok(text.includes(`Read \`/wt/data/a.json\` now, before anything else.\n${ruleText("stub")}\n\nThe plan:`));
    const rules = `## Rules for this unit\n\n- ${ruleText("data-json")}\n- ${ruleText("data-tests")}\n- ${ruleText("engine-diff")}\n\n## Conductor notes`;
    assert.ok(text.includes(`> - Do the work.\n\n${rules}`), text);
  });
});

describe("--as: a continuation under its own id", () => {
  const withRepo = (body: (root: string) => void): void => {
    const root = mkdtempSync(join(tmpdir(), "brief-as-"));
    try {
      spawnSync("git", ["init", "--quiet", "-b", "main"], { cwd: root });
      writeFileSync(join(root, "plan.md"), PHASED);
      mkdirSync(join(root, "notes"));
      writeFileSync(join(root, "notes", "A1-B.md"), "Continue from item 2.\n");
      writeFileSync(join(root, "notes", "A1.md"), "The first worker's notes.\n");
      body(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };
  const run = (t: TestContext, root: string, args: string[]): { code: number; out: string[]; err: string[] } => {
    const out: string[] = [];
    const err: string[] = [];
    t.mock.method(console, "log", (line: string) => out.push(line));
    t.mock.method(console, "error", (line: string) => err.push(line));
    return { code: main(["plan.md", ...args], root), out, err };
  };

  it("writes the brief and reads the notes under the sub-id, in the sub-id's worktree", (t) => {
    withRepo((root) => {
      const { code, out } = run(t, root, ["A1", "--as", "A1-B", "--write", "out", "--notes", "notes"]);
      assert.equal(code, 0);
      assert.match(out[0]!, /^out\/brief-A1-B\.md \d+ lines/);
      assert.ok(!existsSync(join(root, "out", "brief-A1.md")));
      const text = readFileSync(join(root, "out", "brief-A1-B.md"), "utf8");
      assert.match(text, /^# Brief: A1, continuation A1-B, plan\n/);
      const wt = unitPaths(root, ["A1-B"])[0]!;
      assert.ok(wt.endsWith("/A1-B"), wt);
      assert.ok(text.includes(`Your worktree is \`${wt}\``));
      assert.ok(text.includes("## Conductor notes\n\nContinue from item 2.\n"));
      assert.ok(text.includes("## Your unit (from the plan)\n\n**A1 The widget.**"));
      assert.ok(text.includes("- the other wave units' files: `docs/grammar/widget.md`, `src/widget.ts`"));
    });
  });

  it("refuses a sub-id that is a plan unit, --phase, or more than one unit", (t) => {
    withRepo((root) => {
      const cases: [string[], RegExp][] = [
        [["A1", "--as", "A2", "--write", "out"], /--as A2: already a unit of the plan/],
        [["--phase", "1", "--as", "A1-B", "--write", "out"], /--as briefs one named unit, not a phase/],
        [["A1", "A2", "--as", "A1-B", "--write", "out"], /--as briefs one unit, not 2/],
      ];
      for (const [args, message] of cases) {
        const { code, err } = run(t, root, args);
        assert.equal(code, 2, args.join(" "));
        assert.match(err.join("\n"), message);
      }
      assert.ok(!existsSync(join(root, "out")));
    });
  });

  it("names a phase that gives no units to brief, and why, quoting its words, still exiting 0", (t) => {
    withRepo((root) => {
      const { code, out, err } = run(t, root, ["--phase", "3", "--write", "out"]);
      assert.equal(code, 0);
      assert.deepEqual(out, []);
      assert.deepEqual(err, [`phase 3: no units to brief; its line reads as no wave (it says "No wave: O2 (*orchestrator*) does it"); if the phase has units, reword that line`]);
    });
  });
});

describe("--help", () => {
  it("prints the help to stdout and exits 0, before any argument check", (t) => {
    for (const argv of [["--help"], ["-h", "--as"]]) {
      const out: string[] = [];
      const err: string[] = [];
      t.mock.method(console, "log", (line: string) => out.push(line));
      t.mock.method(console, "error", (line: string) => err.push(line));
      assert.equal(main(argv, tmpdir()), 0);
      assert.deepEqual(err, []);
      for (const word of ["PLAN", "--phase", "UNIT…", "--as", "--write", "--notes", "--help"]) assert.ok(out.join("\n").includes(word), word);
    }
  });
});

describe("stubs", () => {
  it("lists the May edit files that exist with at most 20 lines", () => {
    const root = mkdtempSync(join(tmpdir(), "brief-"));
    try {
      mkdirSync(join(root, "src"));
      writeFileSync(join(root, "src/short.ts"), "a\nb\nc\n");
      writeFileSync(join(root, "src/long.ts"), Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n") + "\n");
      assert.deepEqual(stubFiles(["src/short.ts", "src/long.ts", "src/missing.ts", "src/"], root), [join(root, "src/short.ts")]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("epic and story cites", () => {
  const EPIC = `# The widget epic

**Status:** READY.

## Design

### The widget {#widget}

It does one thing.

#### Its flag

It takes \`--flag\`.

### Other

Not cited.

## Non-goals

None.
`;
  const REFINING = "# Refining\n\n## Open part\n\nStill open.\n";
  const STORY = "# A lone story\n\n## Problem {#problem}\n\nIt breaks.\n\n## Goals\n\nIt works.\n";
  const paragraph =
    "**C1 Cites.**\nBuild `widget.md#widget` and `widget.md#its-flag`, after `refining.md#open-part`.\nAlso `widget.md#nowhere`, `gone.md#x`, and `widget.md#widget` again.";
  const cites = unit("C1", { paragraph });
  const plan = (header: string): string => `# A plan\n\n**Status:** READY.\n${header}\n## Implementation plan\n`;
  const withRoot = (body: (root: string) => void): void => {
    const root = mkdtempSync(join(tmpdir(), "brief-cite-"));
    try {
      mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
      mkdirSync(join(root, EPICS_REFINING_DIR), { recursive: true });
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_READY_DIR, "widget.md"), EPIC);
      writeFileSync(join(root, EPICS_REFINING_DIR, "refining.md"), REFINING);
      writeFileSync(join(root, STORIES_DIR, "fix-it.md"), STORY);
      body(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  it("reads the plan's Epic or Story header line, and the cites in order of first use", () => {
    assert.deepEqual(planSource(plan("**Epic:** `widget.md`, the design part.\n")), { kind: "epic", file: "widget.md" });
    assert.deepEqual(planSource(plan("**Story:** `fix-it.md`.\n")), { kind: "story", file: "fix-it.md" });
    assert.equal(planSource(plan("**Proposal:** `widget.md`.\n")), null);
    assert.equal(planSource(plan("")), null);
    assert.equal(planSource("# P\n\n## Body\n\n**Epic:** `late.md`\n"), null);
    assert.deepEqual(
      sourceCites(paragraph).map((c) => `${c.file}#${c.id}`),
      ["widget.md#widget", "widget.md#its-flag", "refining.md#open-part", "widget.md#nowhere", "gone.md#x"],
    );
  });

  it("brings each cited section, from ready or refining, dropping one inside another", () =>
    withRoot((root) => {
      const { kind, sections } = citedSections(plan("**Epic:** `widget.md`.\n"), cites, root);
      assert.equal(kind, "epic");
      assert.deepEqual(
        sections.map((s) => s.heading),
        ["The widget", "Open part"],
      );
      assert.match(sections[0]!.text, /^It does one thing\.\n\n#### Its flag\n\nIt takes `--flag`\.$/);
      assert.equal(sections[1]!.text, "Still open.");
    }));

  it("warns cite for a bad anchor, and leaves an anchor to a file that is no epic alone", () =>
    withRoot((root) => {
      const { missing } = citedSections(plan("**Epic:** `widget.md`.\n"), cites, root);
      assert.deepEqual(missing, ["widget.md#nowhere: no such section"]);
      const grammar = unit("C2", { paragraph: "**C2 Grammar.**\nTeach it as `causation.md#if` does." });
      assert.deepEqual(citedSections(plan("**Epic:** `widget.md`.\n"), grammar, root), { kind: "epic", sections: [], missing: [] });
    }));

  it("warns cite when the Epic line names a missing file", () =>
    withRoot((root) => {
      const { missing } = citedSections(plan("**Epic:** `absent.md`.\n"), cites, root);
      assert.equal(missing[0], "absent.md: no such epic (the **Epic:** line)");
      const own = unit("C3", { paragraph: "**C3 Own.**\nBuild `absent.md#part`." });
      assert.deepEqual(citedSections(plan("**Epic:** `absent.md`.\n"), own, root).missing, [
        "absent.md: no such epic (the **Epic:** line)",
        "absent.md#part: no such epic",
      ]);
    }));

  it("resolves a lone story's cites in its own file only", () =>
    withRoot((root) => {
      const own = unit("S1", { paragraph: "**S1 Fix.**\nAs `fix-it.md#problem` says; not `widget.md#widget`; `fix-it.md#nowhere`." });
      const { kind, sections, missing } = citedSections(plan("**Story:** `fix-it.md`.\n"), own, root);
      assert.equal(kind, "story");
      assert.deepEqual(sections.map((s) => s.text), ["It breaks."]);
      assert.deepEqual(missing, ["fix-it.md#nowhere: no such section"]);
    }));

  it("warns cite when the Story line names a missing file", () =>
    withRoot((root) => {
      const own = unit("S2", { paragraph: "**S2 Own.**\nBuild `absent.md#part`." });
      assert.deepEqual(citedSections(plan("**Story:** `absent.md`.\n"), own, root).missing, [
        "absent.md: no such story (the **Story:** line)",
        "absent.md#part: no such story",
      ]);
    }));

  it("briefs a tooling-only plan with neither line", () =>
    withRoot((root) => {
      assert.deepEqual(citedSections(plan(""), cites, root), { kind: null, sections: [], missing: [] });
      assert.deepEqual(citedSections(PHASED, parsePlan(PHASED).units[0]!, root), { kind: null, sections: [], missing: [] });
    }));
});
