import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { deadAnchors, deadPageLinks } from "../../lint-anchors.js";
import type { BacktestEntry } from "./backtest.js";
import type { BuildRecord, LearnerResult } from "./build-record.js";
import type { Terms } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { dossierMarkdown, dossierPath, DossierExistsError, nearbyLimits, touchedDecisions, writeDossier, type DossierInput, type DossierOptions } from "./dossier.js";
import { featureCriteria } from "./feature.js";
import type { Cell } from "./form-space.js";

const SET = "parser.FAKE";
const closedRow = { id: "fake.closed", shape: "word", status: "closed", decision: "D-79", slots: [{ set: SET }], accept: [], reject: ["yel zab."] } as unknown as ConstructionRow;
const DESIGN = fixtureDesign([{ file: "src/grammar/fake/rows.ts", constructions: [closedRow] } as GrammarFile], { [SET]: { one: "zab", two: "zeb" } });
const terms = (n: number): Terms => ({ exceptions: n, rules: 10, inventory: 5, speaker: 2.5, listener: 1, singability: 0 });
const RECORD: BuildRecord = {
  id: "slots-1",
  kind: "searched",
  family: "fake",
  move: "Respell one as zob",
  route: "audit, slots pass: improvement",
  candidate: { name: "slots-1", trade: { [SET]: { one: "zob" } }, rows: { remove: ["fake.old"] }, declare: [{ verdict: "gained", text: "yel zob." }] },
  before: terms(3),
  after: terms(2),
  verdict: { verdict: "improvement", term: "exceptions", by: -1 },
  robust: true,
  oracle: { counts: { same: 120, changed: 0, lost: 0, gained: 1 }, skipped: 2, failures: ["gained: yel zob."], declared: 1, passes: true },
  builtAt: "2026-12-18",
};
const STRUCTURAL: BuildRecord = { ...RECORD, id: "struct-1", kind: "structural", worktree: { path: "tmp/worktrees/x", branch: "unit/struct-1" }, cost: { estimateUsd: 2, spentUsd: 1.5 } };
const LEARNER: LearnerResult = {
  draft: { paragraph: "A paragraph.", examples: [{ ageben: "yel zob.", english: "One." }, { ageben: "yel zeb.", english: "Two." }] },
  predictions: [{ sentence: "yel zob.", verdict: "accept", restsOn: "the table" }],
  witnesses: ["yel zob.", "yel zeb."],
  predicted: ["yel zob."],
  estimateUsd: 0.5,
  spentUsd: 0.25,
};
const closedCell = { family: "fake", set: SET, position: "word", spelling: "zib", state: "closed", row: "fake.closed", decision: "D-79", probe: "yel zib.", letter: "z", vowels: "i", ending: "b" } as Cell;
const BACKTEST: BacktestEntry[] = [
  { entry: "Hook prefixes", tag: "measurable", why: "w", chosen: { name: "c" }, rejected: { name: "r", trade: { [SET]: { two: "zub" } } } },
  { entry: "Contrary to a stance (`uom`)", tag: "measurable", why: "w", chosen: { name: "c", rows: { remove: ["fake.old"] } }, rejected: { name: "r" } },
  { entry: "Deduction", tag: "measurable", why: "w", chosen: { name: "c" }, rejected: { name: "r", trade: { other: { a: "b" } } } },
];
const OPTIONS: DossierOptions = {
  backtest: BACKTEST,
  pinned: { rules: new Set(), jobs: [{ set: SET, job: "two", why: "a Claritish drop-in" }, { set: "other", job: "a", why: "elsewhere" }], forms: [{ form: "zob", why: "the name root" }] },
  space: () => [{ family: "fake", set: SET, cells: [closedCell, { ...closedCell, spelling: "zab", state: "live" }] }],
};
const input = (record: BuildRecord, learner: DossierInput["learner"]): DossierInput => ({
  record,
  examples: { count: 3, commands: ["node scripts/find.mjs --rewrite a", "node scripts/find.mjs --rewrite b"] },
  learner,
  design: DESIGN,
  date: "2026-12-19",
});

describe("touchedDecisions and nearbyLimits", () => {
  it("finds the backtest entries and closed rows that share a set, a row or a spelling", () => {
    assert.deepEqual(touchedDecisions(RECORD, DESIGN, OPTIONS), [
      "[Hook prefixes](../../meta/design-decisions.md#hook-prefixes): backtest entry (measurable), whose designs also move `parser.FAKE`",
      "[Contrary to a stance (`uom`)](../../meta/design-decisions.md#contrary-to-a-stance-uom): backtest entry (measurable), whose designs also move `fake.old`",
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
    const sections = ["## Problem", "## Sketch", "### Cost terms", "### Oracle", "### Doc examples", "### Decisions and limits", "### Draft", "### Simulated learner", "## Open questions"];
    assert.deepEqual(headings(searched), ["# Design search: slots-1", ...sections]);
    assert.deepEqual(headings(structural), ["# Design search: struct-1", ...sections]);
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
        "- `yel zob.`: One.",
        "- `yel zeb.`: Two.",
        "",
        "<details><summary>The fresh reader's predictions</summary>",
        "",
        "- accept `yel zob.`: the table",
        "",
        "</details>",
        "",
        "",
      ].join("\n"),
    );
    assert.match(searched, /Did not run: no --learner flag\./);
    assert.match(searched, /Searched: built in process/);
  });

  it("gives the example count and the commands that rewrite them", () => {
    const at = searched.indexOf("It respells 3 doc examples.");
    assert.equal(searched.slice(at, searched.indexOf("### Decisions")), "It respells 3 doc examples.\n\n```sh\nnode scripts/find.mjs --rewrite a\nnode scripts/find.mjs --rewrite b\n```\n\n");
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
