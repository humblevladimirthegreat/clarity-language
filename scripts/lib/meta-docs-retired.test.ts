/** Tests of the `retired-terms` rule: a finding, an exempt hit, and the history files and test strings it does not read. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isRetiredSource, RETIRED_TERMS, retiredTerms, type RetiredTerm, scanRetired } from "./meta-docs-retired.ts";

const OLD: RetiredTerm = {
  term: /(?<![\w-])old desk\b/gi,
  use: "the new desk",
  since: "2026-12-11",
  exempt: [{ file: "scripts/lib/migrate.ts", why: "reads the old desk" }],
};
const FOLDER: RetiredTerm = { term: "docs/gone", use: "nothing: drop the path", since: "2026-12-11", exempt: [] };

/** The findings of `text` in `file` as `line span (note)` strings. */
function found(text: string, file: string, terms: readonly RetiredTerm[] = [OLD, FOLDER]): string[] {
  return retiredTerms([{ file, text }], terms).map((f) => `${f.line} ${f.span} (${f.note})`);
}

describe("retiredTerms", () => {
  it("finds a term on a meta page, in code and in an epic, with what to say instead", () => {
    assert.deepEqual(found("# Page\n\nThe Old desk holds it.", "docs/meta/procedures/x.md"), ["3 Old desk (say: the new desk)"]);
    assert.deepEqual(found("// reads docs/gone/a.md\nconst a = 'the old desk';", "src/a.ts"), [
      "1 docs/gone (say: nothing: drop the path)",
      "2 old desk (say: the new desk)",
    ]);
    assert.deepEqual(found("Status: the old desk.", "docs/backlog/epics/e.md"), ["1 old desk (say: the new desk)"]);
  });
  it("leaves a live name the regex keeps out", () => {
    assert.deepEqual(found("// the run-old desk and the old desks", "src/a.ts"), []);
  });
  it("passes a hit in an exempt file, and reports the entry as used", () => {
    const sources = [{ file: "scripts/lib/migrate.ts", text: "// moves the old desk" }];
    const { findings, used } = scanRetired(sources, [OLD]);
    assert.deepEqual(findings, []);
    assert.deepEqual([...used], [OLD.exempt[0]]);
    assert.equal(scanRetired([{ file: "src/a.ts", text: "// nothing old" }], [OLD]).used.size, 0);
  });
  it("reads a test file's comments and test names, not its fixture strings", () => {
    const text = 'it("keeps the old desk", () => {\n  check("the old desk");\n}); // the old desk\n';
    assert.deepEqual(found(text, "scripts/a.test.ts"), ["1 old desk (say: the new desk)", "3 old desk (say: the new desk)"]);
  });
  it("reads no history: record files, done stories, ideas, follow-ups, agent decisions, plans", () => {
    for (const file of [
      "docs/meta/optimization-ledger.md",
      "docs/meta/design-decisions.md",
      "docs/backlog/done/s.md",
      "docs/backlog/ideas/i.md",
      "docs/backlog/follow-ups.md",
      "docs/backlog/agent-decisions.md",
      "docs/backlog/stories/s.md",
      "docs/plans/active/s.md",
      "docs/grammar/beginner/clause.md",
      "scripts/lib/meta-docs-retired.ts",
    ]) {
      assert.equal(isRetiredSource(file), false, file);
      assert.deepEqual(found("the old desk", file), [], file);
    }
    for (const file of ["AGENTS.md", ".claude/agents/worker.md", "docs/meta/meta-docs.md", "docs/backlog/epics/e.md", "scripts/a.mjs", "src/a.vue"]) {
      assert.equal(isRetiredSource(file), true, file);
    }
  });
});

describe("RETIRED_TERMS", () => {
  it("gives each term what to say, a date, and a reason for each exempt file", () => {
    for (const term of RETIRED_TERMS) {
      assert.ok(term.use.length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(term.since), String(term.term));
      for (const e of term.exempt) assert.ok(e.why.length > 0 && isRetiredSource(e.file), e.file);
    }
  });
});
