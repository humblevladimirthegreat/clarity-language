// A cloud story's commands as a store takes them: what a refused one leaves in the records and in the event log.
// What each command does to a record is in backlog-commands.test.ts.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { Cloud, StoryRecord } from "./backlog-record.ts";
import { memoryStore } from "./backlog-store.ts";
import type { Life } from "./run-queue-life.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import type { StoredStep } from "./backlog-schemas.ts";

const T0 = "2026-12-01T08:00:00.000Z";
const AT = "2026-12-07T10:00:00.000Z";

const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: T0, staged: {}, ...more });
const launched: Cloud = { session: null, url: null, fired: null };

describe("the copy of a cloud story's branch, in a store", () => {
  const step = (name: StoredStep, id: string): { step: StoredStep; points: number; id: string } => ({ step: name, points: 1, id });
  /** The run on the branch: two phases in, with the session's entries. */
  const branch: Life = { status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("2"), rest: false, finished: [phaseName("1")], sessions: ["sess-c"], takenUp: T0, spent: [step("planning", "runner-1"), step("phase 1", "runner-2")], stops: 1 };
  const copy = (tip: string, life: Life): Command => ({ kind: "cloud-copied", id: "s", tip, life });

  it("is refused for a tip copied before, leaving the record and the store's events as after the first", () => {
    const store = memoryStore(backlogRules, null, { now: () => new Date(AT) });
    try {
      for (const command of [{ kind: "cloud-launched", id: "s" }, { kind: "spend-recorded", id: "s", spent: { step: "rebase", points: 1 } }, copy("new222", branch)] satisfies Command[]) {
        const landed = store.apply(command, "watcher");
        assert.ok(landed.ok, landed.ok ? "" : landed.refusal);
      }
      const first = { record: store.story(storyId("s")), events: store.events().length, dump: store.dump() };
      assert.deepEqual(first.record, rec({ ...branch, spent: [...branch.spent!, step("rebase", "watcher-1")] }, { created: AT, cloud: { ...launched, tip: "new222", copied: AT } }));
      assert.equal(first.events, 3);

      assert.deepEqual(store.apply(copy("new222", branch), "watcher"), { ok: false, refusal: "story s: cloud-copied refused: tip new222 is copied already" });
      assert.deepEqual(store.apply(copy("new222", { ...branch, phase: phaseName("1") }), "watcher"), { ok: false, refusal: "story s: cloud-copied refused: tip new222 is copied already" });
      assert.deepEqual(store.story(storyId("s")), first.record);
      assert.equal(store.events().length, first.events);
      assert.deepEqual(store.dump(), first.dump);
    } finally {
      store.close();
    }
  });
});
