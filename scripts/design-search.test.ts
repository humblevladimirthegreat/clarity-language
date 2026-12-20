import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backtestLines, candidateLines, checkLines, costLines, exampleQuery, factsLines, holesLines, movesLines, rewriteCommand } from "./design-search.js";
import { RANKED_TERMS, type Cost, type Terms } from "./lib/design-search/cost.js";
import type { Cell, SetSpace } from "./lib/design-search/form-space.js";
import type { Hole } from "./lib/design-search/holes.js";

const terms: Terms = { exceptions: 3, rules: 5, inventory: 7, speaker: 9, listener: 2, singability: 1 };
const parts = { listed: 3, traitDiffs: 0, unpredicted: 0, departures: 0, rows: 5, wordRules: 0, predicates: 0, closedWords: 1, pairings: 6 };

describe("design-search --cost lines", () => {
  it("prints the ranked terms in order, the reported terms apart, and no total, weight or score", () => {
    const lines = costLines({ name: "joins", searchable: true, terms, parts } satisfies Cost);
    assert.equal(lines[0], "joins: exceptions 3, rules 5, inventory 7, speaker 9");
    assert.equal(lines[2], "  reported: listener 2, singability 1");
    assert.ok(!/total|weight|score/i.test(lines.join("\n")));
    assert.match(costLines({ name: "compounds", searchable: false, terms, parts })[1]!, /not searchable/);
  });

  it("prints each term before and after a candidate, and its verdict", () => {
    const lines = candidateLines("probe", terms, { ...terms, exceptions: 4, speaker: 1, listener: 3 });
    assert.deepEqual(lines.slice(1, 1 + RANKED_TERMS.length), ["  exceptions: 3 -> 4 (+1)", "  rules: 5 -> 5", "  inventory: 7 -> 7", "  speaker: 9 -> 1 (-8)"]);
    assert.equal(lines.at(-1), "  verdict: trade (speaker -8); worsens listener");
    assert.ok(!/total|weight|score/i.test(lines.join("\n")));
  });
});

describe("design-search --facts, --holes and --check lines", () => {
  it("prints each family's cells by state, each set with no cells, and each family not searchable", () => {
    const cell = (spelling: string, state: Cell["state"]): Cell => ({ family: "hooks", set: "closed.fixture", position: "word", spelling, state, probe: `${spelling} zalazun.`, letter: "", vowels: spelling[0]!, ending: spelling.slice(1) });
    const spaces = new Map<string, SetSpace[]>([
      ["hooks", [{ family: "hooks", set: "closed.fixture", cells: [cell("al", "live"), cell("un", "free")] }, { family: "hooks", set: "parser.TIME_HOOKS", cells: [], why: "no accept witness of its rows spells a member" }]],
      ["compounds", []],
    ]);
    const lines = factsLines(spaces, [{ family: "hooks", paradigms: [] }, { family: "compounds", paradigms: [], notSearchable: "its rows name no inventory set" }], "tmp/out/facts.lp");
    assert.deepEqual(lines, [
      "wrote 2 cells of 2 families to tmp/out/facts.lp",
      "hooks: 1 live, 0 closed, 0 open, 0 taken, 1 free",
      "  parser.TIME_HOOKS: no cells (no accept witness of its rows spells a member)",
      "compounds: 0 live, 0 closed, 0 open, 0 taken, 0 free",
      "not searchable:",
      "  compounds: its rows name no inventory set",
    ]);
  });

  it("prints each hole under its paradigm with its reading, job, terms and rate", () => {
    const hole: Hole = { family: "hooks", paradigm: "closed.fixture by ending", set: "closed.fixture", spelling: "un", position: "word", state: "free", reading: "from, named", job: "fromNamed", terms: { exceptions: 0, rules: 0, inventory: 0, speaker: 6 }, rate: 6 };
    assert.deepEqual(holesLines([hole, { ...hole, spelling: "on", state: "open", row: "fixture.on", reading: "on, named", job: "onNamed" }]), [
      "2 holes",
      "hooks closed.fixture by ending:",
      '  un (free, word): "from, named" (fromNamed); exceptions +0, rules +0, inventory +0, speaker +6; rate 6, its set\'s',
      '  on (open fixture.on, word): "on, named" (onNamed); exceptions +0, rules +0, inventory +0, speaker +6; rate 6, its set\'s',
    ]);
  });

  it("prints the backtest's agreement, each pair, and a miss with both lists of terms", () => {
    const entries = [
      { entry: "Kept", tag: "measurable", why: "w" },
      { entry: "Missed", tag: "measurable", why: "w" },
      { entry: "Felt", tag: "aims", why: "w" },
    ] as const;
    const pairs = [
      { entry: "Kept", chosen: terms, rejected: { ...terms, exceptions: 4 }, verdict: { verdict: "worse", term: "exceptions", by: 1 }, agrees: true },
      { entry: "Missed", chosen: terms, rejected: { ...terms, inventory: 6 }, verdict: { verdict: "improvement", term: "inventory", by: -1 }, agrees: false },
    ] as const;
    assert.deepEqual(backtestLines(entries, pairs), [
      "backtest: 1 of 2 measurable entries agree; left out: 1 aims, 0 not encodable",
      "  agrees: Kept (rejected against chosen: worse, exceptions +1)",
      "  miss: Missed (rejected against chosen: improvement, inventory -1)",
      "    chosen: exceptions 3, rules 5, inventory 7, speaker 9; reported: listener 2, singability 1",
      "    rejected: exceptions 3, rules 5, inventory 6, speaker 9; reported: listener 2, singability 1",
    ]);
  });

  it("prints each hard constraint a candidate breaks, a closed cell as blocked by its decision", () => {
    assert.deepEqual(checkLines("probe", []), ["candidate probe: breaks no hard constraint"]);
    assert.deepEqual(checkLines("probe", [{ kind: "blocked", set: "closed.fixture", job: "in", detail: "D-1" }]), ["candidate probe: 1 refused", "  closed.fixture.in: blocked by D-1"]);
  });
});

describe("design-search --moves lines", () => {
  it("prints each list under its title, each move with its terms before and after, its blocks, and the doc examples for information", () => {
    const before = { exceptions: 2, rules: 0, inventory: 6, speaker: 6 };
    const found = { move: "m", kind: "swap" as const, name: "cell swap: parser.TOY twoFar and twoNear", candidate: { name: "c" }, before, after: { ...before, exceptions: 0 } };
    const result = { families: ["toy"], base: before, improvements: [found], trades: [], notRobust: [], blocked: [{ ...found, why: ["parser.TOY.twoFar: blocked by D-1"] }], fills: [], refused: ["parser.TOY.twoNear: taken (fake)"], notes: ["split: over the limit"] };
    const terms = "    exceptions 2 -> 0, rules 0 -> 0, inventory 6 -> 6, speaker 6 -> 6";
    const examples = "    doc examples respelled: 3 (for information: migration is no term)";
    assert.deepEqual(movesLines(result, () => 3), [
      "moves of toy: 1 improvements, 0 trades, 0 not robust, 1 blocked",
      "split: over the limit",
      "now: exceptions 2, rules 0, inventory 6, speaker 6",
      "improvements:",
      `  ${found.name}`,
      terms,
      examples,
      "trades:",
      "  none",
      "not robust:",
      "  none",
      "blocked:",
      `  ${found.name}`,
      terms,
      "    parser.TOY.twoFar: blocked by D-1",
      examples,
      "refused by the check before a build: 1",
      "  parser.TOY.twoNear: taken (fake)",
    ]);
  });

  it("counts a member's doc examples by where its set sits", () => {
    const queries = [exampleQuery("overlay.phasal", "afterLetter:h", "avem"), exampleQuery("parser.JOIN_SERIES", "middle:v", "ua"), exampleQuery("parser.HOOK_EXTRA_NOUN", "ending", "al"), exampleQuery("closed.pronoun", "afterLetter:z", "uwen"), exampleQuery("closed.polar", "word", "yael")];
    assert.deepEqual(queries, ["--word overlay=avem", "--word series=ua", "--word form=al", "--word raw=zuwen", "--word raw=yael"]);
  });

  it("gives the dossier the find.mjs command that rewrites a member's examples", () => {
    assert.equal(rewriteCommand("parser.JOIN_SERIES", "middle:v", "ua", "oa"), "node scripts/find.mjs --word series=ua --map series=ua:oa --write");
    assert.equal(rewriteCommand("closed.pronoun", "afterLetter:z", "uwen", "uwan"), "node scripts/find.mjs --word raw=zuwen --map raw=zuwen:zuwan --write");
  });
});
