import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { deadAnchors, deadPageLinks } from "../../lint-anchors.js";
import type { BacktestEntry } from "./backtest.js";
import type { BuildRecord, Landing, LearnerResult } from "./build-record.js";
import type { Terms } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { dossierMarkdown, dossierPath, DossierExistsError, nearbyLimits, touchedDecisions, writeDossier, type DossierInput, type DossierOptions } from "./dossier.js";
import { featureCriteria } from "./feature.js";
import type { Cell } from "./form-space.js";
import { ab } from "../../../src/ageben-marks.js";

const SET = "parser.FAKE";
const closedRow = { id: "fake.closed", shape: "word", status: "closed", decision: "D-79", slots: [{ set: SET }], accept: [], reject: [ab("yel zab.", "yel")] } as unknown as ConstructionRow;
const DESIGN = fixtureDesign([{ file: "src/grammar/fake/rows.ts", constructions: [closedRow] } as GrammarFile], { [SET]: { one: "zab", two: "zeb" } });
const terms = (n: number): Terms => ({ exceptions: n, rules: 10, inventory: 5, speaker: 2.5, listener: 1, singability: 0 });
const RECORD: BuildRecord = {
  id: "slots-1",
  kind: "searched",
  family: "fake",
  move: "Respell one as zob",
  route: "audit, slots pass: improvement",
  candidate: { name: "slots-1", trade: { [SET]: { one: "zob" } }, rows: { remove: ["fake.old"] }, declare: [{ verdict: "gained", text: ab("yel zob.", "yel") }] },
  before: terms(3),
  after: terms(2),
  verdict: { verdict: "improvement", term: "exceptions", by: -1 },
  robust: true,
  oracle: { counts: { same: 120, changed: 0, lost: 0, gained: 1 }, skipped: 2, failures: [ab("gained: yel zob.", "yel")], declared: 1, passes: true },
  builtAt: "2026-12-18",
};
const STRUCTURAL: BuildRecord = { ...RECORD, id: "struct-1", kind: "structural", worktree: { path: "tmp/worktrees/x", branch: "unit/struct-1" }, cost: { estimateUsd: 2, spentUsd: 1.5 } };
const SECOND = ab("yel zeb.", "yel");
const LEARNER: LearnerResult = {
  draft: { paragraph: "A paragraph.", examples: [{ ageben: ab("yel zob.", "yel"), english: "One." }, { ageben: SECOND, english: "Two." }] },
  predictions: [{ sentence: ab("yel zob.", "yel"), verdict: "accept", restsOn: "the table" }],
  witnesses: [ab("yel zob.", "yel"), SECOND],
  predicted: [ab("yel zob.", "yel")],
  estimateUsd: 0.5,
  spentUsd: 0.25,
};
const closedCell = { family: "fake", set: SET, position: "word", spelling: "zib", state: "closed", row: "fake.closed", decision: "D-79", probe: ab("yel zib.", "yel"), letter: "z", vowels: "i", ending: "b" } as Cell;
const BACKTEST: BacktestEntry[] = [
  { entry: "Hook prefixes", tag: "measurable", why: "w", chosen: { name: "c" }, rejected: { name: "r", trade: { [SET]: { two: "zub" } } } },
  { entry: ab("Contrary to a stance (`uom`)"), tag: "measurable", why: "w", chosen: { name: "c", rows: { remove: ["fake.old"] } }, rejected: { name: "r" } },
  { entry: "Deduction", tag: "measurable", why: "w", chosen: { name: "c" }, rejected: { name: "r", trade: { other: { a: "b" } } } },
];
const OPTIONS: DossierOptions = {
  backtest: BACKTEST,
  pinned: { rules: new Set(), jobs: [{ set: SET, job: "two", why: "a Claritish drop-in" }, { set: "other", job: "a", why: "elsewhere" }], forms: [{ form: "zob", why: "the name root" }] },
  space: () => [{ family: "fake", set: SET, cells: [closedCell, { ...closedCell, spelling: "zab", state: "live" }] }],
};
const LANDING: Landing = {
  kind: "searched",
  edits: [
    { file: "src/grammar/forms/fake.ts", set: SET, job: "one", from: "zab", to: "zob", moves: [`${SET}.one`, "parser.OTHER.uno"] },
    { file: "src/grammar/forms/fake.ts", set: SET, job: "two", from: "a", to: "e", letter: "form.letter.openVowel", moves: [`${SET}.two`] },
  ],
  respelled: { count: 40, files: 7, reviews: 1 },
};
const input = (record: BuildRecord, learner: DossierInput["learner"]): DossierInput => ({
  record,
  landing: record.kind === "searched" ? LANDING : { kind: "structural", count: 3, commands: ["git diff a"] },
  learner,
  design: DESIGN,
  date: "2026-12-19",
});

describe("touchedDecisions and nearbyLimits", () => {
  it("finds the backtest entries and closed rows that share a set, a row or a spelling", () => {
    assert.deepEqual(touchedDecisions(RECORD, DESIGN, OPTIONS), [
      "[Hook prefixes](../../meta/design-decisions.md#hook-prefixes): backtest entry (measurable), whose designs also move `parser.FAKE`",
      ab("[Contrary to a stance (`uom`)](../../meta/design-decisions.md#contrary-to-a-stance-uom): backtest entry (measurable), whose designs also move `fake.old`"),
      "[D-79](../../meta/design-decisions.md): closed row `fake.closed` names `parser.FAKE`, spells `zab`",
    ]);
  });

  it("lists the pins on the traded sets and spellings, and their closed cells", () => {
    assert.deepEqual(nearbyLimits(RECORD, DESIGN, OPTIONS), [
      "pin: `parser.FAKE`.`two` keeps its spelling: a Claritish drop-in",
      "pin: the spelling `zob` is pinned: the name root",
      "closed cell: `parser.FAKE` `zib` (word), row `fake.closed`, [D-79](../../meta/design-decisions.md)",
    ]);
  });
});

describe("dossierMarkdown", () => {
  const headings = (text: string) => text.split("\n").filter((l) => /^#{1,3} /.test(l));
  const searched = dossierMarkdown(input(RECORD, { notRun: "no --learner flag" }), OPTIONS);

  it("writes the sections in order and ends with the criteria unanswered", () => {
    const structural = dossierMarkdown(input(STRUCTURAL, LEARNER), OPTIONS);
    const sections = (landing: string) => ["## Problem", "## Sketch", "### Cost terms", "### Oracle", landing, "### Decisions and limits", "### Draft", "### Simulated learner", "## Open questions"];
    assert.deepEqual(headings(searched), ["# Design search: slots-1", ...sections("### Landing")]);
    assert.deepEqual(headings(structural), ["# Design search: struct-1", ...sections("### Doc examples")]);
    const criteria = featureCriteria().map((c) => `- [ ] ${c}`);
    assert.deepEqual(searched.trimEnd().split("\n").slice(-criteria.length), criteria);
    assert.match(structural, /Structural: branch `unit\/struct-1` \(worktree `tmp\/worktrees\/x`\), estimated \$2\.00, spent \$1\.50\./);
    assert.equal(
      structural.slice(structural.indexOf("### Simulated learner"), structural.indexOf("## Open questions")),
      [
        "### Simulated learner",
        "",
        "The fresh reader predicted 1 of 2 witnesses (50%); estimated $0.50, spent $0.25.",
        "",
        "The draft:",
        "",
        "> A paragraph.",
        "",
        ab("- `yel zob.`: One."),
        `- \`${SECOND}\`: Two.`,
        "",
        "<details><summary>The fresh reader's predictions</summary>",
        "",
        ab("- accept `yel zob.`: the table"),
        "",
        "</details>",
        "",
        "",
      ].join("\n"),
    );
    assert.match(searched, /Did not run: no --learner flag\./);
    assert.match(searched, /Searched: built in process/);
  });

  const section = (text: string, from: string) => text.slice(text.indexOf(from), text.indexOf("### Decisions"));

  it("lands a searched move by the edit of each spelling root and the closed-form retie", () => {
    assert.equal(
      section(searched, "### Landing"),
      [
        "### Landing",
        "",
        "Edit each moved member where it is spelled, and commit the edits:",
        "",
        "- `src/grammar/forms/fake.ts`: `parser.FAKE`.`one`: `zab` → `zob`; moves with it: `parser.OTHER.uno`",
        '- `src/grammar/forms/fake.ts`: `parser.FAKE`.`two`: `a` → `e`, written there as `same: "form.letter.openVowel"`: write `form: "e"` in its place',
        "",
        "Then [the closed-form retie](../../meta/procedures/retie.md#closed-forms) respells 40 places in 7 files: pages, fixtures, data, row witnesses and tests. It leaves 1 line to review by hand.",
        "",
        "```sh",
        "npm run forms -- --map REV   # REV: the commit before the edits",
        "npm run retie-docs -- --forms tmp/state/forms-map.json   # the dry run: read its lines",
        "npm run retie-docs -- --forms tmp/state/forms-map.json --write",
        "```",
        "",
        "",
      ].join("\n"),
    );
    assert.doesNotMatch(searched, /find\.mjs/);
  });

  it("keeps a structural move's doc lines and the diff that holds them", () => {
    assert.equal(section(dossierMarkdown(input(STRUCTURAL, LEARNER), OPTIONS), "### Doc examples"), "### Doc examples\n\nIt respells 3 doc examples.\n\n```sh\ngit diff a\n```\n\n");
  });

  it("passes the link check an idea file is held to", () => {
    const file = dossierPath(STRUCTURAL);
    const text = dossierMarkdown(input(STRUCTURAL, LEARNER), OPTIONS);
    const read = (f: string) => (f === file ? text : existsSync(f) ? readFileSync(f, "utf8") : undefined);
    assert.deepEqual([...deadAnchors([file], read), ...deadPageLinks([file], read)], []);
  });
});

describe("writeDossier", () => {
  it("writes one file and refuses to overwrite it", () => {
    mkdirSync(tmpPath("scratch"), { recursive: true });
    const root = mkdtempSync(tmpPath("scratch", "dossier-"));
    const path = writeDossier(input(RECORD, { notRun: "no --learner flag" }), root, OPTIONS);
    assert.equal(path, join(root, "docs/backlog/ideas/design-search-slots-1.md"));
    assert.deepEqual(readdirSync(join(root, "docs/backlog/ideas")), ["design-search-slots-1.md"]);
    assert.throws(() => writeDossier(input(RECORD, { notRun: "again" }), root, OPTIONS), DossierExistsError);
    assert.equal(readFileSync(path, "utf8"), dossierMarkdown(input(RECORD, { notRun: "no --learner flag" }), OPTIONS));
  });
});
