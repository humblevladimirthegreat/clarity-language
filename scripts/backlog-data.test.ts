/**
 * The repo's own product backlog passes the checks its files alone answer (`.runner/node_modules/story-runner/docs/backlog.md#story-checks`):
 * every story file parses, ids are unique and match file names, every link names a story, no `after` cycle, every story
 * not done names an epic in an epic folder or none. A missing priority is not a problem. Each standing epic's **Source:**
 * file names `urgent` in an item's head only as the tag (`backlog.md#follow-ups`), and each **Passes:** file parses
 * (`standing-epics.md#the-epic-file`). Every epic and every story not done
 * keeps its **Open decisions** in the one shape, and each citation of a decision names an item that is there, in an epic
 * or a story, done or not. The check
 * reads no store, so it passes in a clone that has none. It also warns, and never fails, on a story whose areas leave
 * out one that its **Files:** are in; `npm test` prints the warning of a run that passes.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { areaWarnings } from "./lib/backlog-areas-check.ts";
import { backlogDecisionFiles, backlogDoneDecisionFiles, decisionProblems, problemLine } from "./lib/backlog-decision-check.ts";
import { loadFiles, urgentTagProblems, validateFiles } from "../.runner/node_modules/story-runner/src/exports/backlog.ts";
import { checkoutAt } from "./lib/checkouts.ts";
import { PASSES_REL, readPasses } from "./lib/full-check-passes.ts";

describe("backlog data", () => {
  it("the repo's backlog has no problem", () => {
    assert.deepEqual(validateFiles(loadFiles(checkoutAt(REPO_ROOT), new Date())), []);
  });

  it("warns on a story whose areas leave out one that its files are in", () => {
    for (const line of areaWarnings(loadFiles(checkoutAt(REPO_ROOT), new Date()))) console.log(line);
  });

  it("each Source file's items spell the urgent tag in its one shape", () => {
    const sources = [...loadFiles(checkoutAt(REPO_ROOT), new Date()).epics.values()].flatMap((e) => e.standing?.source ?? []);
    assert.ok(sources.includes("docs/backlog/follow-ups.md"), "the follow-ups epic names its Source file");
    assert.deepEqual(sources.flatMap((source) => urgentTagProblems(readFileSync(join(REPO_ROOT, source), "utf8"), source)), []);
  });

  it("each Passes file parses", () => {
    const files = [...loadFiles(checkoutAt(REPO_ROOT), new Date()).epics.values()].flatMap((e) => e.standing?.passes ?? []);
    assert.deepEqual(files, [PASSES_REL], "the full check's epic names its passes");
    for (const file of files) readPasses(REPO_ROOT, file);
  });

  it("each epic's and story's decisions keep the one shape, and each citation names an item", () => {
    const root = checkoutAt(REPO_ROOT);
    const files = backlogDecisionFiles(root);
    assert.ok(files.some((f) => f.path === "docs/backlog/follow-ups.md"), "a Source file's items are read too, since a refill quotes them");
    assert.deepEqual(decisionProblems(files, backlogDoneDecisionFiles(root)).map(problemLine), []);
  });
});
