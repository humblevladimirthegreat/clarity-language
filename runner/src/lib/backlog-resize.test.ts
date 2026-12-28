import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { BUSY, fileText, ID, NEW, RAN, SCENES, STORY_REL } from "./git-scenes/backlog-resize.ts";

/** The time the replay's store stamps a command with. */
const AT = "2026-01-02T03:04:05.000Z";

describe("resize", () => {
  it("changes the size line alone, commits the file alone on main, and records the change with the --after story; the doctor notes a file that differs from it", () => {
    const { result, after, files, doctorLines } = replay(SCENES, "onMain").result;
    assert.deepEqual(result, { ok: true, commit: result.ok ? result.commit : "", own: false, from: 2 });
    assert.deepEqual(after, {
      text: fileText(4),
      subjects: [`${ID}: size 2 to 4 (the map)`, "base"],
      sizes: [{ from: 2, to: 4, reason: "the map", after: { id: RAN, size: 1, phases: 3 }, phase: null, by: "agent", at: AT }],
      branch: "main",
    });
    assert.equal(files, STORY_REL);
    assert.deepEqual(doctorLines, [
      { check: "size", subject: ID, problem: `${ID}'s file has size 5, and its last resize (${AT}) set 4`, fix: `npm run backlog -- resize ${ID} <n> --reason "<why>", or set the file's size to 4`, severity: "note" },
    ]);
  });

  it("refuses a story under way, a size below 1, an empty reason, a file main lacks and the size the file holds, writing nothing", () => {
    const { results, text, subjects, sizes } = replay(SCENES, "refused").result;
    assert.deepEqual(results, [
      { ok: false, reason: `story ${BUSY} is running: only its own run resizes it, from its run worktree` },
      { ok: false, reason: "a size is a whole number from 1, not 0" },
      { ok: false, reason: "a resize needs a reason (--reason)" },
      { ok: false, reason: `story ${NEW}'s file is not on main yet: set its size in the file` },
      { ok: false, reason: `story ${ID} is size 2 already` },
    ]);
    assert.deepEqual([text, subjects, sizes], [fileText(2), ["base"], undefined]);
  });

  it("from the story's own run, commits on its run branch and records the phase, main's file left as it was", () => {
    const { result, text, onMain, subjects, sizes, branch } = replay(SCENES, "ownRun").result;
    assert.deepEqual(result, { ok: true, commit: result.ok ? result.commit : "", own: true, from: 2 });
    assert.deepEqual([text, onMain, branch], [fileText(7), fileText(2).trimEnd(), `run/${ID}`]);
    assert.deepEqual(subjects, [`${ID}: size 2 to 7 (the map: C1 95k, C2 40k)`, "base"]);
    assert.deepEqual(sizes, [{ from: 2, to: 7, reason: "the map: C1 95k, C2 40k", after: null, phase: "1", by: "agent", at: AT }]);
  });
});
