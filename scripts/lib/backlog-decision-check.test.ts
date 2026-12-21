import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { decisionProblems, problemLine } from "./backlog-decision-check.ts";

const ITEM = (n: number, title: string): string =>
  `${n}. **${title}.** The problem.\n   - (a) One.\n   - (b) Two.\n\n   **Class:** blocking, Scope.\n   **Recommendation (high):** (a), it keeps the page.\n`;

const EPIC = { path: "docs/backlog/epics/e.md", text: `# E\n\n**Status:** READY.\n\n## Open decisions\n\n${ITEM(1, "First")}\n${ITEM(2, "Second")}\n${ITEM(3, "Third")}` };
const story = (body: string) => ({ path: "docs/backlog/stories/s.md", text: `---\n{}\n---\nThe part.\n\n${body}` });

describe("decisionProblems", () => {
  it("passes a file in the shape and citations of items that are there, in each form", () => {
    const s = story("Builds decision 2 of `e.md#open-decisions`, decisions 1, 2 and 3 of `e.md#open-decisions` and decisions 1 to 3 of `e.md#open-decisions`.\n\n## Definition of Done\n\n- Decision 3 of `e.md#open-decisions` is built as its User decision says.\n");
    assert.deepEqual(decisionProblems([EPIC, s]), []);
  });

  it("reports a departure from the shape with its file and decision", () => {
    const bad = { ...EPIC, text: EPIC.text.replace("**Class:** blocking, Scope.\n", "") };
    assert.deepEqual(decisionProblems([bad]).map(problemLine), ["docs/backlog/epics/e.md: decision 1: it has no **Class:** line"]);
  });

  it("looks a citation up among the done stories too, and never checks a done story's shape", () => {
    const done = { path: "docs/backlog/done/d.md", text: `---\n{}\n---\nDone.\n\n## Open decisions\n\n1. **Bare.** No class.\n` };
    const s = story("Written from decision 1 of `d.md#open-decisions`, and decision 2 of `d.md#open-decisions`.\n");
    assert.deepEqual(decisionProblems([EPIC, s], [done]).map(problemLine), [
      "docs/backlog/stories/s.md: `decision 2 of `d.md#open-decisions`` cites decision 2, which is no item of `d.md`'s **Open decisions** (it has 1)",
    ]);
  });

  it("reports a citation of a number that is no item, in each form, and of a file that is no epic or story", () => {
    const s = story("Builds decision 4 of `e.md#open-decisions`, decisions 2 and 5 of `e.md#open-decisions`, decisions 3 to 4 of `e.md#open-decisions`, and decision 1 of `gone.md#open-decisions`.\n");
    assert.deepEqual(decisionProblems([EPIC, s]).map(problemLine), [
      "docs/backlog/stories/s.md: `decision 4 of `e.md#open-decisions`` cites decision 4, which is no item of `e.md`'s **Open decisions** (it has 3)",
      "docs/backlog/stories/s.md: `decisions 2 and 5 of `e.md#open-decisions`` cites decision 5, which is no item of `e.md`'s **Open decisions** (it has 3)",
      "docs/backlog/stories/s.md: `decisions 3 to 4 of `e.md#open-decisions`` cites decision 4, which is no item of `e.md`'s **Open decisions** (it has 3)",
      "docs/backlog/stories/s.md: `decision 1 of `gone.md#open-decisions`` names `gone.md`, which is no epic and no story",
    ]);
  });

  it("reports *open decision N* outside an Open decisions section, in any case, and not inside one", () => {
    const s = story(`Open decision 2 is built as the user settled it.\n\n## Open decisions\n\n${ITEM(1, "Which, as open decision 1 asks")}`);
    assert.deepEqual(decisionProblems([s]).map(problemLine), ["docs/backlog/stories/s.md: `Open decision 2` cites a decision as open: write `decision N`, or `decision N of \\`<file>.md#open-decisions\\``"]);
  });
});
