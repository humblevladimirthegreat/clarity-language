/**
 * The discourse-hook rulings (discourse-hooks.md#discourse, #discourse-placements): a hook on `-n` has no reading in a
 * discourse slot, a hook before a clause join has none, and a hook right after a linker, or a second hook right after
 * a clause join, is a discourse hook.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "./classify.js";
import { ConstructionError } from "./enforce.js";
import { hookJobsByPosition } from "./hook-jobs.js";
import { parse } from "./index.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);

function rejectionOf(text: string): string | undefined {
  try {
    parse(text, tables);
    return undefined;
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : `not a ConstructionError: ${String(error)}`;
  }
}

/** Each hook's job, in word order. */
function hookJobs(text: string): string[] {
  return [...hookJobsByPosition(parse(text, tables)).entries()].sort(([a], [b]) => a - b).map(([, job]) => job);
}

describe("discourse-hook rulings", () => {
  it("rejects a hook on -n at the front, after a clause join, and after a linker", () => {
    for (const hook of ["an", "on", "en", "un", "aon", "aen"]) {
      for (const text of [`${hook} zalazun vezuvel.`, `zazozon vowurol xam ${hook} zalazun vezuvel.`, `xahom ${hook} zalazun vezuvel.`]) {
        assert.equal(rejectionOf(text), "discourseHookCall", text);
      }
    }
  });

  it("rejects a hook that ends a clause, before a clause join or at the end of the sentence", () => {
    for (const text of ["zazozon vowurol al xam zalazun vezuvel.", "zazozon vowurol el xal zalazun vezuvel.", "zazozon vowurol al.", "zazozon vowurol bazozon al."]) {
      assert.equal(rejectionOf(text), "hookBeforeJoin", text);
    }
    // A point-back `-r` and an extra-noun hook there still parse.
    for (const text of ["zazozon vowurol aor xam zalazun vezuvel.", "zazozon vowurol al bazozon xam zalazun vezuvel.", "zazozon vowurol bazozon ar."]) {
      assert.equal(rejectionOf(text), undefined, text);
    }
  });

  it("gives a hook right after a linker the discourse job, and a hook + /b/ there its front job", () => {
    assert.deepEqual(hookJobs("xahom al zalazun vezuvel."), ["discourse"]);
    assert.deepEqual(hookJobs("xahom al bazozon zalazun vezuvel."), ["extraNoun"]);
    assert.equal(rejectionOf("xodozel ur bazozon zalazun vezuvel."), "hookResumeNoun");
  });

  it("gives a resume hook + /b/ right after a clause join its front job, so it takes no noun there either", () => {
    for (const text of ["zazozon vowurol xam ur bazozon zalazun vezuvel.", "zazozon vowurol xan ur bazozon zalazun vezuvel."]) {
      assert.equal(rejectionOf(text), "hookResumeNoun", text);
    }
    assert.deepEqual(hookJobs("zazozon vowurol xam ur zalazun vezuvel."), ["discourse"]);
  });

  it("gives a second hook right after a clause join the discourse job, as at the front", () => {
    assert.deepEqual(hookJobs("zazozon vowurol xam al el zalazun vezuvel."), ["discourse", "discourse"]);
    assert.deepEqual(hookJobs("al el zalazun vowurol."), ["discourse", "discourse"]);
  });
});
