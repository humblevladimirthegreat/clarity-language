import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../../src/repo-paths.js";
import { checkedBacktest, DECISIONS_PAGE, readBacktest, rejectedHeadings, tagProblems } from "./backtest.js";

const page = ["# Design decisions", "## By design", "### Not this one", "## Rejected alternatives", "### Plain", "text", "### With an id {#with-id}", "## Later"].join("\n");

describe("design-search backtest tags", () => {
  it("tags every entry under Rejected alternatives of the decisions page, and only those", () => {
    const headings = rejectedHeadings(readFileSync(join(REPO_ROOT, DECISIONS_PAGE), "utf8"));
    assert.ok(headings.length > 0);
    assert.deepEqual(tagProblems(readBacktest(), headings), []);
  });

  it("reads the headings of the section only, each without its id", () => {
    assert.deepEqual(rejectedHeadings(page), ["Plain", "With an id"]);
  });

  it("fails an entry with no tag, a tag naming no entry, and one tagged twice", () => {
    const entries = checkedBacktest({ entries: [{ entry: "Plain", tag: "aims", why: "w" }, { entry: "Gone", tag: "aims", why: "w" }, { entry: "Gone", tag: "aims", why: "w" }] }, "fixture");
    const problems = tagProblems(entries, rejectedHeadings(page));
    assert.equal(problems.length, 4);
    assert.match(problems[0]!, /"With an id" has no tag/);
    assert.match(problems.at(-1)!, /"Gone" is tagged twice/);
  });

  it("needs both candidates on a measurable entry, and none on another", () => {
    assert.throws(() => checkedBacktest({ entries: [{ entry: "Plain", tag: "measurable", why: "w", chosen: { name: "c" } }] }, "fixture"), /needs its "chosen" and "rejected"/);
    assert.throws(() => checkedBacktest({ entries: [{ entry: "Plain", tag: "aims", why: "w", chosen: { name: "c" } }] }, "fixture"), /takes no candidate/);
    assert.throws(() => checkedBacktest({ entries: [{ entry: "Plain", tag: "cheap", why: "w" }] }, "fixture"), /is not one of/);
  });
});
