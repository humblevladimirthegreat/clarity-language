import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { AUTHORITY, REFILL, SCENES } from "./git-scenes/backlog-refill.ts";

/** The calls `commitFiles` makes to commit new story `id` with `message`, as `writeRefill` asks. */
const commitCalls = (id: string, message: string): string[] => {
  const path = `docs/backlog/stories/${id}.md`;
  return [`ls-files -s -z -- ${path}`, `add --all -- ${path}`, `commit --only --quiet -m ${message} -- ${path}`, "rev-parse HEAD"];
};

describe("backlog-refill: writeRefill", () => {
  const writes = replay(SCENES, "writes").result;

  it("writes a lone refill story with no priority and commits it alone, naming who asked in the commit subject", () => {
    assert.deepEqual(writes.result, { ok: true, id: REFILL, file: `docs/backlog/stories/${REFILL}.md` });
    const { body, ...front } = writes.story;
    assert.deepEqual(front, { status: "todo", priority: null, epic: null, standing: "opt.md", kind: "refill", cloud: undefined });
    assert.deepEqual(writes.calls, commitCalls(REFILL, `refill ${REFILL}: written for opt.md (runner UI)`));
    assert.doesNotMatch(writes.text, /"(status|priority)"/, "the file holds no status and no priority");
    assert.deepEqual([writes.stored, writes.problems], [null, []], "the writer sends the store nothing");
    assert.match(body, /standing epic `opt\.md`.*`## Refill`/);
    assert.ok(body.split("\n").includes(AUTHORITY), body);
  });

  it("refuses a second refill while the first is open, an epic whose Source has no items, and a plain epic, running no git", () => {
    assert.deepEqual(writes.refused, [
      { ok: false, reason: `open refill ${REFILL}` },
      { ok: false, reason: "no follow-up items" },
      { ok: false, reason: "not a standing epic" },
    ]);
    assert.deepEqual(writes.refusedCalls, []);
  });

  it("gives today's id `-2` when a done refill already has it", () => {
    const { result, calls } = replay(SCENES, "second").result;
    assert.deepEqual(result, { ok: true, id: `${REFILL}-2`, file: `docs/backlog/stories/${REFILL}-2.md` });
    assert.deepEqual(calls, commitCalls(`${REFILL}-2`, `refill ${REFILL}-2: written for opt.md`));
  });

  it("writes an urgent refill beside an open full one, and refuses a second urgent one and one with no tagged item", () => {
    const { result, calls, scope, body, refused, refusedCalls } = replay(SCENES, "urgent").result;
    assert.deepEqual(result, { ok: true, id: "fu-urgent-refill-2026-12-08", file: "docs/backlog/stories/fu-urgent-refill-2026-12-08.md" });
    assert.ok(calls.some((c) => c.startsWith("commit") && c.includes("refill fu-urgent-refill-2026-12-08: written for fu.md")), calls.join("\n"));
    assert.equal(scope, "urgent");
    assert.ok(body?.startsWith("An urgent refill of standing epic `fu.md`") && body.includes("`### Urgent scope`"), body ?? "no body");
    assert.deepEqual(refused, [{ ok: false, reason: "open refill fu-urgent-refill-2026-12-08" }, { ok: false, reason: "no urgent items" }]);
    assert.deepEqual(refusedCalls, []);
  });

  it("leaves no file and no staged path when git refuses the commit", () => {
    const { result, left, calls, staged } = replay(SCENES, "refused").result;
    const path = `docs/backlog/stories/${REFILL}.md`;
    assert.deepEqual(result, { ok: false, reason: `the commit of ${path} failed: git commit failed (other): refused` });
    assert.deepEqual({ left, staged }, { left: false, staged: "" });
    // The new path's index entry is removed again.
    assert.equal(calls.at(-1), `update-index --force-remove -- ${path}`);
  });
});
