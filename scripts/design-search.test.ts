import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { candidateLines, costLines } from "./design-search.js";
import { RANKED_TERMS, type Cost, type Terms } from "./lib/design-search/cost.js";

const terms: Terms = { exceptions: 3, rules: 5, inventory: 7, speaker: 9, listener: 2, singability: 1 };
const parts = { listed: 3, traitDiffs: 0, unpredicted: 0, rows: 5, wordRules: 0, predicates: 0, closedWords: 1, pairings: 6 };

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
