/**
 * The discourse-hook rulings (discourse-hooks.md#discourse, #discourse-placements): a hook on `-n` has no reading in a
 * discourse slot, a hook before a clause join has none, and a hook right after a linker, or a second hook right after
 * a clause join, is a discourse hook.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ConstructionError } from "./enforce.js";
import { hookJobsByPosition } from "./hook-jobs.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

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
  it("rejects a hook on -n in a discourse slot, a hook that ends a clause, and a resume hook + /b/ after a linker or join", () => {
    const cases: [string, string | undefined][] = [
      // A hook on -n at the front, after a clause join, and after a linker.
      ...["an", "un", "aon"].flatMap((hook): [string, string][] =>
        [`${hook} zalazun vezuvel.`, `zazozon vowurol xam ${hook} zalazun vezuvel.`, `xahom ${hook} zalazun vezuvel.`].map((text) => [text, "discourseHookCall"]),
      ),
      // A hook that ends a clause, before a clause join or at the end of the sentence.
      ["zazozon vowurol al xam zalazun vezuvel.", "hookBeforeJoin"],
      ["zazozon vowurol el xal zalazun vezuvel.", "hookBeforeJoin"],
      ["zazozon vowurol al.", "hookBeforeJoin"],
      ["zazozon vowurol bazozon al.", "hookBeforeJoin"],
      // A point-back `-r` and an extra-noun hook there still parse.
      ["zazozon vowurol aor xam zalazun vezuvel.", undefined],
      ["zazozon vowurol al blazozon xam zalazun vezuvel.", undefined],
      ["zazozon vowurol bazozon ar.", undefined],
      // A resume hook + /b/ right after a linker or a clause join has its front job, so it takes no noun there.
      ["xodozel ur blazozon zalazun vezuvel.", "hookResumeNoun"],
      ["zazozon vowurol xam ur blazozon zalazun vezuvel.", "hookResumeNoun"],
      ["zazozon vowurol xan ur blazozon zalazun vezuvel.", "hookResumeNoun"],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, rejectionOf(text)]),
      cases,
    );
  });

  it("gives a hook right after a linker or a clause join the discourse job, a second one too, and a hook + /b/ there its front job", () => {
    const cases: [string, string[]][] = [
      ["zazozon vowurol. xahom al zalazun vezuvel.", ["discourse"]],
      ["zazozon vowurol. xahom al blazozon zalazun vezuvel.", ["extraNoun"]],
      ["zazozon vowurol xam ur zalazun vezuvel.", ["discourse"]],
      ["zazozon vowurol xam al el zalazun vezuvel.", ["discourse", "discourse"]],
      ["zazozon vowurol. al el zalazun vowurol.", ["discourse", "discourse"]],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, hookJobs(text)]),
      cases,
    );
  });
});
