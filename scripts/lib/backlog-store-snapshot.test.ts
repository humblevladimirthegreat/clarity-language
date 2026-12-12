import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord, Who } from "./backlog-record.ts";
import { dumpToFiles, filesToDump } from "./backlog-snapshot.ts";
import { memoryStore, type Store } from "./backlog-store.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

// The store and the snapshot's files together, in memory: a store's dump laid out as the snapshot's files builds an
// equal store, which goes on from where the first stood. The git side is `backlog-snapshot.test.ts`'s.

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const DAY = 24 * 60 * 60 * 1000;

/** A clock that starts at `start` and gives a day more at each call, so the events fall in more than one month. */
function daily(start: string): () => Date {
  let calls = 0;
  return () => new Date(Date.parse(start) + DAY * calls++);
}

function land(store: BacklogStore, command: Command, by: Who = "runner"): void {
  const result = store.apply(command, by);
  assert.ok(result.ok, result.ok ? "" : result.refusal);
}

describe("a store's snapshot files, rebuilt into a second store", () => {
  it("hold the same records and events, and the rebuilt store numbers its next event after the last", () => {
    const first: BacklogStore = memoryStore(backlogRules, null, { now: daily("2026-11-27T09:00:00.000Z") });
    const spent = { step: phaseStep(phaseName("1")), points: 1.5, usd: 2, model: "opus", exit: 0 };
    land(first, { kind: "planned", id: "walk", phases: [phaseName("1"), phaseName("2")], small: false, carryover: "walk-rest" });
    land(first, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui");
    land(first, { kind: "taken-up", id: "walk", at: "2026-11-28T09:00:00.000Z" });
    land(first, { kind: "run-started", id: "walk" });
    land(first, { kind: "phase-started", id: "walk", session: "sess-1" });
    land(first, { kind: "phase-ended", id: "walk", spent, cost: { phase: phaseName("1"), units: 3, delta: 1.5, model: "opus" }, finished: phaseName("1"), next: phaseName("2") });
    land(first, { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 }, "agent");
    land(first, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
    land(first, { kind: "priority-staged", id: "walk", story: "walk-rest", value: 3 }, "runner-carryover");
    land(first, { kind: "stopped", id: "held-up", reason: "naïve — a decision is open" }, "watcher");
    land(first, { kind: "held", id: "tidy-up", for: "walk", paths: ["scripts/lib/a.ts"], why: "footprint" });
    assert.deepEqual([Object.keys(first.all().stories), Object.keys(first.all().epics), first.events().length], [["held-up", "tidy-up", "walk"], ["big.md"], 11]);

    const files = dumpToFiles(first.dump());
    assert.ok(files.has("events/2026-11.json") && files.has("events/2026-12.json"), [...files.keys()].join(" "));
    const second: BacklogStore = memoryStore(backlogRules, filesToDump(files), { now: daily("2026-12-20T09:00:00.000Z") });
    try {
      assert.deepEqual(second.dump(), first.dump());
      assert.deepEqual(second.all(), first.all());
      assert.deepEqual(second.events({ kind: "story", id: storyId("tidy-up") }), first.events({ kind: "story", id: storyId("tidy-up") }));

      const result = second.apply({ kind: "phase-started", id: "walk", session: "sess-2" }, "runner");
      assert.ok(result.ok, result.ok ? "" : result.refusal);
      assert.deepEqual([result.event.seq, result.event.at], [first.events().at(-1)!.seq + 1, "2026-12-20T09:00:00.000Z"]);
      assert.deepEqual(second.story(storyId("walk"))?.life.sessions, ["sess-1", "sess-2"]);
    } finally {
      first.close();
      second.close();
    }
  });
});
