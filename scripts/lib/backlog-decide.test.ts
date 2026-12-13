import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { ANSWERED, EPIC, EPIC_REL, EPIC_TEXT, ID, NOW, SCENES, STORY_REL, STORY_TEXT } from "./git-scenes/backlog-decide.ts";

/** The `git commit` of `path` with `message`, as `commitFiles` runs it. */
const commitOf = (message: string, path: string): string => `commit --only --quiet -m ${message} -- ${path}`;

/** The commits among `calls`. */
const commitsOf = (calls: string[]): string[] => calls.filter((c) => c.startsWith("commit "));

describe("decide", () => {
  it("run twice for one decision, adds one answer line and one event", () => {
    const { first, second, calls, head, text, answers, answer } = replay(SCENES, "twice").result;
    assert.ok(first.ok && second.ok, JSON.stringify([first, second]));
    assert.deepEqual([first.commit, first.answered, first.lifted], [head, [1], false]);
    assert.deepEqual([second.commit, second.already], [null, [1]]);
    assert.equal(text.match(/\*\*User decision \(2026-12-10\):\*\* A\./g)?.length, 1);
    assert.ok(!text.includes("B, after all"));
    assert.equal(answers, 1);
    // One commit in all: the second run finds the answer in the file and runs no git.
    assert.deepEqual(calls, [`ls-files -s -z -- ${STORY_REL}`, `add --all -- ${STORY_REL}`, commitOf(`${ID}: user decision 1`, STORY_REL), "rev-parse HEAD"]);
    assert.deepEqual(answer, { text: "A.", accepted: true, at: NOW.toISOString() });
  });

  it("--accept-all makes one commit and lifts the park", () => {
    const { one, all, calls, lifted, answers } = replay(SCENES, "acceptAll").result;
    assert.ok(one.ok && all.ok, JSON.stringify([one, all]));
    assert.deepEqual([all.answered, all.already, all.lifted], [[1], [2], true]);
    assert.deepEqual(commitsOf(calls), [commitOf(`${ID}: user decision 2`, STORY_REL), commitOf(`${ID}: user decisions`, STORY_REL)]);
    assert.deepEqual([lifted, answers], [NOW.toISOString(), 2]);
  });

  it("the last answer on an epic's park removes it, with the answer and the Status clause in one commit", () => {
    const { result, calls, park, text } = replay(SCENES, "epic").result;
    assert.ok(result.ok, JSON.stringify(result));
    assert.deepEqual([result.lifted, park], [true, undefined]);
    assert.deepEqual(commitsOf(calls), [commitOf(`${EPIC}: user decision 1`, EPIC_REL)]);
    assert.ok(text.includes("   **User decision (2026-12-10):** yes, in two"), text);
    assert.ok(text.includes(`**Status:** ready. User decision (2026-12-10), ${EPIC}, decision 1: yes, in two.`), text);
  });

  const noCommit = replay(SCENES, "noCommit").result;

  it("refuses a target with no park, a number out of range and --accept-all over a decision with no recommendation, writing nothing", () => {
    assert.deepEqual(noCommit.refused, [
      { ok: false, reason: "decision 2 has no recommendation to accept" },
      { ok: false, reason: "epic `e.md` is not parked" },
      { ok: false, reason: `story \`${ID}\`'s park has decisions 1 to 2, not 3` },
      false,
    ]);
    assert.deepEqual(noCommit.afterRefused, { calls: [], texts: [STORY_TEXT, EPIC_TEXT], events: 0 });
  });

  it("a file that holds the answer gets no commit, and the store gets the answer", () => {
    const { answered, calls, text, answer } = noCommit;
    assert.ok(answered.ok, JSON.stringify(answered));
    assert.deepEqual([answered.commit, answered.answered, calls, text, answer], [null, [1], [], ANSWERED, "A."]);
  });

  it("a refused commit stops before the store and leaves the file as it was", () => {
    const { result, text, answers, answer } = replay(SCENES, "refused").result;
    assert.deepEqual(result, { ok: false, reason: `the commit of ${STORY_REL} failed, so the store is unchanged: git commit failed (other): hook said no` });
    assert.deepEqual([text, answers, answer], [STORY_TEXT, 0, undefined]);
  });
});
