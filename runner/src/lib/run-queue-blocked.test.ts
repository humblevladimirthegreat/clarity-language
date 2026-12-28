import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseDecisions } from "./backlog-decisions.ts";
import { phaseDecisions, phaseDepartures } from "./run-queue-blocked.ts";

const DECISIONS = ["1. **Copy or cherry-pick?**", "   - (a) copy the files.", "   - (b) cherry-pick the commit.", "", "   **Recommendation:** (a)."].join("\n");

const REPORT = ["# Phase P1", "", "- Status: BLOCKED", "- Blocked: the copy needs a choice", "", "## Open decisions", "", DECISIONS, "", "## Units", "", "- H1 done."].join("\n");

/** One decision built from a report's Blocked field. */
const fromBlocked = (text: string) => [{ n: 1, text: `**${text}** (from the phase report, which gave no options).`, recommendation: null, confidence: null }];

describe("phaseDecisions", () => {
  it("reads the decisions under the Open decisions heading, up to the next section", () => {
    assert.deepEqual(phaseDecisions(REPORT), parseDecisions(DECISIONS));
  });

  it("numbers each item of the section from 1", () => {
    const report = ["## Open decisions", "", "1. **First?** (a) or (b).", "2. **Second?** (a) or (b).", ""].join("\n");
    assert.deepEqual(phaseDecisions(report).map((d) => [d.n, d.text]), [[1, "**First?** (a) or (b)."], [2, "**Second?** (a) or (b)."]]);
  });

  it("builds one decision from the Blocked field when the section is missing, empty or none", () => {
    const noSection = ["# Phase P1", "", "- Status: BLOCKED", "- Blocked: the parser rejects `ka`; options are to add a row or drop the example", "- Units: H1"].join("\n");
    assert.deepEqual(phaseDecisions(noSection), fromBlocked("the parser rejects `ka`; options are to add a row or drop the example"));
    assert.deepEqual(phaseDecisions(["- **Blocked:** a choice", "", "## Open decisions", "", "## Units"].join("\n")), fromBlocked("a choice"));
    assert.deepEqual(phaseDecisions(["- Blocked: a choice", "", "## Open decisions", "", "None.", ""].join("\n")), fromBlocked("a choice"));
  });

  it("still gives one decision with no report", () => {
    assert.deepEqual(phaseDecisions(null), fromBlocked("The phase returned BLOCKED and its report names no blocker"));
  });
});

describe("phaseDepartures", () => {
  it("names each departure of the Open decisions section by its item, or bare when it names none; none without a section, or for none", () => {
    const cases: [string, string[]][] = [
      ["- Blocked: a choice\n", []],
      [["## Open decisions", "", "None.", ""].join("\n"), []],
      [REPORT, ["decision 1: it has no **Class:** line", "decision 1: its recommendation states no confidence: write **Recommendation (high|medium|low):**"]],
      [["## Open decisions", "", "Some prose.", "", "## Units"].join("\n"), ["it holds text but no numbered item, where it holds numbered items or *none*"]],
    ];
    for (const [report, want] of cases) assert.deepEqual(phaseDepartures(report), want, report);
  });
});
