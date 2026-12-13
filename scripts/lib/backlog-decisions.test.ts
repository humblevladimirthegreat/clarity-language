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
    assert.deepEqual(
      got.map((d) => [d.n, d.recommendation, d.confidence]),
      [
        [1, "(a), since the store owns run state.", "high"],
        [2, "count lines, because the build already does.", "medium"],
        [3, null, null],
      ],
    );
    assert.equal(got[0]!.text, SECTION.slice(3, SECTION.indexOf("\n\n2.")));
    assert.equal(got[2]!.text, "**A name.** No basis to choose.");
  });

  it("reads a recommendation with no confidence, a section with no numbered item as one decision, and none in an empty section or one that says none", () => {
    const table: [string, ReturnType<typeof parseDecisions>][] = [
      ["1. **X.** Pick one.\n\n   **Recommendation:** (b), it is shorter.\n", [{ n: 1, text: "**X.** Pick one.\n\n   **Recommendation:** (b), it is shorter.", recommendation: "(b), it is shorter.", confidence: null }]],
      [
        "\nThe phase cannot go on: the parser rejects `x`.\n\n**Recommendation:** (low) drop it.\n",
        [{ n: 1, text: "The phase cannot go on: the parser rejects `x`.\n\n**Recommendation:** (low) drop it.", recommendation: "drop it.", confidence: "low" }],
      ],
      ["  \n", []],
      ["*None.*", []],
    ];
    assert.deepEqual(table.map(([section]) => parseDecisions(section)), table.map(([, want]) => want));
  });
});

const DATE = "2026-12-10";
const ANSWERED = (answer: string): string => `\n\n   **User decision (2026-12-10):** ${answer}\n`;

describe("withAnswer", () => {
  const decisions = parseDecisions(SECTION);
  const second = decisions[1]!;

  it("writes the answer under a decision the story body already holds, and tells an answered decision", () => {
    const body = `Intro.\n\n## Open decisions\n\n${SECTION}\n## Notes\n\nMore.\n`;
    assert.equal(hasAnswer(body, second), false);
    const out = withAnswer(body, { decision: second, answer: "count lines", date: DATE, epic: null });
    assert.equal(out, body.replace("   because the build already does.\n", `   because the build already does.${ANSWERED("count lines")}`));
    assert.deepEqual([hasAnswer(out, second), hasAnswer(out, decisions[0]!)], [true, false]);
    let all = out;
    for (const d of decisions) all = withAnswer(all, { decision: d, answer: "yes", date: DATE, epic: null });
    assert.equal(hasOpenDecision(all), false);
  });

  it("writes each answer once, at the end of the file, in a section it makes, in a section of none, and in an epic with its Status clause", () => {
    const epic = `# An epic\n\n**Status:** REFINING, 2026-12-01.\n\n## Open decisions\n\n${SECTION}`;
    const table: [string, Parameters<typeof withAnswer>[1], string][] = [
      [`## Open decisions\n\n${SECTION}`, { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null }, `## Open decisions\n\n${SECTION.trimEnd()}${ANSWERED("keep it")}`],
      [
        "Intro.\n\n## Scope\n\nThings.\n",
        { decision: second, answer: "count lines", date: DATE, epic: null },
        "Intro.\n\n## Scope\n\nThings.\n\n## Open decisions\n\n2. **What a lint checks.** Two ways to count.\n\n" +
          "   **Recommendation (medium):** count lines,\n   because the build already does.\n\n" +
          "   **User decision (2026-12-10):** count lines\n",
      ],
      [
        "Intro.\n\n**Open decisions:** none.\n\n**Scope:** small.\n",
        { decision: decisions[2]!, answer: "keep it", date: DATE, epic: null },
        "Intro.\n\n**Open decisions:**\n\n3. **A name.** No basis to choose.\n\n   **User decision (2026-12-10):** keep it\n\n**Scope:** small.\n",
      ],
      [
        epic,
        { decision: decisions[0]!, answer: "(a)", date: DATE, epic: "s1" },
        epic
          .replace("**Status:** REFINING, 2026-12-01.", "**Status:** REFINING, 2026-12-01. User decision (2026-12-10), s1, decision 1: (a).")
          .replace("nothing else changes.\n", `nothing else changes.${ANSWERED("(a)")}`),
      ],
      [
        "# An epic\n\n**Status:** REFINING\n\nBody.\n",
        { decision: decisions[2]!, answer: "keep it.", date: DATE, epic: "units.md" },
        "# An epic\n\n**Status:** REFINING. User decision (2026-12-10), units.md, decision 3: keep it.\n\nBody.\n\n" +
          "## Open decisions\n\n3. **A name.** No basis to choose.\n\n   **User decision (2026-12-10):** keep it.\n",
      ],
    ];
    const outs = table.map(([body, input]) => withAnswer(body, input));
    assert.deepEqual(outs, table.map(([, , want]) => want));
    assert.deepEqual(table.map(([, input], i) => withAnswer(outs[i]!, input)), outs);
  });
});
