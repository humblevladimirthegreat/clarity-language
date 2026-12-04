import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  briefText,
  citedSections,
  DEFAULT_RESERVED,
  jobsFor,
  linkedSections,
  planProposal,
  procedureLines,
  proposalCites,
  reservedLines,
  stubFiles,
  TURN_CAP,
  unitWarnings,
} from "./brief.ts";
import { findPhase, parsePlan, type PlanUnit } from "./lib/brief-plan.ts";
import { PROPOSALS_DRAFT_DIR, PROPOSALS_ACCEPTED_DIR } from "./lib/plan-paths.ts";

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
**May edit:** \`src/widget.ts\` (new), \`src/widget.test.ts\`, \`docs/proposals/x.md\`.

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

describe("parsePlan", () => {
  const plan = parsePlan(PHASED);

  it("reads phases with their wave and tail, dropping parentheticals and non-IDs", () => {
    assert.deepEqual(plan.phases, [
      { id: "1", wave: ["A1", "A2", "A3"], tail: ["S1"] },
      { id: "2", wave: ["B1"], tail: [] },
      { id: "3", wave: [], tail: [] },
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
    assert.deepEqual(a1.mayEdit, ["src/widget.ts", "src/widget.test.ts", "docs/proposals/x.md"]);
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
      assert.deepEqual(reservedLines(wrapped, unit("W1"), [], "docs/proposals/accepted/w.md").slice(2), [
        "- from the plan's digest: AGENTS.md, .claude/, data/, design-decisions.md, the round-trip ratchet, this proposal, and every file on another wave unit's list.",
        "- this proposal is `docs/proposals/accepted/w.md`",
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
      { id: "3", wave: [], tail: [] },
    ]);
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

  it("split: more than two items and more than one file outside the editor notes", () => {
    assert.ok(unitWarnings(get("A1"), []).includes("split"));
    const two = unit("X1", { items: ["(1) a", "(2) b", "(3) c"], mayEdit: ["a.ts", "docs/proposals/p.md"] });
    assert.deepEqual(unitWarnings(two, []), []);
    const notes = unit("X2", { items: ["(1) a", "(2) b", "(3) c"], mayEdit: ["a.ts", "docs/meta/m.md", "docs/plans/p.md"] });
    assert.deepEqual(unitWarnings(notes, []), []);
  });

  it("split: two reproduction lines and more than five files outside docs/proposals/", () => {
    const paragraph = "**S4 Two rows.**\n(1) row B: `x` → gap\n(2) row C: `y` → gap";
    const six = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "src/realize/f.ts"];
    assert.ok(unitWarnings(unit("S4", { paragraph, mayEdit: six }), []).includes("split"));
    assert.deepEqual(unitWarnings(unit("S5", { paragraph, mayEdit: six.slice(1) }), []), []);
    const one = "**S1 One row.**\n(1) row A: `x` → gap\n(2) its test";
    assert.deepEqual(unitWarnings(unit("S1", { paragraph: one, mayEdit: six }), []), []);
  });

  it("realize: a reader or solver path with no src/realize/ path", () => {
    for (const file of ["src/interpret/reading.ts", "src/interpret/translate-or.ts", "src/grammar/joins/or.ts", "src/interpret/"]) {
      assert.deepEqual(unitWarnings(unit("R1", { mayEdit: [file] }), []), ["realize"], file);
      assert.deepEqual(unitWarnings(unit("R2", { mayEdit: [file, "src/realize/joins.ts"] }), []), [], file);
    }
    assert.deepEqual(unitWarnings(unit("R3", { mayEdit: ["src/interpret/solve.ts", "src/parse/"] }), []), []);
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
    const lines = reservedLines(plan, a1.unit, a1.wave, "docs/proposals/accepted/a.md");
    assert.deepEqual(lines.slice(2), [
      "- the other wave units' files: `docs/grammar/widget.md`, `src/widget.ts`",
      "- from the plan's digest: `AGENTS.md`, this proposal, and every file on another wave unit's list.",
      "- this proposal is `docs/proposals/accepted/a.md`",
    ]);
    const small = parsePlan(NO_WAVE);
    const u1 = jobsFor(small, "1", [])[0]!;
    assert.deepEqual(reservedLines(small, u1.unit, u1.wave, "p.md").slice(2), [
      "- the other wave units' files: `b.ts`",
      `- the registry files: ${DEFAULT_RESERVED}`,
    ]);
  });

  it("procedure: each linked file with its headings, or the line's own words", () => {
    const lines = procedureLines(a1.unit.agentLine, "docs/proposals/accepted", "/wt");
    assert.equal(lines.length, 2);
    assert.match(lines[0]!, /^- `docs\/meta\/procedures\/conducting\.md`, \*Running with subagents\*, step 2: list its headings with `npm run -s outline -- <wt>\/docs\/meta\/procedures\/conducting\.md`/);
    assert.match(lines[1]!, /^- `docs\/meta\/code-layout\.md`, `#browser-entries`: /);
    assert.deepEqual(procedureLines(plan.units.find((u) => u.id === "S1")!.agentLine, "d", null), ["No procedure."]);
  });

  it("puts the nine parts in order, with no worktree for a tail unit", () => {
    const text = briefText({
      planName: "a",
      planPath: "docs/proposals/accepted/a.md",
      openDecisionsLine: 12,
      unit: a1.unit,
      worktree: "/wt/A1",
      stubs: ["/wt/A1/src/widget.ts"],
      linked: linkedSections(PHASED, a1.unit).sections,
      proposal: [{ id: "cited", heading: "Cited", text: "From the proposal.", start: 0, end: 1 }],
      procedure: ["- proc"],
      reserved: ["You may not edit these files:"],
      digest: plan.digest!.text,
      notes: "Probe said yes.\n",
    });
    const order = [
      "# Brief: A1, a",
      "Read `/wt/A1/src/widget.ts` now, before anything else.",
      "\n\nThe plan: `docs/proposals/accepted/a.md`; its Open decisions start at line 12.\n\n",
      "## Worktree",
      "every Read, Edit and Write path starts `/wt/A1/`",
      "## Your unit (from the proposal)",
      "## Linked sections",
      "### The widget",
      "## Proposal sections\n\n### Cited\n\nFrom the proposal.",
      "## Procedure",
      "## Reserved",
      `## Turn cap\n\n${TURN_CAP}`,
      "\n## Rule digest\n",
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
      notes: null,
    });
    assert.doesNotMatch(tail, /## Worktree|## Linked sections|## Proposal sections|## Conductor notes|Read `/);
    assert.match(tail, /^# Brief: A1, a\n\nThe plan: `p\.md`\.\n\n## Your unit/);
  });

  it("names the plan's Open decisions heading line", () => {
    assert.equal(plan.openDecisionsLine, null);
    assert.equal(parsePlan("# P\n\nIntro.\n\n## Open decisions\n\n1. One.\n").openDecisionsLine, 5);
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

describe("proposal cites", () => {
  const PROPOSAL = `# The widget proposal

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
  const DRAFT = "# Draft\n\n## Open part\n\nStill open.\n";
  const paragraph =
    "**C1 Cites.**\nBuild `widget.md#widget` and `widget.md#its-flag`, after `drafty.md#open-part`.\nAlso `widget.md#nowhere`, `gone.md#x`, and `widget.md#widget` again.";
  const cites = unit("C1", { paragraph });
  const plan = (header: string): string => `# A plan\n\n**Status:** READY.\n${header}\n## Implementation plan\n`;
  const withRoot = (body: (root: string) => void): void => {
    const root = mkdtempSync(join(tmpdir(), "brief-cite-"));
    try {
      mkdirSync(join(root, PROPOSALS_ACCEPTED_DIR), { recursive: true });
      mkdirSync(join(root, PROPOSALS_DRAFT_DIR), { recursive: true });
      writeFileSync(join(root, PROPOSALS_ACCEPTED_DIR, "widget.md"), PROPOSAL);
      writeFileSync(join(root, PROPOSALS_DRAFT_DIR, "drafty.md"), DRAFT);
      body(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  it("reads the plan's Proposal header line, and the cites in order of first use", () => {
    assert.equal(planProposal(plan("**Proposal:** `widget.md`, the design part.\n")), "widget.md");
    assert.equal(planProposal(plan("")), null);
    assert.equal(planProposal("# P\n\n## Body\n\n**Proposal:** `late.md`\n"), null);
    assert.deepEqual(
      proposalCites(paragraph).map((c) => `${c.file}#${c.id}`),
      ["widget.md#widget", "widget.md#its-flag", "drafty.md#open-part", "widget.md#nowhere", "gone.md#x"],
    );
  });

  it("brings each cited section, from ready or draft, dropping one inside another", () =>
    withRoot((root) => {
      const { sections } = citedSections(plan("**Proposal:** `widget.md`.\n"), cites, root);
      assert.deepEqual(
        sections.map((s) => s.heading),
        ["The widget", "Open part"],
      );
      assert.match(sections[0]!.text, /^It does one thing\.\n\n#### Its flag\n\nIt takes `--flag`\.$/);
      assert.equal(sections[1]!.text, "Still open.");
    }));

  it("warns cite for a bad anchor, and leaves an anchor to a file that is no proposal alone", () =>
    withRoot((root) => {
      const { missing } = citedSections(plan("**Proposal:** `widget.md`.\n"), cites, root);
      assert.deepEqual(missing, ["widget.md#nowhere: no such section"]);
      const grammar = unit("C2", { paragraph: "**C2 Grammar.**\nTeach it as `causation.md#if` does." });
      assert.deepEqual(citedSections(plan("**Proposal:** `widget.md`.\n"), grammar, root), { sections: [], missing: [] });
    }));

  it("warns cite when the Proposal line names a missing file", () =>
    withRoot((root) => {
      const { missing } = citedSections(plan("**Proposal:** `absent.md`.\n"), cites, root);
      assert.equal(missing[0], "absent.md: no such proposal (the **Proposal:** line)");
      const own = unit("C3", { paragraph: "**C3 Own.**\nBuild `absent.md#part`." });
      assert.deepEqual(citedSections(plan("**Proposal:** `absent.md`.\n"), own, root).missing, [
        "absent.md: no such proposal (the **Proposal:** line)",
        "absent.md#part: no such proposal",
      ]);
    }));

  it("briefs a plan with no Proposal line as before", () =>
    withRoot((root) => {
      assert.deepEqual(citedSections(plan(""), cites, root), { sections: [], missing: [] });
      assert.deepEqual(citedSections(PHASED, parsePlan(PHASED).units[0]!, root), { sections: [], missing: [] });
    }));
});
