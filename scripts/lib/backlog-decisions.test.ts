import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { hasOpenDecision } from "./backlog.ts";
import { hasAnswer, parseDecisions, withAnswer } from "./backlog-decisions.ts";

const SECTION = [
  "1. **Where the flag goes.** The runner needs one place.",
  "   - **(a)** On the record.",
  "   - **(b)** In the file.",
  "",
  "   **Recommendation:** **(high)** (a), since the store owns run state.",
  "   *If accepted:* nothing else changes.",
  "",
  "2. **What a lint checks.** Two ways to count.",
  "",
  "   **Recommendation (medium):** count lines,",
  "   because the build already does.",
  "",
  "3. **A name.** No basis to choose.",
  "",
].join("\n");

describe("parseDecisions", () => {
  it("reads numbered decisions with and without recommendations and confidences", () => {
    const got = parseDecisions(SECTION);
    assert.equal(got.length, 3);
    assert.deepEqual(
      got.map((d) => [d.n, d.recommendation, d.confidence]),
      [
        [1, "(a), since the store owns run state.", "high"],
        [2, "count lines, because the build already does.", "medium"],
        [3, null, null],
      ],
    );
    assert.equal(got[0]!.text.split("\n")[0], "**Where the flag goes.** The runner needs one place.");
    assert.ok(got[0]!.text.includes("   - **(b)** In the file."));
    assert.ok(got[0]!.text.endsWith("nothing else changes."));
    assert.equal(got[2]!.text, "**A name.** No basis to choose.");
  });

  it("reads a recommendation with no confidence", () => {
    const [d] = parseDecisions("1. **X.** Pick one.\n\n   **Recommendation:** (b), it is shorter.\n");
    assert.equal(d!.recommendation, "(b), it is shorter.");
    assert.equal(d!.confidence, null);
  });

  it("takes a section with no numbered item as one decision", () => {
    const got = parseDecisions("\nThe phase cannot go on: the parser rejects `x`.\n\n**Recommendation:** (low) drop it.\n");
    assert.deepEqual(got, [
      { n: 1, text: "The phase cannot go on: the parser rejects `x`.\n\n**Recommendation:** (low) drop it.", recommendation: "drop it.", confidence: "low" },
    ]);
  });

  it("gives none for an empty section or one that says none", () => {
    assert.deepEqual(parseDecisions("  \n"), []);
    assert.deepEqual(parseDecisions("*None.*"), []);
  });
});

const DATE = "2026-12-10";

describe("withAnswer", () => {
  const decisions = parseDecisions(SECTION);
  const second = decisions[1]!;

  it("writes the answer under a decision the story body already holds", () => {
    const body = `Intro.\n\n## Open decisions\n\n${SECTION}\n## Notes\n\nMore.\n`;
    assert.equal(hasAnswer(body, second), false);
    const out = withAnswer(body, { decision: second, answer: "count lines", date: DATE, epic: null });
    assert.ok(out.includes("   because the build already does.\n\n   **User decision (2026-12-10):** count lines\n\n3. **A name.**"));
    assert.ok(out.endsWith("## Notes\n\nMore.\n"));
    assert.equal(hasAnswer(out, second), true);
    assert.equal(hasAnswer(out, decisions[0]!), false);
    assert.equal(withAnswer(out, { decision: second, answer: "count lines", date: DATE, epic: null }), out);
    let all = out;
    for (const d of decisions) all = withAnswer(all, { decision: d, answer: "yes", date: DATE, epic: null });
    assert.equal(hasOpenDecision(all), false);
  });

  it("answers the last decision of a section that runs to the end of the file", () => {
    const body = `## Open decisions\n\n${SECTION}`;
    const out = withAnswer(body, { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null });
    assert.ok(out.endsWith("3. **A name.** No basis to choose.\n\n   **User decision (2026-12-10):** keep it\n"));
    assert.equal(withAnswer(out, { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null }), out);
  });

  it("makes the section in a story body that has none", () => {
    const body = "Intro.\n\n## Scope\n\nThings.\n";
    const out = withAnswer(body, { decision: second, answer: "count lines", date: DATE, epic: null });
    assert.equal(
      out,
      "Intro.\n\n## Scope\n\nThings.\n\n## Open decisions\n\n2. **What a lint checks.** Two ways to count.\n\n" +
        "   **Recommendation (medium):** count lines,\n   because the build already does.\n\n" +
        "   **User decision (2026-12-10):** count lines\n",
    );
    assert.equal(hasAnswer(out, second), true);
    assert.equal(hasOpenDecision(out), false);
    assert.equal(withAnswer(out, { decision: second, answer: "count lines", date: DATE, epic: null }), out);
  });

  it("adds the decision to a section of none", () => {
    const body = "Intro.\n\n**Open decisions:** none.\n\n**Scope:** small.\n";
    const out = withAnswer(body, { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null });
    assert.equal(
      out,
      "Intro.\n\n**Open decisions:**\n\n3. **A name.** No basis to choose.\n\n   **User decision (2026-12-10):** keep it\n\n**Scope:** small.\n",
    );
    assert.equal(withAnswer(out, { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null }), out);
  });

  it("writes an epic's answer and its Status clause", () => {
    const epic = `# An epic\n\n**Status:** REFINING, 2026-12-01.\n\n## Open decisions\n\n${SECTION}`;
    const input = { decision: decisions[0]!, answer: "(a)", date: DATE, epic: "s1" };
    const out = withAnswer(epic, input);
    assert.ok(out.includes("**Status:** REFINING, 2026-12-01. User decision (2026-12-10), s1, decision 1: (a).\n"));
    assert.ok(out.includes("nothing else changes.\n\n   **User decision (2026-12-10):** (a)\n\n2. **What a lint"));
    assert.equal(withAnswer(out, input), out);
  });

  it("writes an epic's decision it lacks and makes its section", () => {
    const epic = "# An epic\n\n**Status:** REFINING\n\nBody.\n";
    const input = { decision: decisions[2]!, answer: "keep it.", date: DATE, epic: "units.md" };
    const out = withAnswer(epic, input);
    assert.equal(
      out,
      "# An epic\n\n**Status:** REFINING. User decision (2026-12-10), units.md, decision 3: keep it.\n\nBody.\n\n" +
        "## Open decisions\n\n3. **A name.** No basis to choose.\n\n   **User decision (2026-12-10):** keep it.\n",
    );
    assert.equal(withAnswer(out, input), out);
  });
});
