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
import { ab } from "../ageben-marks.js";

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
  it(ab("rejects a hook on -n in a discourse slot, a hook that ends a clause, and a resume hook + /b/ after a linker or join", "-n"), () => {
    const cases: [string, string | undefined][] = [
      // A hook on -n at the front, after a clause join, after a linker, and after a stand-in.
      ...[ab("an"), ab("un"), ab("aon")].flatMap((hook): [string, string][] =>
        [ab(`${hook} zalazun vezuvel.`), ab(`zazozon vowurol xam ${hook} zalazun vezuvel.`), ab(`xahom ${hook} zalazun vezuvel.`), ab(`zazozon varn ${hook} zalazun vezuvel.`)].map((text) => [text, "discourseHookCall"]),
      ),
      // A hook that ends a clause, before a clause join or at the end of the sentence.
      [ab("zazozon vowurol al xam zalazun vezuvel."), "hookBeforeJoin"],
      [ab("zazozon vowurol el xal zalazun vezuvel."), "hookBeforeJoin"],
      [ab("zazozon vowurol al."), "hookBeforeJoin"],
      [ab("zazozon vowurol bazozon al."), "hookBeforeJoin"],
      // A point-back `-r` and an extra-noun hook there still parse.
      [ab("zazozon vowurol aor xam zalazun vezuvel."), undefined],
      [ab("zazozon vowurol al blazozon xam zalazun vezuvel."), undefined],
      [ab("zazozon vowurol bazozon ar."), undefined],
      // A resume hook + /b/ right after a linker or a clause join has its front job, so it takes no noun there.
      [ab("xodozel ur blazozon zalazun vezuvel."), "hookResumeNoun"],
      [ab("zazozon vowurol xam ur blazozon zalazun vezuvel."), "hookResumeNoun"],
      [ab("zazozon vowurol xan ur blazozon zalazun vezuvel."), "hookResumeNoun"],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, rejectionOf(text)]),
      cases,
    );
  });

  it("gives a hook right after a linker, a clause join or a stand-in the discourse job, a second one too, and a hook + /b/ there its front job", () => {
    const cases: [string, string[]][] = [
      [ab("zazozon vowurol. xahom al zalazun vezuvel."), ["discourse"]],
      // The linker's clause opens a clause join.
      [ab("zazozon vowurol. xahom al zalazun vezuvel xam zahelan vowurol."), ["discourse"]],
      // The sentence a stand-in points to, a speech-act verb's too, opens as the front of a sentence does.
      [ab("zalazun varn ul vehohel."), ["discourse"]],
      [ab("zalazun varn er vehohel."), ["discourse"]],
      [ab("zalazun varn al ul zahelan vehohel."), ["discourse", "discourse"]],
      [ab("zalazun vayebel darl ul dodozel vehohel."), ["discourse"]],
      [ab("zalazun vehohel thahum blarl al zazozon vowurol."), ["discourse"]],
      [ab("zalazun varn al vehohel xam zahelan vowurol."), ["discourse"]],
      [ab("zalazun varn el blohahal zahelan vehohel."), ["extraNoun"]],
      // A hook with its A before it stays between its two phrases.
      [ab("zalazun varn vowurol ul vehohel."), ["clause"]],
      [ab("zalazun varn zahelan vowurol ul vehohel."), ["clause"]],
      [ab("zazozon vowurol. xahom al blazozon zalazun vezuvel."), ["extraNoun"]],
      [ab("zazozon vowurol xam ur zalazun vezuvel."), ["discourse"]],
      [ab("zazozon vowurol xam al el zalazun vezuvel."), ["discourse", "discourse"]],
      [ab("zazozon vowurol. al el zalazun vowurol."), ["discourse", "discourse"]],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, hookJobs(text)]),
      cases,
    );
  });
});
