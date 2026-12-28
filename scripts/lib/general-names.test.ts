// The general-names rule: what counts as a part of this project on a page of the runner, and which texts it reads.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { GENERAL_PAGES, generalNames, projectNames } from "./general-names.ts";

const spans = (text: string): string[] => projectNames(text).map(({ span }) => span);

describe("projectNames", () => {
  it("finds the language, its tools, the project's scripts, paths and pages", () => {
    assert.deepEqual(spans("The Grammar and the parsers"), ["Grammar", "parsers"]);
    assert.deepEqual(spans("run `npm run -s verify -- --changed`, then `npm test -- FILE`"), ["npm run -s verify", "npm test"]);
    assert.deepEqual(spans("edit `src/x.ts` or `data/a.csv`"), ["src/x.ts", "data/a.csv"]);
    assert.deepEqual(spans("see [a](lexicon.md#x) and [b](../doc-style.md)"), ["lexicon", "doc-style", "](lexicon.md#x)", "](../doc-style.md)"]);
  });

  it("passes the runner's commands, pages and paths", () => {
    assert.deepEqual(spans("`npm run -s backlog -- next`, `npm run unit-worktree -- add C1`, [q](queues.md#the-gate), [s](../project-settings.md#checks), [o](../../../.claude/agents/phase-owner.md), `scripts/lib/x.ts`, `tmp/data/x`"), []);
  });

  it("gives each name's line", () => {
    assert.deepEqual(projectNames("one\ntwo Ageben"), [{ line: 2, span: "Ageben" }]);
  });
});

describe("generalNames", () => {
  it("reads the runner's pages alone", () => {
    const page = (file: string) => ({ file, text: "the lexicon" });
    const found = generalNames([page("docs/meta/procedures/queues.md"), page("docs/meta/procedures/lexicon.md"), page(".runner/rules/queues.md")], "/nowhere");
    assert.deepEqual(found.map(({ file }) => file), ["docs/meta/procedures/queues.md"]);
  });

  it("lists pages that exist", () => {
    assert.deepEqual(GENERAL_PAGES.filter((name) => !existsSync(join(REPO_ROOT, `docs/meta/procedures/${name}.md`))), []);
  });
});
